import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowUpRight,
  BookOpen,
  FileText,
  GraduationCap,
  Hash,
  Home,
  Loader2,
  LogOut,
  Mail,
  ShieldCheck,
  User,
} from "lucide-react";
import Navigate from "../component/Nav";
import Footer from "../component/Footer";
import { useAuth } from "../component/AuthContext";
import { API_ENDPOINTS } from "../config/api";

const getInitials = (username) => {
  const parts = String(username || "")
    .trim()
    .split(/[\s_.-]+/)
    .filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return (parts[0] || "U").slice(0, 1).toUpperCase();
};

const shortcuts = [
  {
    label: "Books",
    description: "Second Year books & resources",
    to: "/BooksSecondYear",
    icon: BookOpen,
  },
  {
    label: "Handouts",
    description: "Second Year lecture handouts",
    to: "/HandoutsSecondYear",
    icon: FileText,
  },
  {
    label: "Courses",
    description: "Browse all years and subjects",
    to: "/courses",
    icon: GraduationCap,
  },
  {
    label: "Home",
    description: "Return to the ResourceHub home",
    to: "/",
    icon: Home,
  },
];

function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [year, setYear] = useState("");
  const [savingYear, setSavingYear] = useState(false);
  const [yearMsg, setYearMsg] = useState("");
  const [yearErr, setYearErr] = useState("");

  useEffect(() => {
    let cancelled = false;

    const loadProfile = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await fetch(API_ENDPOINTS.profile, {
          method: "GET",
          credentials: "include",
          headers: { Accept: "application/json" },
        });
        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
          if (response.status === 401) {
            await logout();
            navigate("/login", { replace: true });
            return;
          }
          throw new Error(data.error || "Failed to load profile.");
        }

        if (!cancelled) { setProfile(data.user); setYear(data.user?.year || ""); }
      } catch (err) {
        if (!cancelled) setError(err.message || "Failed to load profile.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadProfile();
    return () => {
      cancelled = true;
    };
  }, [logout, navigate]);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const handleYearSave = async () => {
    setYearMsg(""); setYearErr("");
    if (!/^[1-5]$/.test(year)) { setYearErr("Select a valid academic year (1-5)."); return; }
    setSavingYear(true);
    try {
      const response = await fetch(API_ENDPOINTS.profile, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ year }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        if (response.status === 401) { await logout(); navigate("/login", { replace: true }); return; }
        throw new Error(data.error || "Failed to update academic year.");
      }
      setProfile(data.user);
      setYear(data.user?.year || "");
      setYearMsg("Academic year updated.");
    } catch (err) {
      setYearErr(err.message || "Failed to update academic year.");
    } finally {
      setSavingYear(false);
    }
  };

  const overviewCards = profile
    ? [
        { label: "Username", value: profile.username, icon: User, tone: "green" },
        { label: "Email address", value: profile.email, icon: Mail, tone: "blue" },
        { label: "Account ID", value: `#${profile.id}`, icon: Hash, tone: "green" },
        { label: "Academic year", value: profile.year ? `Year ${profile.year}` : "Not set", icon: GraduationCap, tone: "blue" },
      ]
    : [];

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-100 dark:from-gray-900 dark:to-gray-800 text-black dark:text-white transition-colors duration-300 flex flex-col">
      <Navigate />
      <main className="flex-1 container mx-auto px-4 sm:px-6 py-8 md:py-10 max-w-6xl w-full">
        {loading && (
          <div className="flex flex-col items-center justify-center rounded-2xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shadow-md py-20 gap-3">
            <Loader2 size={32} className="animate-spin text-green-500" />
            <p className="text-sm font-medium text-gray-600 dark:text-gray-300">
              Loading your profile...
            </p>
          </div>
        )}

        {!loading && error && (
          <div className="max-w-2xl mx-auto rounded-2xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 p-6 text-red-700 dark:text-red-300 shadow-md">
            <div className="flex items-start gap-3">
              <AlertCircle size={22} className="shrink-0 mt-0.5" />
              <div>
                <h1 className="text-lg font-semibold">Could not load your profile</h1>
                <p className="mt-1 text-sm">{error}</p>
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="mt-4 inline-flex items-center gap-2 bg-green-400 hover:bg-green-500 text-white font-semibold px-5 py-2 rounded-full text-sm transition-colors"
                >
                  Try again
                </button>
              </div>
            </div>
          </div>
        )}

        {!loading && !error && !profile && (
          <div className="max-w-2xl mx-auto rounded-2xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shadow-md p-8 text-center">
            <p className="text-gray-600 dark:text-gray-300">
              {user ? "No profile data available." : "You are not logged in."}
            </p>
          </div>
        )}

        {!loading && !error && profile && (
          <div className="space-y-8">
            <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-green-400 via-green-500 to-blue-900 text-white shadow-lg p-6 md:p-8">
              <div className="pointer-events-none absolute -right-12 -top-16 h-56 w-56 rounded-full bg-white/10" />
              <div className="pointer-events-none absolute -bottom-20 right-24 h-40 w-40 rounded-full bg-white/10" />
              <div className="relative flex flex-col sm:flex-row sm:items-center gap-5 sm:gap-6">
                <div className="h-20 w-20 rounded-full bg-white text-green-600 dark:text-green-700 flex items-center justify-center text-3xl font-bold shrink-0 shadow-md ring-4 ring-white/30">
                  {getInitials(profile.username)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-xs font-semibold mb-2">
                    <ShieldCheck size={14} />
                    Your ResourceHub account
                  </div>
                  <h1 className="text-2xl md:text-3xl font-bold leading-tight break-words">
                    Welcome back, {profile.username}
                  </h1>
                  <p className="text-white/85 text-sm md:text-base mt-1 break-all">
                    {profile.email}
                  </p>
                </div>
              </div>
            </section>

            <section aria-labelledby="account-overview-heading">
              <h2
                id="account-overview-heading"
                className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white border-l-4 border-green-400 pl-4 mb-5"
              >
                Account Overview
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {overviewCards.map((card) => {
                  const Icon = card.icon;
                  return (
                    <div
                      key={card.label}
                      className="p-5 rounded-2xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shadow-md hover:shadow-lg transition-all duration-300"
                    >
                      <div
                        className={`inline-flex p-3 rounded-xl mb-4 ${
                          card.tone === "green"
                            ? "bg-green-400/15 text-green-600 dark:text-green-400"
                            : "bg-blue-500/15 text-blue-700 dark:text-blue-300"
                        }`}
                      >
                        <Icon size={22} />
                      </div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                        {card.label}
                      </p>
                      <p className="mt-1.5 text-base font-semibold text-gray-900 dark:text-white break-words">
                        {card.value}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <section
                aria-labelledby="account-information-heading"
                className="lg:col-span-2 p-6 md:p-8 rounded-2xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shadow-md"
              >
                <h2
                  id="account-information-heading"
                  className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white border-l-4 border-green-400 pl-4 mb-2"
                >
                  Account Information
                </h2>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
                  Details retrieved from your ResourceHub account record.
                </p>
                <dl className="divide-y divide-gray-100 dark:divide-gray-700">
                  {[
                    { label: "Username", value: profile.username, icon: User },
                    { label: "Email address", value: profile.email, icon: Mail },
                    { label: "Account ID", value: `#${profile.id}`, icon: Hash },
                    { label: "Academic year", value: profile.year ? `Year ${profile.year}` : "Not set", icon: GraduationCap },
                  ].map((row) => {
                    const Icon = row.icon;
                    return (
                      <div key={row.label} className="py-4 flex items-center gap-4">
                        <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-green-400/15 text-green-600 dark:text-green-400 shrink-0">
                          <Icon size={18} />
                        </span>
                        <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 w-32 shrink-0">
                          {row.label}
                        </dt>
                        <dd className="text-sm md:text-base font-medium text-gray-900 dark:text-white break-words">
                          {row.value}
                        </dd>
                      </div>
                    );
                  })}
                </dl>
              </section>

              <section
                aria-labelledby="academic-year-heading"
                className="p-6 md:p-8 rounded-2xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shadow-md"
              >
                <h2
                  id="academic-year-heading"
                  className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white border-l-4 border-green-400 pl-4 mb-2"
                >
                  Academic Year
                </h2>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-5">
                  Set your current academic year so you receive year-targeted announcements.
                </p>
                <div className="flex flex-col sm:flex-row sm:items-end gap-3">
                  <label className="flex-1">
                    <span className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Your year</span>
                    <select
                      value={year}
                      onChange={(e) => { setYear(e.target.value); setYearMsg(""); setYearErr(""); }}
                      className="w-full h-10 px-4 rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
                    >
                      <option value="">Select year</option>
                      <option value="1">Year 1</option>
                      <option value="2">Year 2</option>
                      <option value="3">Year 3</option>
                      <option value="4">Year 4</option>
                      <option value="5">Year 5</option>
                    </select>
                  </label>
                  <button
                    type="button"
                    onClick={handleYearSave}
                    disabled={savingYear}
                    className="inline-flex items-center justify-center gap-2 bg-green-400 hover:bg-green-500 disabled:opacity-60 text-white font-semibold px-6 py-2.5 rounded-full text-sm transition-colors"
                  >
                    {savingYear ? <><Loader2 size={16} className="animate-spin" />Saving...</> : "Save year"}
                  </button>
                </div>
                {yearMsg && <p className="mt-3 text-sm text-green-600 dark:text-green-400">{yearMsg}</p>}
                {yearErr && <p className="mt-3 text-sm text-red-600 dark:text-red-400">{yearErr}</p>}
              </section>

              <section
                aria-labelledby="security-heading"
                className="p-6 md:p-8 rounded-2xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shadow-md flex flex-col justify-between"
              >
                <div>
                  <h2
                    id="security-heading"
                    className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white border-l-4 border-blue-500 pl-4 mb-6"
                  >
                    Security &amp; Access
                  </h2>
                  <div className="flex items-start gap-3 p-4 rounded-xl bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800/60 mb-4">
                    <ShieldCheck size={22} className="text-green-600 dark:text-green-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-semibold text-green-800 dark:text-green-300">
                        Session authenticated
                      </p>
                      <p className="text-xs text-green-700 dark:text-green-400/90 mt-1 leading-relaxed">
                        Your account uses authenticated access through a server-side PHP session
                        associated with this browser.
                      </p>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                    Password details are never displayed on this page or stored in browser storage.
                    Sign out when you are finished using a shared device.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="mt-6 w-full inline-flex items-center justify-center gap-2 bg-red-500 hover:bg-red-600 text-white font-semibold px-5 py-2.5 rounded-full text-sm transition-colors shadow-sm"
                >
                  <LogOut size={16} />
                  Logout
                </button>
              </section>
            </div>

            <section aria-labelledby="quick-navigation-heading">
              <h2
                id="quick-navigation-heading"
                className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white border-l-4 border-green-400 pl-4 mb-5"
              >
                Quick Navigation
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {shortcuts.map((shortcut) => {
                  const Icon = shortcut.icon;
                  return (
                    <Link
                      key={shortcut.label}
                      to={shortcut.to}
                      className="group p-5 rounded-2xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 flex flex-col justify-between gap-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <span className="inline-flex p-3 rounded-xl bg-green-400/15 text-green-600 dark:text-green-400 group-hover:bg-green-400 group-hover:text-white transition-colors">
                          <Icon size={22} />
                        </span>
                        <ArrowUpRight
                          size={18}
                          className="text-gray-400 dark:text-gray-500 group-hover:text-green-500 dark:group-hover:text-green-400 transition-colors"
                        />
                      </div>
                      <div>
                        <h3 className="text-base font-semibold text-gray-900 dark:text-white">
                          {shortcut.label}
                        </h3>
                        <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                          {shortcut.description}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}

export default Profile;
