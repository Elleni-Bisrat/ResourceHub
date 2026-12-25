import React, { useEffect } from "react";
import About from "./Aboutus";
import { Link, useNavigate } from "react-router-dom";
import Navigate from "../component/Nav";
import { useAuth } from "../component/AuthContext";
import { ArrowRight, BookOpen, CheckCircle2, Sparkles } from "lucide-react";

function Home() {
  const { clearPendingPath } = useAuth();
  useEffect(() => {
    clearPendingPath();
  }, [clearPendingPath]);

  return (
    <div className="bg-white text-gray-900 dark:bg-gray-950 dark:text-white transition-colors duration-300">
      <Hero />
      <About showNav={false} />
    </div>
  );
}

const quickYearLinks = [
  { label: "Second Year", path: "/BooksSecondYear" },
  { label: "Third Year", path: "/BooksThirdYear" },
  { label: "Fourth Year", path: "/BooksFourthYear" },
  { label: "Fifth Year", path: "/BooksFifthYear" },
];

function Nav() {
  const { isAuthenticated, user, setPendingPath } = useAuth();
  const navigate = useNavigate();

  const handleYearSelect = (event, path) => {
    if (isAuthenticated) return;
    event.preventDefault();
    setPendingPath(path);
    navigate("/login", { state: { from: path } });
  };

  return (
    <section
      aria-labelledby="home-heading"
      className="relative isolate flex min-h-[640px] flex-col overflow-hidden bg-cover bg-center lg:min-h-[720px]"
      style={{ backgroundImage: "url('/images/book.png')" }}
    >
      <div className="absolute inset-0 bg-black bg-opacity-50 dark:bg-opacity-60 z-0"></div>

      <div className="relative z-10 flex flex-1 flex-col">
        <Navigate />
        <div className="flex-1 flex items-center">
          <div className="container mx-auto px-6 md:px-12 py-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-10">
            <div className="max-w-2xl">
              {isAuthenticated && (
                <p className="inline-flex items-center px-4 py-1.5 rounded-full bg-green-400/20 border border-green-400/40 text-green-300 text-sm font-semibold mb-4">
                  Welcome back, {user?.user || "Student"}
                </p>
              )}
              <h1 className="text-3xl md:text-6xl font-bold mb-4 text-white dark:text-white leading-tight">
                ALL IN ONE SOFTWARE
                <br />
                ENGINEERING COURSES
              </h1>
              <p className="text-base md:text-lg text-gray-200 mb-8 max-w-xl">
                {isAuthenticated
                  ? "Pick up where you left off and access your books, handouts, and study materials in one place."
                  : "Create an account to access books, handouts, and study materials organized for every academic year."}
              </p>
              <div className="flex flex-wrap gap-4">
                {isAuthenticated ? (
                  <>
                    <Link
                      to="/courses"
                      className="bg-green-400 hover:bg-green-500 text-white font-semibold px-10 py-3 rounded-full text-lg transition-colors shadow-md text-center"
                    >
                      Explore Resources
                    </Link>
                    <Link
                      to="/profile"
                      className="border-2 border-white text-white hover:bg-white hover:text-black font-semibold px-8 py-3 rounded-full text-lg transition-colors text-center"
                    >
                      My Profile
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      to="/signup"
                      className="bg-green-400 hover:bg-green-500 text-white font-semibold px-10 py-3 rounded-full text-lg transition-colors shadow-md text-center"
                    >
                      Sign-up
                    </Link>
                    <Link
                      to="/login"
                      className="border-2 border-white text-white hover:bg-white hover:text-black font-semibold px-8 py-3 rounded-full text-lg transition-colors text-center"
                    >
                      Login
                    </Link>
                    <Link
                      to="/courses"
                      className="text-white hover:text-green-300 font-semibold px-2 py-3 text-lg transition-colors text-center underline-offset-4 hover:underline"
                    >
                      Browse Courses
                    </Link>
                  </>
                )}
              </div>
            </div>

            <div aria-labelledby="quick-access-heading" className="w-full max-w-md justify-self-end rounded-3xl border border-white/20 bg-slate-950/55 p-6 text-white shadow-2xl backdrop-blur-md sm:p-8">
              <div className="mb-6 flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.18em] text-green-300">Quick access</p>
                  <h2 id="quick-access-heading" className="mt-2 text-2xl font-bold">Choose your year</h2>
                </div>
                <div className="rounded-2xl bg-green-400/15 p-3 text-green-300" aria-hidden="true">
                  <BookOpen size={24} />
                </div>
              </div>
              <p className="mb-6 text-sm leading-6 text-gray-300">
                Jump straight to books and study materials organized by academic year.
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {quickYearLinks.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={(event) => handleYearSelect(event, item.path)}
                    className="px-4 py-3 rounded-xl bg-white/10 hover:bg-green-400 text-white font-medium text-sm text-center transition-colors border border-white/15"
                  >
                    {item.label}
                    <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </Link>
                ))}
              </div>
              {!isAuthenticated ? (
                <p className="text-xs text-gray-200 mt-4">
                  Create an account or log in to access the year pages and the full ResourceHub features.
                </p>
              ) : (
                <p className="text-xs text-gray-200 mt-4">
                  You're signed in — select a year to continue learning.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Home;
