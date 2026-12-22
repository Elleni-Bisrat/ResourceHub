import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { LogOut, Menu, X } from "lucide-react";
import Search from "./Search";
import ThemeToggle from "./ThemeToggle";
import { useAuth } from "./AuthContext";

function Navigate() {
  const { isAuthenticated, logout, clearPendingPath } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  const handleProfileClick = (event) => {
    if (isAuthenticated) {
      setMenuOpen(false);
      return;
    }
    event.preventDefault();
    clearPendingPath();
    setMenuOpen(false);
    navigate("/login");
  };

  const handleLogout = async () => {
    await logout();
    setMenuOpen(false);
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
            <Link
              to={isAuthenticated ? "/profile" : "/login"}
              onClick={handleProfileClick}
              className={navLinkClass("/profile")}
            >
              Profile
            </Link>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <div className="w-48 xl:w-56">
              <Search />
            </div>
            <ThemeToggle />
            {isAuthenticated && (
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex h-9 items-center gap-2 px-4 rounded-full text-sm font-semibold border border-red-200 dark:border-red-800/80 text-red-600 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors"
              >
                <LogOut size={16} />
                Logout
              </button>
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
            <div className="w-full">
              <Search />
            </div>
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {links.map((link) => (
                <Link key={link.to} to={link.to} className={navLinkClass(link.to)}>
                  {link.label}
                </Link>
              ))}
              <Link
                to={isAuthenticated ? "/profile" : "/login"}
                onClick={handleProfileClick}
                className={navLinkClass("/profile")}
              >
                Profile
              </Link>
            </nav>
            {isAuthenticated && (
              <button
                type="button"
                onClick={handleLogout}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full text-sm font-semibold border border-red-200 dark:border-red-800/80 text-red-600 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors"
              >
                <LogOut size={16} />
                Logout
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

export default Navigate;
