import React from "react";
import HandoutsYearLayout from "./HandoutsYearLayout";

const HandoutsFourthYear = () => (
  <HandoutsYearLayout
    yearLabel="Fourth Year"
    currentPath="/HandoutsFourthYear"
    booksPath="/BooksFourthYear"
    firstSemesterCourses={[
      { title: "Senior Research Project Phase 1" },
      { title: "Software Configuration Management" },
      { title: "Elective 1" },
      { title: "Computer System Security" },
      { title: "Software Component Design" },
      { title: "Open Source Software Paradigms" },
      { title: "Distributed Systems" },
    ]}
    secondSemesterCourses={[
      { title: "Embedded Systems" },
      { title: "Software Project Management" },
      { title: "Software Quality Assurance and Testing" },
      { title: "Research Methods in Software Engineering" },
      { title: "Human Computer Interaction" },
      { title: "Introduction to Machine Learning" },
      { title: "Industrial Internship" },
    ]}
  />
);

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
