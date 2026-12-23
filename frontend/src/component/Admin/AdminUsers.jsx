import React, { useCallback, useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { API_ENDPOINTS } from "../../config/api";
import Search from "../Search";
import { adminFetch } from "./adminApi";

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [busyId, setBusyId] = useState(null);

  const loadUsers = useCallback(async (search = "") => {
    setLoading(true);
    setError("");
    try {
      const url = search.trim()
        ? `${API_ENDPOINTS.adminUsers}?q=${encodeURIComponent(search.trim())}`
        : API_ENDPOINTS.adminUsers;
      const data = await adminFetch(url);
      setUsers(data.users || []);
    } catch (err) {
      if (err.status === 401 || err.status === 403) window.location.reload();
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => loadUsers(query), 200);
    return () => clearTimeout(timer);
  }, [query, loadUsers]);

  const changeRole = async (user) => {
    const nextRole = user.role === "admin" ? "student" : "admin";
    if (!window.confirm(`Set ${user.username}'s role to ${nextRole}?`)) return;
    setBusyId(user.id);
    setActionError("");
    try {
      await adminFetch(API_ENDPOINTS.adminUsers, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: user.id, role: nextRole }),
      });
      await loadUsers(query);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const deleteUser = async (user) => {
    if (!window.confirm(`Permanently delete account "${user.username}"?`)) return;
    setBusyId(user.id);
    setActionError("");
    try {
      await adminFetch(`${API_ENDPOINTS.adminUsers}?id=${encodeURIComponent(user.id)}`, {
        method: "DELETE",
      });
      await loadUsers(query);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">User Management</h2>
          <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
            View registered accounts and manage roles. Passwords are never displayed.
          </p>
        </div>
        <div className="w-full md:w-80">
          <Search
            value={query}
            onChange={setQuery}
            placeholder="Search by username or email..."
          />
        </div>
      </div>

      {(error || actionError) && (
        <p className="text-sm text-red-600 dark:text-red-300 bg-red-50 dark:bg-red-900/25 border border-red-200 dark:border-red-800/50 rounded-xl px-4 py-3">
          {error || actionError}
        </p>
      )}

      <div className="rounded-2xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 dark:bg-gray-700/50 text-xs uppercase text-gray-500 dark:text-gray-300 border-b border-gray-100 dark:border-gray-700">
              <tr>
                <th className="px-5 py-3">ID</th>
                <th className="px-5 py-3">Username</th>
                <th className="px-5 py-3">Email</th>
                <th className="px-5 py-3">Role</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="5" className="px-5 py-8 text-center text-gray-500 dark:text-gray-400">
                  <Loader2 size={18} className="inline animate-spin mr-2 text-green-500" />Loading users...
                </td></tr>
              ) : users.length === 0 ? (
                <tr><td colSpan="5" className="px-5 py-8 text-center text-gray-500 dark:text-gray-400">
                  No users match your search.
                </td></tr>
              ) : users.map((u) => (
                <tr key={u.id} className="border-b border-gray-100 dark:border-gray-700/60 last:border-0">
                  <td className="px-5 py-3 text-gray-500 dark:text-gray-400">{u.id}</td>
                  <td className="px-5 py-3 font-medium text-gray-900 dark:text-white">{u.username}</td>
                  <td className="px-5 py-3 text-gray-600 dark:text-gray-300">{u.email}</td>
                  <td className="px-5 py-3">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                      u.role === "admin"
                        ? "bg-green-400/20 text-green-700 dark:text-green-300"
                        : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300"
                    }`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right whitespace-nowrap space-x-2">
                    <button
                      type="button"
                      disabled={busyId === u.id}
                      onClick={() => changeRole(u)}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-green-400/15 text-green-700 dark:text-green-300 hover:bg-green-400 hover:text-white transition-colors disabled:opacity-50"
                    >
                      {u.role === "admin" ? "Make Student" : "Make Admin"}
                    </button>
                    <button
                      type="button"
                      disabled={busyId === u.id}
                      onClick={() => deleteUser(u)}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-red-200 dark:border-red-800/70 text-red-600 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/25 transition-colors disabled:opacity-50"
                    >
                      Delete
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

export default AdminUsers;
