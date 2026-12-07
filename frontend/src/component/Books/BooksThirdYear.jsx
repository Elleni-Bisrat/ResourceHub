import React from "react";
import BooksYearLayout from "./BooksYearLayout";

const BooksThirdYear = () => {
  const firstSemesterCourses = [
    { title: "Object Oriented Programming", icon: "📚" },
    { title: "Data Structure and Algorithms", icon: "📊" },
    { title: "Computer Organization and Architecture", icon: "🖥️" },
    { title: "Internet Programming 1", icon: "🌐" },
    { title: "System Analysis and Modelling", icon: "📈" },
  ];

  const secondSemesterCourses = [
    { title: "Internet programming 2", icon: "🌐" },
    { title: "OperatingSystem", icon: "🐧" },
    { title: "Software requirements engineering", icon: "📝" },
    { title: "Advanced programming", icon: "🚀" },
    { title: "Flat", icon: "🤖" },
  ];

  return (
    <BooksYearLayout
      yearLabel="Third Year"
      currentPath="/BooksThirdYear"
      handoutsPath="/HandoutsThirdYear"
      firstSemesterCourses={firstSemesterCourses}
      secondSemesterCourses={secondSemesterCourses}
    />
  );
};

export default BooksThirdYear;
