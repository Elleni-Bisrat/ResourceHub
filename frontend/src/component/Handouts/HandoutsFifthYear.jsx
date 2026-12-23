import React from "react";
import HandoutsYearLayout from "./HandoutsYearLayout";

const HandoutsFifthYear = () => (
  <HandoutsYearLayout
    yearLabel="Fifth Year"
    currentPath="/HandoutsFifthYear"
    booksPath="/BooksFifthYear"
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
      { title: "Senior Research Project 2" },
      { title: "Elective 2" },
      { title: "Software Evolution and Maintenance" },
      { title: "Software Defined System" },
      { title: "Selected Topics in Software Engineering" },
    ]}
  />
);

export default HandoutsFifthYear;
