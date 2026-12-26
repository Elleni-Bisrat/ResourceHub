import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { useAuth } from "../AuthContext";
import { API_ENDPOINTS } from "../../config/api";

const AdminRoute = ({ children }) => {
  const { isAuthenticated, logout, signIn } = useAuth();
  const [status, setStatus] = useState(isAuthenticated ? "checking" : "denied");

  useEffect(() => {
    if (!isAuthenticated) {
      setStatus("denied");
      return;
    }
    let active = true;
    setStatus("checking");

    fetch(API_ENDPOINTS.profile, {
      method: "GET",
      credentials: "include",
      headers: { Accept: "application/json" },
    })
      .then(async (response) => {
        if (response.status === 401) {
          if (active) await logout();
          return null;
        }
        if (!response.ok) return null;
        return response.json();
      })
      .then((data) => {
        if (!active || !data?.user) return;
        if (data.user.role === "admin") {
          signIn({
            user: data.user.username,
            email: data.user.email,
            role: data.user.role,
          });
          setStatus("allowed");
        } else {
          setStatus("denied");
        }
      })
      .catch(() => {
        if (active) setStatus("denied");
      });

    return () => {
      active = false;
    };
  }, [isAuthenticated, logout, signIn]);

  if (status === "checking") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-200">
        <div className="flex items-center gap-3 text-sm">
          <Loader2 size={20} className="animate-spin text-green-500" />
          Verifying administrator access...
        </div>
      </div>
    );
  }

  if (status === "denied") {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default AdminRoute;
