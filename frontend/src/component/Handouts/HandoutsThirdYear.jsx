import React from "react";
import HandoutsYearLayout from "./HandoutsYearLayout";

const HandoutsThirdYear = () => (
  <HandoutsYearLayout
    yearLabel="Third Year"
    currentPath="/HandoutsThirdYear"
    booksPath="/BooksThirdYear"
    firstSemesterCourses={[
      { title: "Object Oriented Programming" },
      { title: "Data Structure and Algorithms" },
      { title: "Computer Organization and Architecture" },
      { title: "Internet Programming 1" },
      { title: "System Analysis and Modelling" },
    ]}
    secondSemesterCourses={[
      { title: "Internet programming 2" },
      { title: "OperatingSystem" },
      { title: "Software requirements engineering" },
      { title: "Advanced programming" },
      { title: "Flat" },
    ]}
  />
);

export default HandoutsThirdYear;
