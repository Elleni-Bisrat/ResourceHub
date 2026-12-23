import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Download,
  FileWarning,
  Loader2,
  SearchX,
} from "lucide-react";
import API_BASE_URL, { API_ENDPOINTS } from "../../config/api";
import Search from "../Search";
import Navigate from "../Nav";
import Footer from "../Footer";
import { useAuth } from "../AuthContext";

const yearTabs = [
  { label: "Second Year", path: "/BooksSecondYear", year: "2" },
  { label: "Third Year", path: "/BooksThirdYear", year: "3" },
  { label: "Fourth Year", path: "/BooksFourthYear", year: "4" },
  { label: "Fifth Year", path: "/BooksFifthYear", year: "5" },
];

const normalizeText = (text) =>
  String(text || "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

const formatBookTitle = (fileName) =>
  String(fileName || "")
    .replace(/\.pdf$/i, "")
    .replace(/_/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const buildDownloadUrl = (book) => {
  if (book.download_url) {
    return `${API_BASE_URL}/${String(book.download_url).replace(/^\/+/, "")}`;
  }
  const params = new URLSearchParams({ file_name: book.file_name });
  if (book.year) params.set("year", String(book.year));
  return `${API_ENDPOINTS.download}?${params.toString()}`;
};

const BooksYearLayout = ({
  yearLabel,
  currentPath,
  handoutsPath,
  firstSemesterCourses,
  secondSemesterCourses,
}) => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [courseFilter, setCourseFilter] = useState("");

  const year = yearTabs.find((tab) => tab.path === currentPath)?.year || "";

  useEffect(() => {
    let cancelled = false;

    const loadBooks = async () => {
      setLoading(true);
      setError("");
      setQuery("");
      setCourseFilter("");
      try {
        const response = await fetch(`${API_ENDPOINTS.books}?year=${encodeURIComponent(year)}`, {
          method: "GET",
          credentials: "include",
          headers: { Accept: "application/json" },
        });
        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
          if (response.status === 401) {
            await logout();
            navigate("/login", { replace: true });
            return;
          }
          throw new Error(data.error || "Failed to load books.");
        }

        if (!cancelled) setBooks(Array.isArray(data.books) ? data.books : []);
      } catch (err) {
        if (!cancelled) setError(err.message || "Failed to load books.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadBooks();
    return () => {
      cancelled = true;
    };
  }, [year, logout, navigate]);

  const semesterByCourse = useMemo(() => {
    const map = new Map();
    (firstSemesterCourses || []).forEach((course) =>
      map.set(normalizeText(course.title), "First Semester")
    );
    (secondSemesterCourses || []).forEach((course) =>
      map.set(normalizeText(course.title), "Second Semester")
    );
    return map;
  }, [firstSemesterCourses, secondSemesterCourses]);

  const courses = useMemo(() => {
    const names = new Set();
    books.forEach((book) => {
      if (book.course_name) names.add(book.course_name);
    });
    return Array.from(names).sort((a, b) => a.localeCompare(b));
  }, [books]);

  const filteredBooks = useMemo(() => {
    const needle = normalizeText(query.trim());
    return books.filter((book) => {
      if (courseFilter && book.course_name !== courseFilter) return false;
      if (!needle) return true;
      return (
        normalizeText(book.file_name).includes(needle) ||
        normalizeText(book.course_name).includes(needle)
      );
    });
  }, [books, query, courseFilter]);

  const clearFilters = () => {
    setQuery("");
    setCourseFilter("");
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-100 dark:from-gray-900 dark:to-gray-800 text-black dark:text-white transition-colors duration-300 flex flex-col">
      <Navigate />

      <main className="container mx-auto px-4 sm:px-6 py-10 flex-1 max-w-6xl w-full">
        <div className="mb-8 bg-white dark:bg-gray-800 rounded-2xl p-6 md:p-8 shadow-md border border-gray-100 dark:border-gray-700">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
            <div>
              <Link
                to="/courses"
                className="inline-flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300 hover:text-green-500 dark:hover:text-green-400 transition-colors mb-2"
              >
                <ArrowLeft size={16} />
                Back to Courses
              </Link>
              <h1 className="text-2xl md:text-4xl font-bold text-gray-900 dark:text-white">
                {yearLabel} — Books &amp; Resources
              </h1>
              <p className="text-gray-600 dark:text-gray-300 mt-1">
                Browse and download semester-wise books and study materials.
              </p>
            </div>

            {handoutsPath && (
              <Link
                to={handoutsPath}
                className="bg-green-400 hover:bg-green-500 text-white font-semibold px-6 py-2.5 rounded-full text-sm transition-colors text-center shrink-0"
              >
                View {yearLabel} Handouts
              </Link>
            )}
          </div>

          <div className="flex flex-wrap gap-2 pt-4 border-t border-gray-100 dark:border-gray-700">
            {yearTabs.map((tab) => (
              <Link
                key={tab.path}
                to={tab.path}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  tab.path === currentPath
                    ? "bg-green-400 text-white shadow-sm"
                    : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-green-400 hover:text-white"
                }`}
              >
                {tab.label}
              </Link>
            ))}
          </div>
        </div>

        <div className="mb-6 flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <Search
              value={query}
              onChange={setQuery}
              placeholder="Search books by title or course..."
            />
          </div>
          <select
            aria-label="Filter by course"
            value={courseFilter}
            onChange={(e) => setCourseFilter(e.target.value)}
            className="h-9 px-4 rounded-full text-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-green-400 transition-colors"
          >
            <option value="">All courses</option>
            {courses.map((course) => (
              <option key={course} value={course}>
                {course}
              </option>
            ))}
          </select>
        </div>

        {loading && (
          <div className="flex flex-col items-center justify-center rounded-2xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shadow-md py-16 gap-3">
            <Loader2 size={30} className="animate-spin text-green-500" />
            <p className="text-sm font-medium text-gray-600 dark:text-gray-300">
              Loading {yearLabel.toLowerCase()} books...
            </p>
          </div>
        )}

        {!loading && error && (
          <div className="rounded-2xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 p-6 text-red-700 dark:text-red-300 shadow-md flex items-start gap-3">
            <AlertCircle size={22} className="shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Could not load books</p>
              <p className="text-sm mt-1">{error}</p>
            </div>
          </div>
        )}

        {!loading && !error && books.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-2xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shadow-md py-16 gap-3 text-center px-6">
            <SearchX size={32} className="text-green-500" />
            <p className="text-base font-semibold text-gray-900 dark:text-white">
              No books available for {yearLabel} yet
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Check another academic year or browse the courses page.
            </p>
          </div>
        )}

        {!loading && !error && books.length > 0 && filteredBooks.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-2xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shadow-md py-16 gap-3 text-center px-6">
            <SearchX size={32} className="text-green-500" />
            <p className="text-base font-semibold text-gray-900 dark:text-white">
              No books match your search
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Try a different title, course name, or clear the filters.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="mt-2 bg-green-400 hover:bg-green-500 text-white font-semibold px-5 py-2 rounded-full text-sm transition-colors"
            >
              Clear filters
            </button>
          </div>
        )}

        {!loading && !error && filteredBooks.length > 0 && (
          <>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl md:text-2xl font-bold border-l-4 border-green-400 pl-4">
                Available Books
              </h2>
              <span className="text-sm font-medium px-3 py-1 rounded-full bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200">
                {filteredBooks.length} {filteredBooks.length === 1 ? "book" : "books"}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredBooks.map((book) => {
                const semester = semesterByCourse.get(normalizeText(book.course_name));
                return (
                  <article
                    key={book.id}
                    className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-md hover:shadow-xl border border-gray-100 dark:border-gray-700 transition-all duration-300 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-3">
                        {book.course_name && (
                          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-green-400/15 text-green-700 dark:text-green-300">
                            {book.course_name}
                          </span>
                        )}
                        {semester && (
                          <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-blue-500/15 text-blue-700 dark:text-blue-300">
                            {semester}
                          </span>
                        )}
                      </div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white leading-snug">
                        {formatBookTitle(book.file_name)}
                      </h3>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 break-words">
                        {book.file_name}
                      </p>
                    </div>

                    <div className="mt-6">
                      <div className="flex items-center justify-between text-xs mb-3 text-gray-600 dark:text-gray-400">
                        <span>{Number(book.file_size || 0).toFixed(2)} MB</span>
                        {book.available ? (
                          <span className="inline-flex items-center gap-1 text-green-600 dark:text-green-400 font-medium">
                            <CheckCircle2 size={14} />
                            Available
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-red-600 dark:text-red-400 font-medium">
                            <FileWarning size={14} />
                            File unavailable
                          </span>
                        )}
                      </div>
                      {book.available ? (
                        <a
                          href={buildDownloadUrl(book)}
                          className="w-full inline-flex items-center justify-center gap-2 bg-green-400 hover:bg-green-500 text-white font-medium px-4 py-2.5 rounded-lg transition-colors"
                        >
                          <Download size={16} />
                          Download
                        </a>
                      ) : (
                        <button
                          type="button"
                          disabled
                          className="w-full inline-flex items-center justify-center gap-2 bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400 font-medium px-4 py-2.5 rounded-lg cursor-not-allowed"
                        >
                          <FileWarning size={16} />
                          File unavailable
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default BooksYearLayout;
