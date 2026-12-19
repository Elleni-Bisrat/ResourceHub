# ResourceHub Documentation

**SE-RESOURCE (University Handout and Resource Management)** is a web platform for Software Engineering students to browse and download course books, lecture handouts, and study materials organized by academic year and semester.

## Repository Overview

- `frontend/` — React + Tailwind CSS client application (Create React App)
- `frontend/` — React + Tailwind CSS client application (Create React App, source in `frontend/src/`)
- `backend/` — PHP backend endpoints (`books.php`, `handouts.php`, `pdf_files.php`, `download.php`, `login.php`, `signup.php`) and `Bookscollection/`
- `docs/` — Project documentation and setup guides
- `src/` — Source code index referencing active frontend and backend modules
- `tests/` — Verification and smoke-test scripts
- `releases/` — Release notes and version history

## Running the Frontend Locally

```powershell
cd frontend
npm install
npm start
```

The development server runs at `http://localhost:3000`.

## Main Routes

- `/` — Home page (hero section, quick year access, About section, footer)
- `/about` — About Us & platform features
- `/courses` — Books, handouts, and assignment categories
- `/BooksSecondYear`, `/BooksThirdYear`, `/BooksFourthYear`, `/BooksFifthYear` — Year-specific book pages
- `/HandoutsSecondYear`, `/HandoutsThirdYear`, `/HandoutsFourthYear`, `/HandoutsFifthYear` — Year-specific handout pages
- `/login`, `/signup` — Student authentication pages
