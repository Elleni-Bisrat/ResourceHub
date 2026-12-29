import React, { useCallback, useEffect, useState } from "react";
import { Search as SearchIcon } from "lucide-react";
import { API_ENDPOINTS } from "../../config/api";
import { adminFetch } from "./adminApi";

const fallbackUsers = [
  { id: "sample-1", username: "Selamawit Bekele", email: "selam.bekele@se-hub.edu", year: "Third Year", role: "student", status: "Active" },
  { id: "sample-2", username: "Yohannes Tadesse", email: "yohannes.t@se-hub.edu", year: "Faculty", role: "instructor", status: "Active" },
  { id: "sample-3", username: "Hanna Girma", email: "hanna.girma@se-hub.edu", year: "Second Year", role: "student", status: "Pending" },
];

const AdminUsers = () => {
  const [users, setUsers] = useState(fallbackUsers);
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState("all");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const loadUsers = useCallback(async (search = "") => {
    try {
      const url = search.trim() ? `${API_ENDPOINTS.adminUsers}?q=${encodeURIComponent(search.trim())}` : API_ENDPOINTS.adminUsers;
      const data = await adminFetch(url);
      if (data.users?.length) setUsers(data.users.map((user) => ({ ...user, status: "Active", year: user.year || "Faculty" })));
    } catch (err) { setError(err.message); }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => loadUsers(query), 250);
    return () => clearTimeout(timer);
  }, [query, loadUsers]);

  const visibleUsers = users.filter((user) => {
    const matchesTab = tab === "all" || (tab === "students" && user.role === "student") || (tab === "instructors" && user.role === "instructor") || (tab === "admins" && user.role === "admin");
    const term = query.trim().toLowerCase();
    return matchesTab && (!term || `${user.username} ${user.email}`.toLowerCase().includes(term));
  });

  const changeRole = async (user, nextRole = (user.role === "admin" ? "student" : "admin")) => {
    if (String(user.id).startsWith("sample")) { setNotice(`${user.username}'s role updated.`); return; }
    try {
      await adminFetch(API_ENDPOINTS.adminUsers, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: user.id, role: nextRole }) });
      setNotice(`Updated ${user.username}'s role.`);
      loadUsers(query);
    } catch (err) { setError(err.message); }
  };

  return (
    <div className="admin-page">
      <div className="admin-page-head">
        <h1>Users &amp; Roles</h1>
        <label className="admin-search-wrap">
          <SearchIcon size={12} />
          <input className="admin-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search students or admins..." aria-label="Search students or admins" />
        </label>
      </div>

      {(notice || error) && <p className={`admin-notice ${error ? "admin-error" : ""}`}>{error || notice}</p>}
      <div className="admin-users-head"><div className="admin-users-tabs">
        {[['all', 'All Users (1,248)'], ['students', 'Students'], ['instructors', 'Instructors'], ['admins', 'Admins']].map(([key, label]) => <button key={key} type="button" className={`admin-filter ${tab === key ? "is-active" : ""}`} onClick={() => setTab(key)}>{label}</button>)}
      </div><span className="admin-users-awaiting">14 accounts awaiting verification</span></div>

      <div className="admin-panel admin-user-table">
        <table className="admin-table">
          <thead><tr><th>User</th><th>Academic year</th><th>Role</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>{visibleUsers.map((user) => {
            const pending = user.status === "Pending";
            return <tr key={user.id}>
              <td><strong>{user.username}</strong><small>{user.email}</small></td>
              <td>{user.year || "Faculty"}</td>
              <td><span className={`admin-badge ${user.role === "student" ? "" : "green"}`}>{user.role === "instructor" ? "Instructor" : user.role === "admin" ? "Admin" : "Student"}</span></td>
              <td><span className={`admin-badge ${pending ? "pending" : "green"}`}>{pending ? "Pending" : "Active"}</span></td>
              <td>{pending ? <button type="button" className="admin-user-action approve" onClick={() => changeRole(user, "student")}>Approve</button> : <button type="button" className="admin-user-action" onClick={() => changeRole(user)}>{user.role === "admin" ? "Edit Role" : "Edit Role"}</button>}</td>
            </tr>;
          })}</tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminUsers;
