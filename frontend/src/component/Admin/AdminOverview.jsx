import React, { useEffect, useState } from "react";
import { BookOpen, FileText, GraduationCap, Users } from "lucide-react";
import { API_ENDPOINTS } from "../../config/api";
import { adminFetch } from "./adminApi";

const statCards = [
  { key: "users", label: "Registered Users", icon: Users, accent: "text-green-600 dark:text-green-300 bg-green-400/15" },
  { key: "books", label: "Books", icon: BookOpen, accent: "text-blue-900 dark:text-blue-300 bg-blue-900/10 dark:bg-blue-400/15" },
  { key: "handouts", label: "Handouts", icon: FileText, accent: "text-green-600 dark:text-green-300 bg-green-400/15" },
  { key: "courses", label: "Courses", icon: GraduationCap, accent: "text-blue-900 dark:text-blue-300 bg-blue-900/10 dark:bg-blue-400/15" },
];

const AdminOverview = ({ onSelectSection }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    adminFetch(API_ENDPOINTS.adminOverview)
      .then((result) => {
        if (active) setData(result);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <p className="text-sm text-gray-500 dark:text-gray-400">Loading overview...</p>;
  if (error) return <p className="text-sm text-red-600 dark:text-red-300">{error}</p>;
  if (!data) return null;

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">Dashboard Overview</h2>
        <p className="text-sm text-gray-600 dark:text-gray-300">
          Signed in as administrator: {data.admin?.username}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {statCards.map(({ key, label, icon: Icon, accent }) => (
          <div
            key={key}
            className="p-6 rounded-2xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shadow-md"
          >
            <div className={`inline-flex h-11 w-11 items-center justify-center rounded-xl mb-4 ${accent}`}>
              <Icon size={20} />
            </div>
            <p className="text-3xl font-bold text-gray-900 dark:text-white">
              {data.counts?.[key] ?? 0}
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="p-6 rounded-2xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shadow-md">
          <div className="flex items-center justify-between gap-3 mb-4">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Recent Accounts</h3>
            <button
              type="button"
              onClick={() => onSelectSection("users")}
              className="text-sm font-semibold text-green-600 dark:text-green-400 hover:underline"
            >
              Manage users
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs uppercase text-gray-500 dark:text-gray-400 border-b border-gray-100 dark:border-gray-700">
                <tr>
                  <th className="py-2 pr-3">Username</th>
                  <th className="py-2 pr-3">Email</th>
                  <th className="py-2">Role</th>
                </tr>
              </thead>
              <tbody>
                {(data.recent_users || []).map((u) => (
                  <tr key={u.id} className="border-b border-gray-100 dark:border-gray-700/60 last:border-0">
                    <td className="py-2.5 pr-3 font-medium text-gray-900 dark:text-white">{u.username}</td>
                    <td className="py-2.5 pr-3 text-gray-600 dark:text-gray-300">{u.email}</td>
                    <td className="py-2.5">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                        u.role === "admin"
                          ? "bg-green-400/20 text-green-700 dark:text-green-300"
                          : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300"
                      }`}>
                        {u.role}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-gradient-to-br from-green-400/15 to-blue-900/15 border border-green-400/25 dark:border-blue-400/20 rounded-2xl shadow-md">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Quick Actions</h3>
          <p className="text-sm text-gray-600 dark:text-gray-300 mb-5">
            Manage accounts and learning resources from one place.
          </p>
          <div className="flex flex-wrap gap-2.5">
            {[
              ["users", "Users"],
              ["books", "Books"],
              ["handouts", "Handouts"],
              ["courses", "Courses"],
            ].map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => onSelectSection(key)}
                className="px-4 py-2 rounded-full text-sm font-semibold bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:border-green-400 transition-colors"
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminOverview;
