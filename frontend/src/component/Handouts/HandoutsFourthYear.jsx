import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ChevronDown,
  Download,
  FileText,
  Loader2,
} from "lucide-react";
import Navigate from "../Nav";
import Footer from "../Footer";

const yearTabs = [
  { label: "Second Year", path: "/HandoutsSecondYear" },
  { label: "Third Year", path: "/HandoutsThirdYear" },
  { label: "Fourth Year", path: "/HandoutsFourthYear" },
  { label: "Fifth Year", path: "/HandoutsFifthYear" },
];

const HandoutsFourthYear = () => {
  const [expanded, setExpanded] = useState("");
  const [downloadingKey, setDownloadingKey] = useState(null);

  const toggleCourse = (title) => {
    setExpanded(expanded === title ? null : title);
  };

  const firstSemesterCourses = [
    {
      title: "Principles of Compiler Design",
      icon: "🛠️🔤",
      chapters: [
        {
          title: "Chapter 1:",
        },
        {
          title: "Chapter 2: ",
        },
        {
          title: "Chapter 3: ",
        },
        {
          title: "Chapter 4:",
        },
      ],
    },
    {
      title: "Mobile Computing and Programming",
      icon: "📱💻",
      chapters: [
        {
          title: "Chapter 1:",
        },
        {
          title: "Chapter 2: ",
        },
        {
          title: "Chapter 3: ",
        },
        {
          title: "Chapter 4:",
        },
      ],
    },
    {
      title: "Software Design and Architecture",
      icon: "🏗️🧠",
      chapters: [
        {
          title: "Chapter 1:",
        },
        {
          title: "Chapter 2: ",
        },
        {
          title: "Chapter 3: ",
        },
        {
          title: "Chapter 4:",
        },
      ],
    },
    {
      title: "Introduction to Artificial Intelligence",
      icon: "🤖🧠",
      chapters: [
        {
          title: "Chapter 1:",
        },
        {
          title: "Chapter 2: ",
        },
        {
          title: "Chapter 3: ",
        },
        {
          title: "Chapter 4:",
        },
      ],
    },
    {
      title: "Computer Graphics",
      icon: "🖼️🧊",
      chapters: [
        {
          title: "Chapter 1:",
        },
        {
          title: "Chapter 2: ",
        },
        {
          title: "Chapter 3: ",
        },
        {
          title: "Chapter 4:",
        },
      ],
    },
    {
      title: "Integrated Engineering Team Project",
      icon: "👥🛠️",
      chapters: [
        {
          title: "Chapter 1:",
        },
        {
          title: "Chapter 2: ",
        },
        {
          title: "Chapter 3: ",
        },
        {
          title: "Chapter 4:",
        },
      ],
    },
  ];

  const secondSemesterCourses = [
    {
      title: "Embedded Systems",
      icon: "🤖🔌",
      chapters: [
        {
          title: "Chapter 1:",
        },
        {
          title: "Chapter 2: ",
        },
        {
          title: "Chapter 3: ",
        },
        {
          title: "Chapter 4:",
        },
      ],
    },
    {
      title: "Software Project Management",
      icon: "📊🗂️",
      chapters: [
        {
          title: "Chapter 1:",
        },
        {
          title: "Chapter 2: ",
        },
        {
          title: "Chapter 3: ",
        },
        {
          title: "Chapter 4:",
        },
      ],
    },
    {
      title: "Software Quality Assurance and Testing",
      icon: "✅🧪",
      chapters: [
        {
          title: "Chapter 1:",
        },
        {
          title: "Chapter 2: ",
        },
        {
          title: "Chapter 3: ",
        },
        {
          title: "Chapter 4:",
        },
      ],
    },
    {
      title: "Research Methods in Software Engineering",
      icon: "📚🔍",
      chapters: [
        {
          title: "Chapter 1:",
        },
        {
          title: "Chapter 2: ",
        },
        {
          title: "Chapter 3: ",
        },
        {
          title: "Chapter 4:",
        },
      ],
    },
    {
      title: "Human Computer Interaction",
      icon: "🧑‍💻🖱️",
      chapters: [
        {
          title: "Chapter 1:",
        },
        {
          title: "Chapter 2: ",
        },
        {
          title: "Chapter 3: ",
        },
        {
          title: "Chapter 4:",
        },
      ],
    },
    {
      title: "Introduction to Machine Learning",
      icon: "🧠📈",
      chapters: [
        {
          title: "Chapter 1:",
        },
        {
          title: "Chapter 2: ",
        },
        {
          title: "Chapter 3: ",
        },
        {
          title: "Chapter 4:",
        },
      ],
    },
    {
      title: "Industrial Internship",
      icon: "🏭🧑‍💼",
      chapters: [
        {
          title: "Chapter 1:",
        },
        {
          title: "Chapter 2: ",
        },
        {
          title: "Chapter 3: ",
        },
        {
          title: "Chapter 4:",
        },
      ],
    },
  ];

  const handleDownload = async (courseTitle, chapterTitle) => {
    const downloadKey = `${courseTitle}::${chapterTitle}`;
    setDownloadingKey(downloadKey);

    try {
      const chapterMatch = chapterTitle.match(/(\d+)/);
      const chapterNum = chapterMatch ? chapterMatch[1] : null;

      const response = await fetch(
        "http://localhost/GROUP4_IPII_PROJECT/backend/download_handouts.php",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            course_name: courseTitle.trim(),
            chapter: chapterNum,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || result.error) {
        throw new Error(result.error || "Failed to download");
      }

      const link = document.createElement("a");
      link.href = result.download_url;
      link.download = result.file_name || "handout.pdf";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error("Download error:", error);
      alert(`Download failed: ${error.message}`);
    } finally {
      setDownloadingKey(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-100 dark:from-gray-900 dark:to-gray-800 text-gray-900 dark:text-white transition-colors duration-300 flex flex-col">
      <Navigate />

      <main className="container mx-auto px-4 sm:px-6 py-8 md:py-10 flex-1 max-w-6xl">
        <div className="mb-10 bg-white dark:bg-gray-800 rounded-2xl p-5 sm:p-6 md:p-8 shadow-md border border-gray-100 dark:border-gray-700">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
            <div>
              <Link
                to="/courses"
                className="inline-flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300 hover:text-green-500 dark:hover:text-green-400 transition-colors mb-2 rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-gray-800"
              >
                <ArrowLeft size={16} aria-hidden="true" />
                Back to Courses
              </Link>
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 dark:text-white tracking-tight">
                Fourth Year — Handouts &amp; Resources
              </h1>
              <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300 mt-1.5">
                Browse and download semester-wise lecture handouts organized by chapter.
              </p>
            </div>

            <Link
              to="/BooksFourthYear"
              className="bg-green-400 hover:bg-green-500 text-white font-semibold px-6 py-2.5 rounded-full text-sm transition-colors text-center shrink-0 w-full sm:w-auto focus:outline-none focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-gray-800"
            >
              View Fourth Year Books
            </Link>
          </div>

          <nav
            aria-label="Academic year handouts"
            className="flex flex-wrap gap-2 pt-4 border-t border-gray-100 dark:border-gray-700"
          >
            {yearTabs.map((tab) => {
              const isActive = tab.path === "/HandoutsFourthYear";
              return (
                <Link
                  key={tab.path}
                  to={tab.path}
                  aria-current={isActive ? "page" : undefined}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-gray-800 ${
                    isActive
                      ? "bg-green-400 text-white shadow-sm"
                      : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-green-400 hover:text-white dark:hover:bg-green-500"
                  }`}
                >
                  {tab.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <section aria-labelledby="first-semester-heading" className="mb-12">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
            <h2
              id="first-semester-heading"
              className="text-2xl md:text-3xl font-bold border-l-4 border-green-400 pl-4 text-gray-900 dark:text-white"
            >
              First Semester
            </h2>
            <span className="text-sm font-medium px-3 py-1 rounded-full bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200">
              {firstSemesterCourses.length}{" "}
              {firstSemesterCourses.length === 1 ? "Course" : "Courses"}
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-start">
            {firstSemesterCourses.map((course, index) => (
              <CourseCard
                key={course.title}
                course={course}
                panelId={`sem1-course-${index}`}
                isExpanded={expanded === course.title}
                onToggle={() => toggleCourse(course.title)}
                onDownload={handleDownload}
                downloadingKey={downloadingKey}
              />
            ))}
          </div>
        </section>

        <section aria-labelledby="second-semester-heading" className="mb-12">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
            <h2
              id="second-semester-heading"
              className="text-2xl md:text-3xl font-bold border-l-4 border-green-400 pl-4 text-gray-900 dark:text-white"
            >
              Second Semester
            </h2>
            <span className="text-sm font-medium px-3 py-1 rounded-full bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200">
              {secondSemesterCourses.length}{" "}
              {secondSemesterCourses.length === 1 ? "Course" : "Courses"}
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-start">
            {secondSemesterCourses.map((course, index) => (
              <CourseCard
                key={course.title}
                course={course}
                panelId={`sem2-course-${index}`}
                isExpanded={expanded === course.title}
                onToggle={() => toggleCourse(course.title)}
                onDownload={handleDownload}
                downloadingKey={downloadingKey}
              />
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

const CourseCard = ({
  course,
  panelId,
  isExpanded,
  onToggle,
  onDownload,
  downloadingKey,
}) => (
  <article
    className={`bg-white dark:bg-gray-800 rounded-xl shadow-md hover:shadow-xl border transition-all duration-300 overflow-hidden ${
      isExpanded
        ? "border-green-400 dark:border-green-500 ring-1 ring-green-400/30 shadow-lg"
        : "border-gray-100 dark:border-gray-700 hover:border-green-300 dark:hover:border-green-600"
    }`}
  >
    <div className="p-5 sm:p-6 flex flex-col justify-between gap-5">
      <div className="flex items-start gap-3.5">
        <div
          aria-hidden="true"
          className="min-w-[3rem] h-12 px-2 rounded-xl bg-green-50 dark:bg-green-900/30 border border-green-100 dark:border-green-800/50 flex items-center justify-center text-lg leading-none whitespace-nowrap shrink-0"
        >
          {course.icon}
        </div>
        <div className="min-w-0">
          <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white leading-snug break-words">
            {course.title.trim()}
          </h3>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1">
            {course.chapters.length} chapters available
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isExpanded}
        aria-controls={panelId}
        className={`w-full inline-flex items-center justify-center gap-2 font-medium text-sm px-4 py-2.5 rounded-lg transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-gray-800 ${
          isExpanded
            ? "bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-100"
            : "bg-green-400 hover:bg-green-500 text-white shadow-sm"
        }`}
      >
        <span>{isExpanded ? "Hide chapters" : "View course materials"}</span>
        <ChevronDown
          size={16}
          aria-hidden="true"
          className={`transition-transform duration-200 ${
            isExpanded ? "rotate-180" : ""
          }`}
        />
      </button>
    </div>

    {isExpanded && (
      <div
        id={panelId}
        className="px-5 sm:px-6 pb-5 sm:pb-6 pt-4 border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50"
      >
        <div className="flex items-center justify-between mb-3">
          <h4 className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
            <FileText size={14} aria-hidden="true" />
            Select a chapter
          </h4>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {course.chapters.map((chapter, index) => {
            const downloadKey = `${course.title}::${chapter.title}`;
            const isDownloading = downloadingKey === downloadKey;
            const displayLabel = chapter.title.replace(/:\s*$/, "").trim();

            return (
              <button
                key={index}
                type="button"
                onClick={() => onDownload(course.title, chapter.title)}
                disabled={isDownloading}
                aria-label={`Download ${course.title.trim()} ${displayLabel}`}
                className="group inline-flex items-center justify-between gap-2 w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 text-gray-800 dark:text-gray-100 hover:bg-green-500 hover:border-green-500 hover:text-white dark:hover:bg-green-500 dark:hover:border-green-500 dark:hover:text-white active:scale-[0.98] disabled:opacity-60 disabled:cursor-wait transition-all duration-200 text-sm font-medium shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-gray-900"
              >
                <span className="truncate">
                  {isDownloading ? "Loading..." : displayLabel}
                </span>
                {isDownloading ? (
                  <Loader2
                    size={15}
                    aria-hidden="true"
                    className="shrink-0 animate-spin text-green-500 group-hover:text-white dark:text-green-400"
                  />
                ) : (
                  <Download
                    size={15}
                    aria-hidden="true"
                    className="shrink-0 text-green-500 group-hover:text-white dark:text-green-400 dark:group-hover:text-white transition-colors"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>
    )}
  </article>
);

export default HandoutsFourthYear;
