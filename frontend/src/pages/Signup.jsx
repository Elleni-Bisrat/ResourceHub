import { API_ENDPOINTS } from "../config/api";
import React, { useEffect, useState } from "react";
import Navigate from "../component/Nav";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../component/AuthContext";
import { Eye, EyeOff } from "lucide-react";

function Signup() {
  const [user, setUser] = useState("");
  const [email, setEmail] = useState("");
  const [pass1, setPass1] = useState("");
  const [pass2, setPass2] = useState("");
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const { signIn, pendingPath, setPendingPath, clearPendingPath } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (location.state?.from) {
      setPendingPath(location.state.from);
    }
  }, [location.state, setPendingPath]);

  const handleInput = (e, type) => {
    setError("");
    const val = e.target.value;
    switch (type) {
      case "user":
        setUser(val);
        break;
      case "email":
        setEmail(val);
        break;
      case "pass1":
        setPass1(val);
        break;
      case "pass2":
        setPass2(val);
        break;
      default:
    }
  };

  const validateFields = () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!user || !email || !pass1 || !pass2) {
      setError("All fields are required");
      return false;
    }
    if (user.length < 3) {
      setError("Username must be at least 3 characters");
      return false;
    }
    if (!emailRegex.test(email)) {
      setError("Invalid email format");
      return false;
    }
    if (pass1.length < 8) {
      setError("Password must be at least 8 characters");
      return false;
    }
    if (pass1 !== pass2) {
      setError("Passwords do not match");
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateFields()) return;

    setIsLoading(true);
    setError("");
    setMsg("");

    try {
      const response = await fetch(API_ENDPOINTS.signup, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify({
          user: user,
          email: email,
          password: pass1,
          confirm_password: pass2
        }),
      });

      const data = await response.json();

      if (!response.ok || data.result !== "Signup successful") {
        throw new Error(data.result || "Registration failed");
      }

      const target = location.state?.from || pendingPath || "/";
      signIn({ user, email, role: "student" });
      clearPendingPath();
      setMsg(data.result || "Signup successful!");
      setUser("");
      setEmail("");
      setPass1("");
      setPass2("");
      navigate(target, { replace: true });
    } catch (err) {
      setError(err.message || "An error occurred. Please try again.");
      console.error("Signup error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const targetLabel = pendingPath
    ? pendingPath.replace(/^\/(Books|Handouts)/, "").replace(/Year$/, " Year")
    : "";

  const fieldClass =
    "h-11 w-full rounded-lg border border-gray-300 bg-white px-3.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 hover:border-gray-400 focus:border-green-400 focus:ring-2 focus:ring-green-400/20 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:placeholder:text-gray-500 dark:hover:border-gray-600 dark:focus:border-green-400";

  const passwordToggleClass =
    "absolute right-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-gray-400 hover:text-gray-700 focus:outline-none focus:ring-2 focus:ring-green-400/30 dark:hover:text-gray-200";

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 dark:bg-[#0d162b] dark:text-white">
      <Navigate />

      <main className="flex min-h-[calc(100vh-4.25rem)] items-center bg-gray-50 px-5 py-10 dark:bg-[#0d162b] sm:px-8 lg:py-14">
        <div className="mx-auto grid w-full max-w-7xl items-center gap-12 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-20">
            <section className="min-w-0">
              <h1 className="max-w-2xl text-5xl font-extrabold leading-[0.95] tracking-[-0.055em] text-gray-950 dark:text-white sm:text-7xl">
                Start your
                <span className="block text-green-400">first chapter.</span>
              </h1>
              <p className="mt-6 max-w-md text-sm leading-6 text-gray-600 dark:text-gray-300 sm:text-base">
                Books, handouts, and courses for software engineering,
                <span className="block">all in one place.</span>
              </p>
              <img
                src="/images/book.png"
                alt="Books stacked with glasses"
                className="mt-8 w-full max-w-[540px] rounded-xl border border-gray-200 object-contain shadow-2xl shadow-gray-950/20 dark:border-gray-700 dark:shadow-black/30"
              />
            </section>

            <section className="w-full max-w-[400px] justify-self-center lg:justify-self-end">
              {pendingPath && (
                <div className="mb-4 rounded-lg border border-amber-300/50 bg-amber-50 px-4 py-3 text-sm leading-5 text-amber-800 dark:border-amber-300/20 dark:bg-amber-400/10 dark:text-amber-200">
                  Please create an account or log in to access {targetLabel}.
                </div>
              )}

              <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-xl shadow-gray-950/10 dark:border-gray-700 dark:bg-gray-900/80 dark:shadow-black/20 sm:p-7">
                <div className="mb-6 flex rounded-full bg-gray-100 p-1.5 dark:bg-gray-800">
                  <Link
                    to="/login"
                    state={location.state}
                    className="flex h-9 flex-1 items-center justify-center rounded-full text-sm font-semibold text-gray-600 transition hover:text-gray-950 dark:text-gray-300 dark:hover:text-white"
                  >
                    Login
                  </Link>
                  <Link
                    to="/signup"
                    className="flex h-9 flex-1 items-center justify-center rounded-full bg-green-400 text-sm font-semibold text-white shadow-sm"
                  >
                    Sign up
                  </Link>
                </div>

                <h2 className="text-2xl font-bold tracking-[-0.03em] text-gray-950 dark:text-white">Create account</h2>
                <p className="mt-1.5 text-sm text-gray-500 dark:text-gray-400">Join SE-Resource to access your learning resources.</p>

                {(error || msg) && (
                  <div
                    role={error ? "alert" : "status"}
                    aria-live="polite"
                    className={`mt-4 rounded-lg border px-3.5 py-3 text-sm ${
                      error
                        ? "border-red-200 bg-red-50 text-red-700 dark:border-red-900/70 dark:bg-red-950/40 dark:text-red-300"
                        : "border-green-200 bg-green-50 text-green-700 dark:border-green-900/70 dark:bg-green-950/40 dark:text-green-300"
                    }`}
                  >
                    {error || msg}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                  <div>
                    <label htmlFor="signup-username" className="mb-1.5 block text-sm font-semibold text-gray-700 dark:text-gray-200">
                      Username
                    </label>
                    <input
                      id="signup-username"
                      name="username"
                      type="text"
                      autoComplete="username"
                      value={user}
                      onChange={(e) => handleInput(e, "user")}
                      className={fieldClass}
                      placeholder="Pick a username"
                    />
                  </div>

                  <div>
                    <label htmlFor="signup-email" className="mb-1.5 block text-sm font-semibold text-gray-700 dark:text-gray-200">
                      Email address
                    </label>
                    <input
                      id="signup-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => handleInput(e, "email")}
                      className={fieldClass}
                      placeholder="you@example.com"
                    />
                  </div>

                  <div>
                    <label htmlFor="signup-password" className="mb-1.5 block text-sm font-semibold text-gray-700 dark:text-gray-200">
                      Password
                    </label>
                    <div className="relative">
                      <input
                        id="signup-password"
                        name="password"
                        type={showPassword ? "text" : "password"}
                        autoComplete="new-password"
                        value={pass1}
                        onChange={(e) => handleInput(e, "pass1")}
                        className={`${fieldClass} pr-10`}
                        placeholder="At least 8 characters"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((visible) => !visible)}
                        className={passwordToggleClass}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                      >
                        {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="signup-confirm-password" className="mb-1.5 block text-sm font-semibold text-gray-700 dark:text-gray-200">
                      Confirm password
                    </label>
                    <div className="relative">
                      <input
                        id="signup-confirm-password"
                        name="confirm_password"
                        type={showConfirmPassword ? "text" : "password"}
                        autoComplete="new-password"
                        value={pass2}
                        onChange={(e) => handleInput(e, "pass2")}
                        className={`${fieldClass} pr-10`}
                        placeholder="Repeat your password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword((visible) => !visible)}
                        className={passwordToggleClass}
                        aria-label={showConfirmPassword ? "Hide confirmation password" : "Show confirmation password"}
                      >
                        {showConfirmPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    aria-busy={isLoading}
                    className="h-11 w-full rounded-lg bg-green-400 px-4 text-sm font-bold text-white shadow-[0_10px_22px_-12px_rgba(74,222,128,0.85)] transition hover:bg-green-500 focus:outline-none focus:ring-2 focus:ring-green-300/40 disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {isLoading ? "Creating account..." : "Create account"}
                  </button>
                </form>

                <p className="mt-5 text-center text-sm text-gray-500 dark:text-gray-400">
                  Already have an account?{" "}
                  <Link to="/login" state={location.state} className="font-semibold text-green-600 hover:text-green-500 hover:underline dark:text-green-400">
                    Log in
                  </Link>
                </p>
              </div>
            </section>
        </div>
      </main>
    </div>
  );
}

export default Signup;
