import Home from "./pages/Home";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import About from "./pages/Aboutus";
import Courses from "./pages/Courses";
import Profile from "./pages/Profile";
import AdminDashboard from "./pages/AdminDashboard";
import Notifications from "./pages/Notifications";
import AdminRoute from "./component/Admin/AdminRoute";
import { ThemeProvider } from "./component/ThemeContext";
import { AuthProvider, useAuth } from "./component/AuthContext";

import BooksThirdYear from "./component/Books/BooksThirdYear";
import BooksFourthYear from "./component/Books/BooksFourthYear";
import BooksSecondYear from "./component/Books/BooksSecondYear";
import BooksFifthYear from "./component/Books/BooksFifthYear";

import HandoutsSecondYear from "./component/Handouts/HandoutsSecondYear";
import HandoutsThirdYear from "./component/Handouts/HandoutsThirdYear";
import HandoutsFourthYear from "./component/Handouts/HandoutsFourthYear";
import HandoutsFifthYear from "./component/Handouts/HandoutsFifthYear";

import { BrowserRouter, Navigate, Routes, Route, useLocation } from "react-router-dom";

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  return children;
};

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <div className="min-h-screen bg-white text-black dark:bg-gray-900 dark:text-white transition-colors duration-300">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/about" element={<About />} />
              <Route path="/courses" element={<Courses />} />
              <Route
                path="/profile"
                element={<ProtectedRoute><Profile /></ProtectedRoute>}
              />
              <Route
                path="/notifications"
                element={<ProtectedRoute><Notifications /></ProtectedRoute>}
              />
              <Route
                path="/admin"
                element={<AdminRoute><AdminDashboard /></AdminRoute>}
              />

              <Route
                path="/BooksThirdYear"
                element={<ProtectedRoute><BooksThirdYear /></ProtectedRoute>}
              />
              <Route
                path="/BooksFourthYear"
                element={<ProtectedRoute><BooksFourthYear /></ProtectedRoute>}
              />
              <Route
                path="/BooksSecondYear"
                element={<ProtectedRoute><BooksSecondYear /></ProtectedRoute>}
              />
              <Route
                path="/BooksFifthYear"
                element={<ProtectedRoute><BooksFifthYear /></ProtectedRoute>}
              />

              <Route
                path="/HandoutsSecondYear"
                element={<ProtectedRoute><HandoutsSecondYear /></ProtectedRoute>}
              />
              <Route
                path="/HandoutsThirdYear"
                element={<ProtectedRoute><HandoutsThirdYear /></ProtectedRoute>}
              />
              <Route
                path="/HandoutsFourthYear"
                element={<ProtectedRoute><HandoutsFourthYear /></ProtectedRoute>}
              />
              <Route
                path="/HandoutsFifthYear"
                element={<ProtectedRoute><HandoutsFifthYear /></ProtectedRoute>}
              />
            </Routes>
          </div>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
