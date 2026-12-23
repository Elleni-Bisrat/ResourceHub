const normalize = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

const course = (title, ...aliases) => ({
  title,
  keys: [title, ...aliases].map(normalize).filter(Boolean),
});

export const normalizeCourseName = normalize;

export const COURSE_YEARS = [
  {
    year: "2",
    label: "Second Year",
    booksPath: "/BooksSecondYear",
    handoutsPath: "/HandoutsSecondYear",
    semesters: [
      {
        label: "First Semester",
        courses: [
          course("DiscreteMaths"),
          course("Introduction to Software Engineering"),
          course("Probability and statistics", "Probability"),
          course("History"),
          course("Fundamental C", "FundmentalC"),
          course("Globaltrend"),
        ],
      },
      {
        label: "Second Semester",
        courses: [
          course("Fundamentals of programming C++ 2"),
          course("Digital logic design", "DLD"),
          course("Data communication and computer networks", "Datacomunication"),
          course("Database system", "Database"),
          course("Economics"),
        ],
      },
    ],
  },
  {
    year: "3",
    label: "Third Year",
    booksPath: "/BooksThirdYear",
    handoutsPath: "/HandoutsThirdYear",
    semesters: [
      {
        label: "First Semester",
        courses: [
          course("Object Oriented Programming"),
          course("Data Structure and Algorithms"),
          course("Computer Organization and Architecture"),
          course("Internet Programming 1"),
          course("System Analysis and Modelling"),
        ],
      },
      {
        label: "Second Semester",
        courses: [
          course("Internet programming 2"),
          course("OperatingSystem"),
          course("Software requirements engineering"),
          course("Advanced programming"),
          course("Flat"),
        ],
      },
    ],
  },
  {
    year: "4",
    label: "Fourth Year",
    booksPath: "/BooksFourthYear",
    handoutsPath: "/HandoutsFourthYear",
    semesters: [
      {
        label: "First Semester",
        courses: [
          course("Senior Research Project Phase 1"),
          course("Software Configuration Management"),
          course("Elective 1"),
          course("Computer System Security"),
          course("Software Component Design"),
          course("Open Source Software Paradigms"),
          course("Distributed Systems"),
        ],
      },
      {
        label: "Second Semester",
        courses: [
          course("Embedded Systems"),
          course("Software Project Management"),
          course("Software Quality Assurance and Testing"),
          course("Research Methods in Software Engineering"),
          course("Human Computer Interaction"),
          course("Introduction to Machine Learning"),
          course("Industrial Internship"),
        ],
      },
    ],
  },
  {
    year: "5",
    label: "Fifth Year",
    booksPath: "/BooksFifthYear",
    handoutsPath: "/HandoutsFifthYear",
    semesters: [
      {
        label: "First Semester",
        courses: [
          course("Senior Research Project Phase 1"),
          course("Software Configuration Management"),
          course("Elective 1"),
          course("Computer System Security"),
          course("Software Component Design"),
          course("Open Source Software Paradigms"),
          course("Distributed Systems"),
        ],
      },
      {
        label: "Second Semester",
        courses: [
          course("Senior Research Project 2"),
          course("Elective 2"),
          course("Software Evolution and Maintenance"),
          course("Software Defined System"),
          course("Selected Topics in Software Engineering"),
        ],
      },
    ],
  },
];

export const COURSE_ENTRIES = COURSE_YEARS.flatMap((group) =>
  group.semesters.flatMap((semester) =>
    semester.courses.map((item) => ({
      ...item,
      year: group.year,
      yearLabel: group.label,
      booksPath: group.booksPath,
      handoutsPath: group.handoutsPath,
      semester: semester.label,
      searchText: normalize(`${item.title} ${item.keys.join(" ")}`),
    }))
  )
);

export const COURSE_ICONS = [
  "BookOpen",
  "Code2",
  "Calculator",
  "Database",
  "Network",
  "Cpu",
  "ShieldCheck",
  "Layers",
  "PieChart",
  "GitBranch",
];
