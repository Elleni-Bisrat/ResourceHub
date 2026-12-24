import React from "react";
import About from "./Aboutus";
import { Link } from "react-router-dom";
import Navigate from "../component/Nav";
import { ArrowRight, BookOpen, CheckCircle2, Sparkles } from "lucide-react";

function Home() {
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
  return (
    <section
      aria-labelledby="home-heading"
      className="relative isolate flex min-h-[640px] flex-col overflow-hidden bg-cover bg-center lg:min-h-[720px]"
      style={{ backgroundImage: "url('/images/book.png')" }}
    >
      <div className="absolute inset-0 -z-10 bg-slate-950/75 dark:bg-slate-950/85" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-slate-950/80 via-slate-900/60 to-green-950/40" />

      <div className="relative z-10 flex flex-1 flex-col">
        <Navigate />
        <div className="flex flex-1 items-center">
          <div className="container mx-auto grid max-w-7xl items-center gap-12 px-6 py-16 md:px-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16 lg:py-20">
            <div className="max-w-3xl">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-green-300/30 bg-green-400/10 px-4 py-2 text-sm font-medium text-green-200 backdrop-blur-sm">
                <Sparkles size={16} aria-hidden="true" />
                Built for software engineering students
              </div>
              <h1 id="home-heading" className="text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl md:text-6xl lg:text-7xl">
                Your study resources,
                <span className="block text-green-300">all in one place.</span>
              </h1>
              <p className="mt-6 max-w-2xl text-base leading-8 text-gray-200 sm:text-lg">
                Find organized books, handouts, assignments, and useful learning materials for every year of your software engineering journey.
              </p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <Link
                  to="/signup"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-400 px-7 py-3.5 text-base font-bold text-slate-950 shadow-lg shadow-green-950/30 transition hover:bg-green-300 focus:outline-none focus:ring-2 focus:ring-green-300 focus:ring-offset-2 focus:ring-offset-slate-900"
                >
                  Get started
                  <ArrowRight size={18} aria-hidden="true" />
                </Link>
                <Link
                  to="/courses"
                  className="inline-flex items-center justify-center rounded-xl border border-white/60 bg-white/5 px-7 py-3.5 text-base font-bold text-white transition hover:border-white hover:bg-white hover:text-slate-950 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-slate-900"
                >
                  Browse resources
                </Link>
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
                    className="group flex items-center justify-between rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-sm font-semibold text-white transition hover:border-green-300/60 hover:bg-green-400 hover:text-slate-950 focus:outline-none focus:ring-2 focus:ring-green-300 focus:ring-offset-2 focus:ring-offset-slate-900"
                  >
                    {item.label}
                    <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </Link>
                ))}
              </div>
              <p className="mt-6 flex items-center gap-2 text-xs text-gray-300">
                <CheckCircle2 size={15} className="text-green-300" aria-hidden="true" />
                Simple, organized, and easy to access
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const Hero = () => <Nav />;

export default Home;
