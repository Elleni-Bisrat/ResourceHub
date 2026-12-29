import React, { useState } from "react";
import { CloudUpload, ExternalLink, GraduationCap, LayoutDashboard, Menu, Users, X } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../component/AuthContext";
import AdminOverview from "../component/Admin/AdminOverview";
import AdminUsers from "../component/Admin/AdminUsers";
import AdminResources from "../component/Admin/AdminResources";
import AdminCourses from "../component/Admin/AdminCourses";
import "../component/Admin/admin.css";

const sections = [
  { key: "overview", label: "Overview", icon: LayoutDashboard },
  { key: "courses", label: "Courses", icon: GraduationCap },
  { key: "resources", label: "Resources & Uploads", icon: CloudUpload },
  { key: "users", label: "Users & Roles", icon: Users },
];

function AdminDashboard() {
  const [section, setSection] = useState("overview");
  const [menuOpen, setMenuOpen] = useState(false);
  const { user } = useAuth();

  const selectSection = (nextSection) => {
    setSection(nextSection);
    setMenuOpen(false);
  };

  const renderSection = () => {
    switch (section) {
      case "users":
        return <AdminUsers />;
      case "resources":
        return <AdminResources />;
      case "courses":
        return <AdminCourses />;
      default:
        return <AdminOverview onSelectSection={selectSection} />;
    }
  };

  const initials = String(user?.user || "DA").slice(0, 2).toUpperCase();

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link to="/" className="admin-brand">
          <span className="admin-brand-mark"><img src="/images/logoo.webp" alt="" /></span>
          <span><strong><em>SE-</em>RESOURCE</strong><small>Admin Console</small></span>
        </Link>

        <nav className="admin-sidebar-nav" aria-label="Admin sections">
          {sections.map(({ key, label, icon: Icon }) => (
            <button key={key} type="button" onClick={() => selectSection(key)} aria-current={section === key ? "page" : undefined} className={section === key ? "is-active" : ""}>
              <Icon size={15} strokeWidth={2.1} /> <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="admin-sidebar-bottom">
          <Link to="/" className="admin-public-link"><ExternalLink size={13} /> View Public Site</Link>
          <div className="admin-account">
            <span className="admin-avatar">{initials}</span>
            <span><strong>{user?.user || "David Abebe"}</strong><small>Lead Admin</small></span>
          </div>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-mobile-header">
          <Link to="/" className="admin-brand">
            <span className="admin-brand-mark"><img src="/images/logoo.webp" alt="" /></span>
            <span><strong><em>SE-</em>RESOURCE</strong><small>Admin Console</small></span>
          </Link>
          <button type="button" className="admin-menu-button" onClick={() => setMenuOpen((open) => !open)} aria-label="Toggle admin navigation">
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </header>

        <div className={`admin-mobile-nav ${menuOpen ? "is-open" : ""}`}>
          {sections.map(({ key, label, icon: Icon }) => (
            <button key={key} type="button" onClick={() => selectSection(key)} className={section === key ? "is-active" : ""}>
              <Icon size={15} /> {label}
            </button>
          ))}
        </div>

        <main className="admin-content">{renderSection()}</main>
      </div>
    </div>
  );
}

export default AdminDashboard;
