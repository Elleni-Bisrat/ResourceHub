import React from "react";
import HandoutsYearLayout from "./HandoutsYearLayout";

const HandoutsSecondYear = () => (
  <HandoutsYearLayout
    yearLabel="Second Year"
    currentPath="/HandoutsSecondYear"
    booksPath="/BooksSecondYear"
    firstSemesterCourses={[
      { title: "DiscreteMaths" },
      { title: "Introduction to Software Engineering" },
      { title: "Probability and statistics " },
      { title: "History" },
      { title: "Fundamental C" },
      { title: "Globaltrend" },
    ]}
    secondSemesterCourses={[
      { title: "Fundamentals of programming C++ 2" },
      { title: "Digital logic design" },
      { title: "Data communication and computer networks" },
      { title: "Database system" },
      { title: "Economics" },
    ]}
  />
);

export default HandoutsSecondYear;
