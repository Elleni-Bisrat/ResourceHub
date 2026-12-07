import React from "react";
import BooksYearLayout from "./BooksYearLayout";

const BooksSecondYear = () => {
  const firstSemesterCourses = [
    { title: "DiscreteMaths", icon: "🧮" },
    { title: "Introduction to Software Engineering", icon: "💻" },
    { title: "Probability ", icon: "🎲" },
    { title: "History", icon: "📜" },
    { title: " FundmentalC", icon: "🔢" },
    { title: "GlobalTrend ", icon: "🌏" },
  ];

  const secondSemesterCourses = [
    { title: "Fundamentals of programming C++ 2", icon: "🔣" },
    { title: "DLD", icon: "⚙️" },
    { title: "Datacomunication", icon: "📡" },
    { title: "Database", icon: "🗃️" },
    { title: "Economics", icon: "💰" },
  ];

  return (
    <BooksYearLayout
      yearLabel="Second Year"
      currentPath="/BooksSecondYear"
      handoutsPath="/HandoutsSecondYear"
      firstSemesterCourses={firstSemesterCourses}
      secondSemesterCourses={secondSemesterCourses}
    />
  );
};

export default BooksSecondYear;
