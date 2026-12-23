import React, { useCallback, useEffect, useState } from "react";
import { BookOpen, FileText, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { API_ENDPOINTS } from "../../config/api";
import Search from "../Search";
import { adminFetch } from "./adminApi";

const YEAR_OPTIONS = ["1", "2", "3", "4", "5"];

const emptyForm = () => ({ year: "2", course_name: "", chapter: "" });

const AdminResources = ({ kind }) => {
  const isBooks = kind === "books";
  const endpoint = isBooks ? API_ENDPOINTS.adminBooks : API_ENDPOINTS.adminHandouts;
  const title = isBooks ? "Books Management" : "Handouts Management";
  const itemLabel = isBooks ? "book" : "handout";
  const Icon = isBooks ? BookOpen : FileText;

  const [items, setItems] = useState([]);
  const [query, setQuery] = useState("");
  const [yearFilter, setYearFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm());
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      if (query.trim()) params.set("q", query.trim());
      if (yearFilter) params.set("year", yearFilter);
      const url = params.toString() ? `${endpoint}?${params.toString()}` : endpoint;
      const data = await adminFetch(url);
      setItems(isBooks ? data.books || [] : data.handouts || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [endpoint, isBooks, query, yearFilter]);

  useEffect(() => {
    const timer = setTimeout(load, 200);
    return () => clearTimeout(timer);
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm());
    setFile(null);
    setNotice("");
    setFormOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({
      year: item.year || "",
      course_name: item.course_name || "",
      chapter: item.chapter !== null && item.chapter !== undefined ? String(item.chapter) : "",
    });
    setFile(null);
    setNotice("");
    setFormOpen(true);
  };

  const submitForm = async (e) => {
    e.preventDefault();
    if (!editing && !file) {
      setError(`Please choose a PDF file for the new ${itemLabel}.`);
      return;
    }
    setSaving(true);
    setError("");
    try {
      const body = new FormData();
      if (editing) body.append("id", String(editing.id));
      body.append("year", form.year);
      body.append("course_name", form.course_name);
      if (!isBooks) body.append("chapter", form.chapter);
      if (file) body.append("pdf", file);

      await adminFetch(endpoint, { method: "POST", body });
      setNotice(editing ? `${itemLabel} updated successfully.` : `${itemLabel} added successfully.`);
      setFormOpen(false);
      setEditing(null);
      setFile(null);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const removeItem = async (item) => {
    if (!window.confirm(`Delete ${itemLabel} "${item.file_name}"? This also removes its stored PDF file.`)) return;
    setError("");
    try {
      await adminFetch(`${endpoint}?id=${encodeURIComponent(item.id)}`, { method: "DELETE" });
      setNotice(`${itemLabel} deleted successfully.`);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Icon size={22} className="text-green-500" />
            {title}
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
            Upload PDFs (max 20 MB), associate them with a year and course, and manage existing records.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-green-400 hover:bg-green-500 text-white text-sm font-semibold shadow-sm transition-colors"
        >
          <Plus size={16} />
          Add {isBooks ? "Book" : "Handout"}
        </button>
      </div>

      <div className="p-5 rounded-2xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shadow-md flex flex-col md:flex-row gap-4">
        <div className="w-full md:max-w-sm">
          <Search value={query} onChange={setQuery} placeholder={`Search ${itemLabel}s or courses...`} />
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

      {formOpen && (
        <form onSubmit={submitForm} className="p-6 rounded-2xl bg-white dark:bg-gray-800 border border-green-400/40 shadow-md space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">
              {editing ? `Edit ${itemLabel}` : `Add ${itemLabel}`}
            </h3>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="text-sm font-semibold text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
            >
              Cancel
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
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
                placeholder="e.g. Database"
                className="mt-1.5 w-full h-10 px-3 rounded-xl bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-900 dark:text-white"
              />
            </label>
            {!isBooks && (
              <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
                Chapter
                <input
                  type="number"
                  min="1"
                  max="999"
                  value={form.chapter}
                  onChange={(e) => setForm({ ...form, chapter: e.target.value })}
                  placeholder="e.g. 1"
                  className="mt-1.5 w-full h-10 px-3 rounded-xl bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-900 dark:text-white"
                />
              </label>
            )}
            <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
              PDF File {editing && "(optional replacement)"}
              <input
                type="file"
                accept="application/pdf,.pdf"
                required={!editing}
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="mt-1.5 w-full text-xs text-gray-600 dark:text-gray-300 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-green-400/15 file:text-green-700 dark:file:text-green-300 hover:file:bg-green-400 hover:file:text-white"
              />
            </label>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-full bg-green-400 hover:bg-green-500 text-white text-sm font-semibold shadow-sm transition-colors disabled:opacity-50"
          >
            {saving ? "Saving..." : editing ? "Save Changes" : `Upload ${itemLabel}`}
          </button>
        </form>
      )}

      <div className="rounded-2xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 dark:bg-gray-700/50 text-xs uppercase text-gray-500 dark:text-gray-300 border-b border-gray-100 dark:border-gray-700">
              <tr>
                <th className="px-5 py-3">ID</th>
                <th className="px-5 py-3">File Name</th>
                <th className="px-5 py-3">Year</th>
                <th className="px-5 py-3">Course</th>
                {!isBooks && <th className="px-5 py-3">Chapter</th>}
                <th className="px-5 py-3">Size (MB)</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={isBooks ? 7 : 8} className="px-5 py-8 text-center text-gray-500 dark:text-gray-400">
                  <Loader2 size={18} className="inline animate-spin mr-2 text-green-500" />Loading {itemLabel}s...
                </td></tr>
              ) : items.length === 0 ? (
                <tr><td colSpan={isBooks ? 7 : 8} className="px-5 py-8 text-center text-gray-500 dark:text-gray-400">
                  No {itemLabel}s found.
                </td></tr>
              ) : items.map((item) => (
                <tr key={item.id} className="border-b border-gray-100 dark:border-gray-700/60 last:border-0">
                  <td className="px-5 py-3 text-gray-500 dark:text-gray-400">{item.id}</td>
                  <td className="px-5 py-3 font-medium text-gray-900 dark:text-white max-w-[240px] truncate" title={item.file_name}>
                    {item.file_name}
                  </td>
                  <td className="px-5 py-3 text-gray-600 dark:text-gray-300">{item.year || "—"}</td>
                  <td className="px-5 py-3 text-gray-600 dark:text-gray-300">{item.course_name || "—"}</td>
                  {!isBooks && <td className="px-5 py-3 text-gray-600 dark:text-gray-300">{item.chapter ?? "—"}</td>}
                  <td className="px-5 py-3 text-gray-600 dark:text-gray-300">{Number(item.file_size || 0).toFixed(2)}</td>
                  <td className="px-5 py-3">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                      item.available
                        ? "bg-green-400/20 text-green-700 dark:text-green-300"
                        : "bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300"
                    }`}>
                      {item.available ? "Available" : "Missing file"}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right whitespace-nowrap space-x-2">
                    <button
                      type="button"
                      onClick={() => openEdit(item)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-900/10 text-blue-900 dark:bg-blue-400/15 dark:text-blue-300 hover:bg-blue-900 hover:text-white dark:hover:bg-blue-500 transition-colors"
                    >
                      <Pencil size={13} /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => removeItem(item)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold border border-red-200 dark:border-red-800/70 text-red-600 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/25 transition-colors"
                    >
                      <Trash2 size={13} /> Delete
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

export default AdminResources;
