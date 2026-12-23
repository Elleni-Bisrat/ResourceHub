import React from "react";
import { ArrowRight, BookOpen, CheckCircle2, ClipboardList, FileText, Search } from "lucide-react";
import { Link } from "react-router-dom";
import Navigate from "../component/Nav";
import Footer from "../component/Footer";

const features = [
  {
    title: "Access to Handouts",
    desc: "Students can easily view and download subject-wise handouts uploaded by the admin or instructor. These are organized per course and chapter for quick reference.",
    icon: FileText,
  },
  {
    title: "Books and Study Material Links",
    desc: "Curated links to textbooks, reference books, and online study resources are available to help students deepen their understanding of the subjects.",
    icon: BookOpen,
  },
  {
    title: "Assignments and Practice Questions",
    desc: "Assignments for different subjects are uploaded regularly. Students can download them for practice and submission purposes.",
    icon: ClipboardList,
  },
  {
    title: "Smart Search Feature",
    desc: "A powerful search bar allows students to search for specific handouts, books, or assignments across all subjects and semesters in one place.",
    icon: Search,
  },
];

function About({ showNav = true }) {
  return (
    <div className="min-h-screen bg-white text-gray-900 dark:bg-gray-950 dark:text-gray-300 transition-colors duration-300">
      {showNav && <Navigate />}
      <section className="relative overflow-hidden bg-slate-900 px-6 py-20 text-white dark:bg-slate-900 sm:py-24">
        <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-green-400/10 blur-3xl" aria-hidden="true" />
        <div className="container relative mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <p className="mb-4 text-sm font-bold uppercase tracking-[0.2em] text-green-300">About SE-Resource</p>
            <h1 className="max-w-xl text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              A clearer path to better study sessions.
            </h1>
            <div className="mt-6 h-1 w-16 rounded-full bg-green-400" />
          </div>

          <div className="max-w-2xl lg:justify-self-end">
            <p className="text-base leading-8 text-gray-300 sm:text-lg">
              SE-Resource brings the materials software engineering students need into one dependable place. Browse organized handouts, books, assignments, and referral links without losing time searching across different sources.
            </p>
            <div className="mt-7 flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium text-gray-200">
              <span className="flex items-center gap-2"><CheckCircle2 size={17} className="text-green-300" aria-hidden="true" />Organized by year</span>
              <span className="flex items-center gap-2"><CheckCircle2 size={17} className="text-green-300" aria-hidden="true" />Easy to navigate</span>
            </div>
          </div>
        </div>
      </section>

      <section className="container mx-auto grid max-w-7xl gap-5 px-6 py-12 sm:grid-cols-3 sm:py-16">
            <img
              src="/images/girl.png"
              alt="Student studying with course materials"
              className="h-56 w-full rounded-2xl border border-gray-200 object-cover shadow-sm dark:border-gray-800 sm:h-64"
            />
            <img
              src="/images/imagee.png"
              alt="Software engineering books and notes"
              className="h-56 w-full rounded-2xl border border-gray-200 object-cover shadow-sm dark:border-gray-800 sm:h-64"
            />
            <img
              src="/images/image.png"
              alt="University learning resources"
              className="h-56 w-full rounded-2xl border border-gray-200 object-cover shadow-sm dark:border-gray-800 sm:h-64"
            />
      </section>

      <section className="container mx-auto max-w-7xl px-6 pb-20 sm:pb-24">
        <div className="mb-10 max-w-2xl">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-green-600 dark:text-green-300">What you can find here</p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white sm:text-4xl">Everything you need to keep learning.</h2>
          <p className="mt-4 text-base leading-7 text-gray-600 dark:text-gray-400">Purposeful tools and resources, arranged to help you move from finding a topic to studying it with confidence.</p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {features.map((card, idx) => {
            const Icon = card.icon;
            return (
              <div
                key={idx}
                className="group rounded-2xl border border-gray-200 bg-white p-7 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-green-200 hover:shadow-xl dark:border-gray-800 dark:bg-gray-900 dark:hover:border-green-900 sm:p-8"
              >
                <div className="flex items-start gap-5">
                  <div className="shrink-0 rounded-xl bg-green-100 p-3.5 text-green-700 transition-transform duration-300 group-hover:scale-105 dark:bg-green-400/15 dark:text-green-300">
                    <Icon size={24} />
                  </div>
                  <div>
                    <h3 className="mb-2 text-xl font-bold text-gray-900 dark:text-white">
                      {card.title}
                    </h3>
                    <p className="leading-7 text-gray-600 dark:text-gray-400">
                      {card.desc}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="border-t border-gray-200 bg-gray-50 px-6 py-12 dark:border-gray-800 dark:bg-gray-900/60 sm:py-14">
        <div className="container mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Ready to find your next resource?</h2>
            <p className="mt-2 text-gray-600 dark:text-gray-400">Start with the course materials organized for your year.</p>
          </div>
          <Link to="/courses" className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-green-500 px-6 py-3 font-bold text-white transition hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900">
            Browse course materials <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}

export default About;
