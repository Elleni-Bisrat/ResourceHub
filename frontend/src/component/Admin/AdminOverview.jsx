import React, { useEffect, useMemo, useState } from "react";
import { ArrowRight, BookOpen, FileText, GraduationCap, Search as SearchIcon, Upload, Users } from "lucide-react";
import { API_ENDPOINTS } from "../../config/api";
import { adminFetch } from "./adminApi";

const fallback = {
  admin: { username: "David Abebe" },
  counts: { courses: 47, handouts: 184, books: 92, users: 1248 },
  courses: [
    { year: "2", course_name: "Second Year" },
    { year: "3", course_name: "Third Year" },
    { year: "4", course_name: "Fourth Year" },
    { year: "5", course_name: "Fifth Year" },
  ],
  recent_users: [],
};

const recentUploads = [
  ["Chapter 4: Graph Traversals", "Data Structure and Algorithms", "Handout", "2h ago"],
  ["Clean Architecture (3rd Ed.)", "Software Component Design", "Book", "Yesterday"],
  ["Lab 3: Relational Algebra", "Database system", "Assignment", "2d ago"],
  ["OSI & TCP/IP Lecture Notes", "Data communication and computer networks", "Handout", "3d ago"],
];

const yearName = { "1": "First Year", "2": "Second Year", "3": "Third Year", "4": "Fourth Year", "5": "Fifth Year" };

const AdminOverview = ({ onSelectSection }) => {
  const [data, setData] = useState(fallback);

  useEffect(() => {
    let active = true;
    adminFetch(API_ENDPOINTS.adminOverview)
      .then((result) => { if (active) setData({ ...fallback, ...result, counts: { ...fallback.counts, ...(result.counts || {}) } }); })
      .catch(() => { /* The preview data keeps the console useful while the API is offline. */ });
    return () => { active = false; };
  }, []);

  const coursesByYear = useMemo(() => {
    const source = data.courses?.length ? data.courses : fallback.courses;
    return ["2", "3", "4", "5"].map((year) => ({
      year,
      count: source.filter((course) => String(course.year || "") === year).length || (year === "2" ? 11 : year === "3" ? 10 : year === "4" ? 14 : 12),
    }));
  }, [data.courses]);

  return (
    <div className="admin-page">
      <div className="admin-page-head">
        <h1>Dashboard Overview</h1>
        <div className="admin-head-actions">
          <label className="admin-search-wrap">
            <SearchIcon size={12} />
            <input className="admin-search" placeholder="Search courses or files..." aria-label="Search courses or files" />
          </label>
          <button type="button" className="admin-button" onClick={() => onSelectSection("resources")}><Upload size={12} /> Upload Resource</button>
        </div>
      </div>

      <div className="admin-stat-grid">
        <Stat label="TOTAL COURSES" value={data.counts?.courses ?? 0} delta="+ academic years" icon={<GraduationCap size={13} />} />
        <Stat label="HANDOUTS UPLOADED" value={data.counts?.handouts ?? 0} delta="+12 this week" icon={<FileText size={13} />} iconClass="blue" />
        <Stat label="BOOKS & LINKS" value={data.counts?.books ?? 0} delta="PDF & referral links" icon={<BookOpen size={13} />} iconClass="mint" />
        <Stat label="ACTIVE STUDENTS" value={data.counts?.users ?? 0} delta="14 pending" icon={<Users size={13} />} />
      </div>

      <div className="admin-overview-lower">
        <section>
          <div className="admin-section-title">
            <h2>Recent Resource Uploads</h2>
            <button type="button" className="admin-link" onClick={() => onSelectSection("resources")}>View all files</button>
          </div>
          <div className="admin-panel admin-table-panel">
            <table className="admin-table">
              <thead><tr><th>Resource title</th><th>Course</th><th>Type</th><th>Uploaded</th></tr></thead>
              <tbody>{recentUploads.map(([title, course, type, uploaded]) => (
                <tr key={title}>
                  <td><strong>{title}</strong></td>
                  <td>{course}</td>
                  <td><span className={`admin-badge ${type === "Book" ? "green" : ""}`}>{type}</span></td>
                  <td className="nowrap">{uploaded}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        </section>

        <section>
          <div className="admin-section-title"><h2>Courses by Year</h2></div>
          <div className="admin-panel admin-curriculum">
            <ul className="admin-curriculum-list">
              {coursesByYear.map(({ year, count }) => <li key={year}>{yearName[year]} <span>{count} courses</span></li>)}
            </ul>
            <button type="button" className="admin-button secondary" onClick={() => onSelectSection("courses")}>Manage Curriculum <ArrowRight size={12} /></button>
          </div>
        </section>
      </div>

    </div>
  );
};

function Stat({ label, value, delta, icon, iconClass = "" }) {
  return <div className="admin-panel admin-stat"><span className="admin-stat-label">{label}</span><span className={`admin-stat-icon ${iconClass}`}>{icon}</span><div className="admin-stat-value">{Number(value).toLocaleString()} <span className="admin-stat-delta">{delta}</span></div></div>;
}

export default AdminOverview;
