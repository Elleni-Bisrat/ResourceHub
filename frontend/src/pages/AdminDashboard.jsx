import React, { useState } from "react";
import { BookOpen, FileText, GraduationCap, LayoutDashboard, Users } from "lucide-react";
import Nav from "../component/Nav";
import Footer from "../component/Footer";
import AdminOverview from "../component/Admin/AdminOverview";
import AdminUsers from "../component/Admin/AdminUsers";
import AdminResources from "../component/Admin/AdminResources";
import AdminCourses from "../component/Admin/AdminCourses";

const sections = [
  { key: "overview", label: "Overview", icon: LayoutDashboard },
  { key: "users", label: "Users", icon: Users },
  { key: "books", label: "Books", icon: BookOpen },
  { key: "handouts", label: "Handouts", icon: FileText },
  { key: "courses", label: "Courses", icon: GraduationCap },
];

function AdminDashboard() {
  const [section, setSection] = useState("overview");

  const renderSection = () => {
    switch (section) {
      case "users":
        return <AdminUsers />;
      case "books":
        return <AdminResources kind="books" />;
      case "handouts":
        return <AdminResources kind="handouts" />;
      case "courses":
        return <AdminCourses />;
      default:
        return <AdminOverview onSelectSection={setSection} />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-100 dark:from-gray-900 dark:to-gray-800 flex flex-col transition-colors duration-300">
      <Nav />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col lg:flex-row gap-8">
          <aside className="lg:w-60 shrink-0">
            <div className="p-4 rounded-2xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shadow-md">
              <p className="px-3 pb-3 text-xs font-bold uppercase tracking-wider text-green-600 dark:text-green-400">
                Admin Console
              </p>
              <nav className="flex lg:flex-col gap-1.5 overflow-x-auto" aria-label="Admin sections">
                {sections.map(({ key, label, icon: Icon }) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSection(key)}
                    aria-current={section === key ? "page" : undefined}
                    className={`inline-flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-colors ${
                      section === key
                        ? "bg-green-400 text-white shadow-sm"
                        : "text-gray-700 dark:text-gray-200 hover:bg-green-400/15 hover:text-green-700 dark:hover:text-green-300"
                    }`}
                  >
                    <Icon size={17} />
                    {label}
                  </button>
                ))}
              </nav>
            </div>
          </aside>
          <div className="flex-1 min-w-0">{renderSection()}</div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default AdminDashboard;
