import React from "react";
import BooksYearLayout from "./BooksYearLayout";

const BooksFifthYear = () => {
  const firstSemesterCourses = [
    { title: "Senior Research Project Phase 1", icon: "🧪📝" },
    { title: "Software Configuration Management", icon: "🧩⚙️" },
    { title: "Elective 1", icon: "🧾🎯" },
    { title: "Computer System Security", icon: "🔐🖥️" },
    { title: "Software Component Design", icon: "🧱💻" },
    { title: "Open Source Software Paradigms", icon: "🌐💡" },
    { title: "Distributed Systems", icon: "🛰️🔗" },
  ];

  const secondSemesterCourses = [
    { title: "Senior Research Project 2", icon: "🧪📘" },
    { title: "Elective 2", icon: "🧾🎯" },
    { title: "Software Evolution and Maintenance", icon: "🔄🔧" },
    { title: "Software Defined System", icon: "🖧🧠" },
    { title: "Selected Topics in Software Engineering", icon: "📘🧠" },
  ];

  return (
    <BooksYearLayout
      yearLabel="Fifth Year"
      currentPath="/BooksFifthYear"
      handoutsPath="/HandoutsFifthYear"
      firstSemesterCourses={firstSemesterCourses}
      secondSemesterCourses={secondSemesterCourses}
    />
  );
};

export default BooksFifthYear;
