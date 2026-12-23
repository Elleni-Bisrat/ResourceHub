import { API_ENDPOINTS } from "../config/api";
import React, { useEffect, useState } from "react";
import Navigate from "../component/Nav";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Footer from "../component/Footer";
import { useAuth } from "../component/AuthContext";

function Login() {
  const [user, setUser] = useState("");
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");
  const { signIn, pendingPath, setPendingPath, clearPendingPath } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (location.state?.from) {
      setPendingPath(location.state.from);
    }
  }, [location.state, setPendingPath]);

  const handleInput = (e, type) => {
    switch (type) {
      case "user":
        setError("");
        setUser(e.target.value);
        if (e.target.value === "") {
          setError("User field is empty");
        }
        break;
      case "email":
        setError("");
        setEmail(e.target.value);
        if (e.target.value === "") {
          setError("Email is empty");
        }
        break;
      case "password":
        setError("");
        setPassword(e.target.value);
        if (e.target.value === "") {
          setError("Password field is empty");
        }
        break;
      default:
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!user || !email || !password) {
      setError("All fields are required");
      setMsg("");
      return;
    }

    setError("");
    setMsg("Logging in...");

    try {
      const response = await fetch(API_ENDPOINTS.login, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user: user,
          email: email,
          password: password,
        }),
      });

      const text = await response.text();
      console.log("Raw response:", text);
      const json = JSON.parse(text);

      if (json.result !== "Logged in successfully! Redirecting...") {
        setError(json.result || "Login failed");
        setMsg("");
        return;
      }

      const target = location.state?.from || pendingPath || "/";
      signIn({ user, email, role: json.role || "student" });
      clearPendingPath();
      setMsg(json.result);
      setError("");
      setUser("");
      setEmail("");
      setPassword("");
      navigate(target, { replace: true });
    } catch (err) {
      setError("Fetch error: " + err.message);
      setMsg("");
    }
  };

  const targetLabel = pendingPath
    ? pendingPath.replace(/^\/(Books|Handouts)/, "").replace(/Year$/, " Year")
    : "";

  return (
    <div
      className="bg-cover bg-center h-screen text-white"
      style={{ backgroundImage: "url('/images/book.png')" }}
    >
      <Navigate />
      {pendingPath && (
        <div className="mx-auto mt-4 max-w-2xl px-4 text-center text-sm text-gray-100 bg-black bg-opacity-50 border border-green-400/40 rounded-xl py-3">
          Please log in or create an account to access {targetLabel} and the full ResourceHub features.
        </div>
      )}
      <div className="flex m-20 ">
        <div className="flex justify-center item-center rounded shadow-4xl p-10 mt-10 bg-[rgb(35,40,32)]  ">
          <form action="" method="" onSubmit={handleSubmit}>
            <div className="w-44">
              <p className="mb-4">
                {error !== "" ? (
                  <span className="text-red-500">{error}</span>
                ) : (
                  <span className="text-green-400">{msg}</span>
                )}
              </p>
            </div>
            <label htmlFor="login-username">Username</label>
            <br />
            <input
              id="login-username"
              type="text"
              value={user}
              onChange={(e) => handleInput(e, "user")}
              className="focus:outline-none rounded text-black"
            />
            <br />
            <label htmlFor="login-email">Email</label>
            <br />
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(e) => handleInput(e, "email")}
              className="focus:outline-none rounded text-black"
            />
            <br />
            <label htmlFor="login-password">Password</label>
            <br />
            <input
              id="login-password"
              type="password"
              value={password}
              onChange={(e) => handleInput(e, "password")}
              className="focus:outline-none rounded text-black"
            />
            <br />
            <br />
            <button type="submit" className="h-6 w-full bg-green-500 rounded hover:bg-green-600">
              Login
            </button>
            <p className="mt-4 text-sm">Don't have an account
              <Link to="/signup" state={location.state} className="text-blue-400"> signup</Link>
            </p>
          </form>
        </div>
      </div>
      <Footer />
    </div>
  );
}

export default Login;
