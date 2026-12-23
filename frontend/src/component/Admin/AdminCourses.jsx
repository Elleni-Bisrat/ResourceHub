import React, { useCallback, useEffect, useMemo, useState } from "react";
import { GraduationCap, Loader2, Pencil, Trash2 } from "lucide-react";
import { API_ENDPOINTS } from "../../config/api";
import Search from "../Search";
import { adminFetch } from "./adminApi";

const YEAR_OPTIONS = ["1", "2", "3", "4", "5"];

const AdminCourses = () => {
  const [overview, setOverview] = useState(null);
  const [books, setBooks] = useState([]);
  const [handouts, setHandouts] = useState([]);
  const [query, setQuery] = useState("");
  const [yearFilter, setYearFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ year: "", course_name: "" });
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [overviewData, bookData, handoutData] = await Promise.all([
        adminFetch(API_ENDPOINTS.adminOverview),
        adminFetch(API_ENDPOINTS.adminBooks),
        adminFetch(API_ENDPOINTS.adminHandouts),
      ]);
      setOverview(overviewData);
      setBooks(bookData.books || []);
      setHandouts(handoutData.handouts || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const courses = useMemo(() => {
    const list = (overview?.courses || []).map((entry) => {
      const same = (item) =>
        (item.year || "") === (entry.year || "") &&
        (item.course_name || "") === (entry.course_name || "");
      return {
        ...entry,
        bookCount: books.filter(same).length,
        handoutCount: handouts.filter(same).length,
      };
    });
    const q = query.trim().toLowerCase();
    return list.filter(
      (c) =>
        (!yearFilter || c.year === yearFilter) &&
        (!q || c.course_name.toLowerCase().includes(q))
    );
  }, [overview, books, handouts, query, yearFilter]);

  const matchingResources = (course) => {
    const same = (item) =>
      (item.year || "") === (course.year || "") &&
      (item.course_name || "") === (course.course_name || "");
    return [
      ...books.filter(same).map((item) => ({ ...item, endpoint: API_ENDPOINTS.adminBooks })),
      ...handouts.filter(same).map((item) => ({ ...item, endpoint: API_ENDPOINTS.adminHandouts })),
    ];
  };

  const openEdit = (course) => {
    setEditing(course);
    setForm({ year: course.year || "2", course_name: course.course_name });
    setNotice("");
  };

  const saveCourse = async (e) => {
    e.preventDefault();
    const targets = matchingResources(editing);
    if (!targets.length) return;
    setSaving(true);
    setError("");
    try {
      await Promise.all(
        targets.map((item) =>
          adminFetch(item.endpoint, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id: item.id, year: form.year, course_name: form.course_name }),
          })
        )
      );
      setNotice(`Course updated across ${targets.length} resource(s).`);
      setEditing(null);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const removeCourse = async (course) => {
    const targets = matchingResources(course);
    if (!window.confirm(`Remove course "${course.course_name}" (Year ${course.year || "—"}) and its ${targets.length} resource(s)?`)) return;
    setError("");
    try {
      await Promise.all(
        targets.map((item) =>
          adminFetch(`${item.endpoint}?id=${encodeURIComponent(item.id)}`, { method: "DELETE" })
        )
      );
      setNotice("Course and its resources removed.");
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <GraduationCap size={22} className="text-green-500" />
          Course Management
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
          Courses are derived from the year and course values on actual books and handouts. Renaming or removing a course updates all of its linked resources.
        </p>
      </div>

      <div className="p-5 rounded-2xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shadow-md flex flex-col md:flex-row gap-4">
        <div className="w-full md:max-w-sm">
          <Search value={query} onChange={setQuery} placeholder="Search courses..." />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {["", ...YEAR_OPTIONS].map((year) => (
            <button
              key={year || "all"}
              type="button"
              onClick={() => setYearFilter(year)}
              aria-pressed={yearFilter === year}
              className={`px-3 py-2 rounded-full text-xs font-semibold transition-colors ${
                yearFilter === year
                  ? "bg-green-400 text-white"
                  : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-green-400/15"
              }`}
            >
              {year ? `Year ${year}` : "All Years"}
            </button>
          ))}
        </div>
      </div>

      {(error || notice) && (
        <p className={`text-sm rounded-xl px-4 py-3 border ${
          error
            ? "text-red-600 dark:text-red-300 bg-red-50 dark:bg-red-900/25 border-red-200 dark:border-red-800/50"
            : "text-green-700 dark:text-green-300 bg-green-50 dark:bg-green-900/25 border-green-200 dark:border-green-800/50"
        }`}>
          {error || notice}
        </p>
      )}

      {editing && (
        <form onSubmit={saveCourse} className="p-6 rounded-2xl bg-white dark:bg-gray-800 border border-green-400/40 shadow-md space-y-4">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">Edit Course</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
              Academic Year
              <select
                value={form.year}
                onChange={(e) => setForm({ ...form, year: e.target.value })}
                className="mt-1.5 w-full h-10 px-3 rounded-xl bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-900 dark:text-white"
              >
                {YEAR_OPTIONS.map((y) => <option key={y} value={y}>Year {y}</option>)}
              </select>
            </label>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
              Course Name
              <input
                type="text"
                required
                maxLength={255}
                value={form.course_name}
                onChange={(e) => setForm({ ...form, course_name: e.target.value })}
                className="mt-1.5 w-full h-10 px-3 rounded-xl bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-900 dark:text-white"
              />
            </label>
          </div>
          <div className="flex gap-3">
            <button type="submit" disabled={saving} className="px-6 py-2.5 rounded-full bg-green-400 hover:bg-green-500 text-white text-sm font-semibold disabled:opacity-50">
              {saving ? "Saving..." : "Save Course"}
            </button>
            <button type="button" onClick={() => setEditing(null)} className="px-5 py-2.5 rounded-full border border-gray-200 dark:border-gray-700 text-sm font-semibold text-gray-700 dark:text-gray-200">
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="rounded-2xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 dark:bg-gray-700/50 text-xs uppercase text-gray-500 dark:text-gray-300 border-b border-gray-100 dark:border-gray-700">
              <tr>
                <th className="px-5 py-3">Course Name</th>
                <th className="px-5 py-3">Year</th>
                <th className="px-5 py-3">Books</th>
                <th className="px-5 py-3">Handouts</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="5" className="px-5 py-8 text-center text-gray-500 dark:text-gray-400">
                  <Loader2 size={18} className="inline animate-spin mr-2 text-green-500" />Loading courses...
                </td></tr>
              ) : courses.length === 0 ? (
                <tr><td colSpan="5" className="px-5 py-8 text-center text-gray-500 dark:text-gray-400">
                  No courses found.
                </td></tr>
              ) : courses.map((course) => (
                <tr key={`${course.year}-${course.course_name}`} className="border-b border-gray-100 dark:border-gray-700/60 last:border-0">
                  <td className="px-5 py-3 font-medium text-gray-900 dark:text-white">{course.course_name}</td>
                  <td className="px-5 py-3 text-gray-600 dark:text-gray-300">{course.year || "—"}</td>
                  <td className="px-5 py-3 text-gray-600 dark:text-gray-300">{course.bookCount}</td>
                  <td className="px-5 py-3 text-gray-600 dark:text-gray-300">{course.handoutCount}</td>
                  <td className="px-5 py-3 text-right whitespace-nowrap space-x-2">
                    <button
                      type="button"
                      onClick={() => openEdit(course)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-900/10 text-blue-900 dark:bg-blue-400/15 dark:text-blue-300 hover:bg-blue-900 hover:text-white dark:hover:bg-blue-500 transition-colors"
                    >
                      <Pencil size={13} /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => removeCourse(course)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold border border-red-200 dark:border-red-800/70 text-red-600 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/25 transition-colors"
                    >
                      <Trash2 size={13} /> Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminCourses;
