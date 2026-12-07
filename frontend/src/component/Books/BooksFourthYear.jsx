import React from "react";
import BooksYearLayout from "./BooksYearLayout";

const BooksFourthYear = () => {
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
    { title: "Embedded Systems", icon: "🤖🔌" },
    { title: "Software Project Management", icon: "📊🗂️" },
    { title: "Software Quality Assurance and Testing", icon: "✅🧪" },
    { title: "Research Methods in Software Engineering", icon: "📚🔍" },
    { title: "Human Computer Interaction", icon: "🧑‍💻🖱️" },
    { title: "Introduction to Machine Learning", icon: "🧠📈" },
    { title: "Industrial Internship", icon: "🏭🧑‍💼" },
  ];

  return (
    <BooksYearLayout
      yearLabel="Fourth Year"
      currentPath="/BooksFourthYear"
      handoutsPath="/HandoutsFourthYear"
      firstSemesterCourses={firstSemesterCourses}
      secondSemesterCourses={secondSemesterCourses}
    />
  );
};

export default BooksFourthYear;
