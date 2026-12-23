import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  BookOpen,
  Calculator,
  Code2,
  Cpu,
  Database,
  FileText,
  GitBranch,
  GraduationCap,
  Layers,
  Loader2,
  Lock,
  Network,
  PieChart,
  ShieldCheck,
} from "lucide-react";
import Navigate from "../component/Nav";
import Footer from "../component/Footer";
import Search from "../component/Search";
import { useAuth } from "../component/AuthContext";
import { API_ENDPOINTS } from "../config/api";
import { COURSE_ENTRIES, COURSE_ICONS, COURSE_YEARS, normalizeCourseName } from "../component/Courses/courseCatalog";

const ICON_MAP = {
  BookOpen,
  Code2,
  Calculator,
  Database,
  Network,
  Cpu,
  ShieldCheck,
  Layers,
  PieChart,
  GitBranch,
};

const resourceIndex = (resources, key) => {
  const index = new Map();
  for (const item of resources) {
    const name = normalizeCourseName(item.course_name);
    if (!name) continue;
    if (!index.has(name)) index.set(name, { books: 0, handouts: 0 });
    const entry = index.get(name);
    if (key === "books") entry.books += 1;
    if (key === "handouts") entry.handouts += 1;
  }
  return index;
};

const resolveCounts = (course, booksByCourse, handoutsByCourse) => {
  let books = 0;
  let handouts = 0;
  for (const key of course.keys) {
    books = Math.max(books, booksByCourse.get(key)?.books || 0);
    handouts = Math.max(handouts, handoutsByCourse.get(key)?.handouts || 0);
  }
  return { books, handouts };
};

const CourseCard = ({ course, counts, isAuthenticated, iconIndex }) => {
  const Icon = ICON_MAP[COURSE_ICONS[iconIndex % COURSE_ICONS.length]] || GraduationCap;
  const hasCounts = counts.books > 0 || counts.handouts > 0;

  return (
    <article className="group flex flex-col p-6 rounded-2xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shadow-md hover:shadow-lg hover:border-green-400/60 transition-all duration-300">
      <div className="flex items-start justify-between gap-3 mb-4">
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-green-400/15 dark:bg-green-400/20 text-green-600 dark:text-green-300 group-hover:bg-green-400 group-hover:text-white transition-colors shrink-0">
          <Icon size={22} />
        </span>
        <div className="flex flex-wrap justify-end gap-1.5">
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-green-400/15 text-green-700 dark:text-green-300 border border-green-400/30">
            {course.yearLabel}
          </span>
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-900/10 text-blue-900 dark:bg-blue-400/15 dark:text-blue-300 border border-blue-900/15 dark:border-blue-400/25">
            {course.semester}
          </span>
        </div>
      </div>

      <h3 className="text-lg font-bold text-gray-900 dark:text-white leading-snug mb-3">
        {course.title}
      </h3>

      <div className="flex flex-wrap gap-2 mb-5">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-gray-100 dark:bg-gray-700/70 text-gray-700 dark:text-gray-200">
          <BookOpen size={13} className="text-green-500" />
          {counts.books > 0 ? `${counts.books} ${counts.books === 1 ? "Book" : "Books"}` : "Books"}
        </span>
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-gray-100 dark:bg-gray-700/70 text-gray-700 dark:text-gray-200">
          <FileText size={13} className="text-blue-500" />
          {counts.handouts > 0 ? `${counts.handouts} ${counts.handouts === 1 ? "Handout" : "Handouts"}` : "Handouts"}
        </span>
      </div>

      {!isAuthenticated && (
        <p className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400 mb-4">
          <Lock size={12} />
          Sign in to view available files
        </p>
      )}

      <div className="mt-auto grid grid-cols-2 gap-2.5">
        <Link
          to={course.booksPath}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-sm font-semibold bg-green-400 hover:bg-green-500 text-white shadow-sm transition-colors"
        >
          <BookOpen size={15} />
          Books
        </Link>
        <Link
          to={course.handoutsPath}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-sm font-semibold border border-blue-900/20 dark:border-blue-400/30 text-blue-900 dark:text-blue-300 hover:bg-blue-900/5 dark:hover:bg-blue-400/10 transition-colors"
        >
          <FileText size={15} />
          Handouts
        </Link>
      </div>

      {isAuthenticated && !hasCounts && !counts.loading && (
        <p className="text-xs text-gray-400 dark:text-gray-500 mt-3 text-center">
          No files uploaded for this course yet
        </p>
      )}
    </article>
  );
};

const Courses = () => {
  const { isAuthenticated, logout } = useAuth();
  const [query, setQuery] = useState("");
  const [selectedYear, setSelectedYear] = useState("");
  const [booksByCourse, setBooksByCourse] = useState(new Map());
  const [handoutsByCourse, setHandoutsByCourse] = useState(new Map());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isAuthenticated) {
      setBooksByCourse(new Map());
      setHandoutsByCourse(new Map());
      setError("");
      return;
    }

    let active = true;
    setLoading(true);
    setError("");

    const fetchResources = async (endpoint) => {
      const response = await fetch(endpoint, {
        method: "GET",
        credentials: "include",
        headers: { Accept: "application/json" },
      });
      if (response.status === 401) {
        throw new Error("UNAUTHORIZED");
      }
      if (!response.ok) {
        throw new Error("REQUEST_FAILED");
      }
      return response.json();
    };

    Promise.all([
      fetchResources(API_ENDPOINTS.books),
      fetchResources(API_ENDPOINTS.handouts),
    ])
      .then(([bookData, handoutData]) => {
        if (!active) return;
        setBooksByCourse(resourceIndex(bookData.books || [], "books"));
        setHandoutsByCourse(resourceIndex(handoutData.handouts || [], "handouts"));
      })
      .catch((err) => {
        if (!active) return;
        if (err.message === "UNAUTHORIZED") {
          logout();
          return;
        }
        setError("Could not load resource availability right now.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isAuthenticated, logout]);

  const normalizedQuery = normalizeCourseName(query.trim());

  const groupedCourses = useMemo(() => {
    return COURSE_YEARS.filter((group) => !selectedYear || group.year === selectedYear).map(
      (group) => ({
        ...group,
        entries: COURSE_ENTRIES.filter(
          (item) =>
            item.year === group.year &&
            (!normalizedQuery || item.searchText.includes(normalizedQuery))
        ),
      })
    );
  }, [normalizedQuery, selectedYear]);

  const totalShown = groupedCourses.reduce((sum, group) => sum + group.entries.length, 0);
  const hasFilters = Boolean(query.trim() || selectedYear);
  const clearFilters = () => {
    setQuery("");
    setSelectedYear("");
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-100 dark:from-gray-900 dark:to-gray-800 text-black dark:text-white transition-colors duration-300">
      <Navigate />

      <main className="container mx-auto px-4 sm:px-6 py-10 md:py-12">
        <div className="h-1 w-full rounded-full bg-gradient-to-r from-green-200 to-blue-900 mb-8" />

        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-8">
          <div>
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-green-400/15 text-green-700 dark:text-green-300 text-xs font-semibold border border-green-400/30 mb-4">
              <GraduationCap size={14} />
              Software Engineering Course Directory
            </span>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">
              Explore Courses
            </h1>
            <p className="text-sm md:text-base text-gray-600 dark:text-gray-300 mt-2 max-w-2xl">
              Browse courses by academic year and jump straight to their books and handouts.
            </p>
          </div>

          {isAuthenticated && (
            <Link
              to="/profile"
              className="inline-flex items-center gap-2 self-start lg:self-auto px-4 py-2.5 rounded-full text-sm font-semibold bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:border-green-400 transition-colors"
            >
              <GraduationCap size={16} className="text-green-500" />
              My Profile
            </Link>
          )}
        </div>

        <div className="p-5 md:p-6 rounded-2xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shadow-md mb-8">
          <div className="flex flex-col md:flex-row md:items-center gap-4">
            <div className="w-full md:max-w-sm">
              <Search
                value={query}
                onChange={setQuery}
                placeholder="Search courses by name..."
              />
            </div>

            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by academic year">
              <button
                type="button"
                onClick={() => setSelectedYear("")}
                aria-pressed={selectedYear === ""}
                className={`px-3.5 py-2 rounded-full text-sm font-medium transition-colors ${
                  selectedYear === ""
                    ? "bg-green-400 text-white shadow-sm"
                    : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-green-400/15"
                }`}
              >
                All Years
              </button>
              {COURSE_YEARS.map((group) => (
                <button
                  key={group.year}
                  type="button"
                  onClick={() => setSelectedYear(group.year)}
                  aria-pressed={selectedYear === group.year}
                  className={`px-3.5 py-2 rounded-full text-sm font-medium transition-colors ${
                    selectedYear === group.year
                      ? "bg-green-400 text-white shadow-sm"
                      : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-green-400/15"
                  }`}
                >
                  {group.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 mt-4 pt-4 border-t border-gray-100 dark:border-gray-700">
            <p className="text-sm font-medium text-green-700 dark:text-green-300" aria-live="polite">
              {`Showing ${totalShown} ${totalShown === 1 ? "course" : "courses"}`}
            </p>
            <div className="flex items-center gap-3">
              {loading && (
                <span className="inline-flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                  <Loader2 size={14} className="animate-spin text-green-500" />
                  Loading resource availability...
                </span>
              )}
              {hasFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-sm font-semibold text-green-600 dark:text-green-400 hover:underline"
                >
                  Clear filters
                </button>
              )}
            </div>
          </div>

          {error && (
            <p className="mt-3 text-sm text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-900/25 border border-amber-200 dark:border-amber-800/50 rounded-xl px-4 py-2.5">
              {error}
            </p>
          )}
        </div>

        {totalShown === 0 ? (
          <div className="text-center py-16 px-6 rounded-2xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shadow-md">
            <GraduationCap size={40} className="mx-auto text-gray-300 dark:text-gray-600 mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              No courses match your search
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-300 mb-5">
              Try a different course name or clear your filters.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="px-6 py-2.5 rounded-full bg-green-400 hover:bg-green-500 text-white text-sm font-semibold shadow-sm transition-colors"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="space-y-12">
            {groupedCourses
              .filter((group) => group.entries.length > 0)
              .map((group) => (
                <section key={group.year} aria-label={group.label}>
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-green-400 to-blue-900 text-white shadow-sm">
                        <GraduationCap size={18} />
                      </span>
                      <div>
                        <h2 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white">
                          {group.label}
                        </h2>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {group.entries.length} {group.entries.length === 1 ? "course" : "courses"}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Link
                        to={group.booksPath}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold bg-green-400/15 text-green-700 dark:text-green-300 border border-green-400/30 hover:bg-green-400 hover:text-white transition-colors"
                      >
                        <BookOpen size={14} />
                        All {group.label} Books
                      </Link>
                      <Link
                        to={group.handoutsPath}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold bg-blue-900/10 text-blue-900 dark:bg-blue-400/15 dark:text-blue-300 border border-blue-900/15 dark:border-blue-400/25 hover:bg-blue-900 hover:text-white dark:hover:bg-blue-500 transition-colors"
                      >
                        <FileText size={14} />
                        All {group.label} Handouts
                      </Link>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {group.entries.map((entry, index) => (
                      <CourseCard
                        key={`${entry.year}-${entry.title}-${entry.semester}`}
                        course={entry}
                        counts={{
                          ...resolveCounts(entry, booksByCourse, handoutsByCourse),
                          loading,
                        }}
                        isAuthenticated={isAuthenticated}
                        iconIndex={index + Number(entry.year)}
                      />
                    ))}
                  </div>
                </section>
              ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default Courses;
