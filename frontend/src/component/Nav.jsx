import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ChevronDown, LogOut, Menu, ShieldCheck, User, X } from "lucide-react";
import Search from "./Search";
import ThemeToggle from "./ThemeToggle";
import { useAuth } from "./AuthContext";
import NotificationBell from "./Notifications/NotificationBell";

const getInitials = (username) => {
  const parts = String(username || "")
    .trim()
    .split(/[\s_.-]+/)
    .filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  return (parts[0] || "U").slice(0, 1).toUpperCase();
};

function Navigate() {
  const { isAuthenticated, isAdmin, user, logout, clearPendingPath } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);

  useEffect(() => {
    setMenuOpen(false);
    setProfileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleClick = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const handleLogout = async () => {
    await logout();
    setMenuOpen(false);
    setProfileOpen(false);
    navigate("/login");
  };

  const navLinkClass = (path) =>
    `px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
      location.pathname === path
        ? "bg-green-400 text-white shadow-sm"
        : "text-gray-700 dark:text-gray-200 hover:text-green-600 dark:hover:text-green-400 hover:bg-gray-100 dark:hover:bg-gray-800"
    }`;

  const links = [
    { label: "Home", to: "/" },
    { label: "About", to: "/about" },
    { label: "Courses", to: "/courses" },
    ...(isAdmin ? [{ label: "Admin", to: "/admin" }] : []),
  ];

  return (
    <header className="sticky top-0 z-50 w-full bg-white/95 dark:bg-gray-900/95 backdrop-blur border-b border-gray-200 dark:border-gray-700 shadow-sm transition-colors duration-300">
      <div className="h-1 w-full bg-gradient-to-r from-green-200 to-blue-900" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="hidden lg:flex h-16 items-center justify-between gap-6">
          <Link to="/" className="flex items-center gap-3 shrink-0">
            <img
              src="/images/logoo.webp"
              alt="ResourceHub logo"
              className="w-10 h-10 rounded-full object-cover ring-2 ring-green-400/60"
            />
            <span className="text-lg font-bold tracking-tight text-gray-900 dark:text-white">
              <span className="text-green-500 dark:text-green-400">SE-</span>RESOURCE
            </span>
          </Link>

          <nav aria-label="Main navigation" className="flex items-center gap-1">
            {links.map((link) => (
              <Link key={link.to} to={link.to} className={navLinkClass(link.to)}>
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <div className="w-48 xl:w-56">
              <Search />
            </div>
            <ThemeToggle />
            {isAuthenticated && <NotificationBell />}

            {isAuthenticated ? (
              <div className="relative" ref={profileRef}>
                <button
                  type="button"
                  onClick={() => setProfileOpen((open) => !open)}
                  aria-haspopup="menu"
                  aria-expanded={profileOpen}
                  aria-label="Open profile menu"
                  className="inline-flex items-center gap-2 rounded-full border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 pl-1 pr-2.5 py-1 hover:border-green-400 transition-colors"
                >
                  <span className="h-8 w-8 rounded-full bg-green-400 text-white flex items-center justify-center text-sm font-bold shrink-0">
                    {getInitials(user?.user)}
                  </span>
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-200 max-w-[96px] truncate hidden xl:block">
                    {user?.user || "Profile"}
                  </span>
                  <ChevronDown size={16} className="text-gray-500 dark:text-gray-400" />
                </button>

                {profileOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-64 rounded-2xl border border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-lg p-2"
                  >
                    <div className="px-3 py-3 border-b border-gray-100 dark:border-gray-700 mb-1">
                      <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                        {user?.user || "Account"}
                      </p>
                      {user?.email && (
                        <p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">
                          {user.email}
                        </p>
                      )}
                    </div>
                    <Link
                      to="/profile"
                      role="menuitem"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-green-600 dark:hover:text-green-400 transition-colors"
                    >
                      <User size={16} />
                      My Profile
                    </Link>
                    {isAdmin && (
                      <Link
                        to="/admin"
                        role="menuitem"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-green-600 dark:hover:text-green-400 transition-colors"
                      >
                        <ShieldCheck size={16} />
                        Admin Dashboard
                      </Link>
                    )}
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-red-600 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                    >
                      <LogOut size={16} />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  onClick={() => clearPendingPath()}
                  className="inline-flex h-9 items-center px-4 rounded-full text-sm font-semibold text-gray-700 dark:text-gray-200 hover:text-green-600 dark:hover:text-green-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="inline-flex h-9 items-center px-4 rounded-full text-sm font-semibold bg-green-400 hover:bg-green-500 text-white shadow-sm transition-colors"
                >
                  Sign up
                </Link>
              </div>
            )}
          </div>
        </div>

        <div className="flex lg:hidden h-16 items-center justify-between gap-3">
          <Link to="/" className="flex items-center gap-2.5 min-w-0">
            <img
              src="/images/logoo.webp"
              alt="ResourceHub logo"
              className="w-9 h-9 rounded-full object-cover ring-2 ring-green-400/60 shrink-0"
            />
            <span className="text-base font-bold tracking-tight truncate text-gray-900 dark:text-white">
              <span className="text-green-500 dark:text-green-400">SE-</span>RESOURCE
            </span>
          </Link>
          <div className="flex items-center gap-2 shrink-0">
            {isAuthenticated && <NotificationBell />}
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
              aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:text-green-600 dark:hover:text-green-400 hover:border-green-400 transition-colors"
            >
              {menuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
      </div>

      {menuOpen && (
        <div
          id="mobile-navigation"
          className="lg:hidden border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-4 sm:px-6 py-4 shadow-lg"
        >
          <div className="max-w-7xl mx-auto space-y-4">
            <Search />
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {links.map((link) => (
                <Link key={link.to} to={link.to} className={navLinkClass(link.to)}>
                  {link.label}
                </Link>
              ))}
            </nav>

            {isAuthenticated ? (
              <div className="pt-3 border-t border-gray-100 dark:border-gray-700 space-y-2">
                <Link
                  to="/profile"
                  className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700"
                >
                  <span className="h-10 w-10 rounded-full bg-green-400 text-white flex items-center justify-center text-sm font-bold shrink-0">
                    {getInitials(user?.user)}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                      {user?.user || "Account"}
                    </p>
                    <p className="text-xs text-green-600 dark:text-green-400">View profile</p>
                  </div>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full text-sm font-semibold border border-red-200 dark:border-red-800/80 text-red-600 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors"
                >
                  <LogOut size={16} />
                  Logout
                </button>
              </div>
            ) : (
              <div className="pt-3 border-t border-gray-100 dark:border-gray-700 grid grid-cols-2 gap-3">
                <Link
                  to="/login"
                  onClick={() => clearPendingPath()}
                  className="inline-flex items-center justify-center h-10 px-4 rounded-full text-sm font-semibold border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:border-green-400 transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="inline-flex items-center justify-center h-10 px-4 rounded-full text-sm font-semibold bg-green-400 hover:bg-green-500 text-white transition-colors"
                >
                  Sign up
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

export default Navigate;
