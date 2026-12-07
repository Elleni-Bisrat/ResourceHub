import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";

const repoRoot = path.resolve(import.meta.dirname, "..");

const requiredPaths = [
  "frontend/package.json",
  "frontend/src/App.js",
  "frontend/src/pages/Home.jsx",
  "frontend/src/pages/Aboutus.jsx",
  "frontend/src/pages/Courses.jsx",
  "frontend/src/component/Books/BooksYearLayout.jsx",
  "frontend/src/component/Books/BooksSecondYear.jsx",
  "frontend/src/component/Books/BooksThirdYear.jsx",
  "frontend/src/component/Books/BooksFourthYear.jsx",
  "frontend/src/component/Books/BooksFifthYear.jsx",
  "backend/pdf_files.php",
  "docs/README.md",
  "src/README.md",
  "tests/README.md",
  "releases/README.md",
];

for (const relativePath of requiredPaths) {
  const fullPath = path.join(repoRoot, relativePath);
  assert.ok(fs.existsSync(fullPath), `Expected path to exist: ${relativePath}`);
}

console.log(`Smoke check passed (${requiredPaths.length} required files verified).`);
