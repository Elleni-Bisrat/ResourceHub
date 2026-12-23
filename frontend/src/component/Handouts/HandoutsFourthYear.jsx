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

export default HandoutsFourthYear;
