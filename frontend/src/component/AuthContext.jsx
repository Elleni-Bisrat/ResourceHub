import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { API_ENDPOINTS } from "../config/api";

const AUTH_STORAGE_KEY = "resourcehub_auth";
const PENDING_PATH_KEY = "resourcehub_pending_path";

const AuthContext = createContext();

const readStoredAuth = () => {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(readStoredAuth);
  const [pendingPath, setPendingPathState] = useState(
    () => sessionStorage.getItem(PENDING_PATH_KEY) || null
  );

  const setPendingPath = useCallback((path) => {
    if (path) {
      sessionStorage.setItem(PENDING_PATH_KEY, path);
    } else {
      sessionStorage.removeItem(PENDING_PATH_KEY);
    }
    setPendingPathState(path || null);
  }, []);

  const signIn = useCallback((account) => {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(account));
    setUser(account);
  }, []);

  const logout = useCallback(async () => {
    try {
      await fetch(API_ENDPOINTS.logout, {
        method: "POST",
        credentials: "include",
      });
    } catch {
    } finally {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      sessionStorage.removeItem(PENDING_PATH_KEY);
      setUser(null);
      setPendingPathState(null);
    }
  }, []);

  const clearPendingPath = useCallback(() => setPendingPath(null), [setPendingPath]);

  const verifiedKeyRef = useRef(null);

  useEffect(() => {
    if (!user) {
      verifiedKeyRef.current = null;
      return;
    }
    const key = `${user.user}::${user.email}`;
    if (verifiedKeyRef.current === key) return;
    let active = true;
    fetch(API_ENDPOINTS.profile, {
      method: "GET",
      credentials: "include",
      headers: { Accept: "application/json" },
    })
      .then(async (response) => {
        if (response.status === 401) {
          if (active) {
            verifiedKeyRef.current = null;
            await logout();
          }
          return;
        }
        if (!response.ok) return;
        return response.json();
      })
      .then((data) => {
        if (!active || !data?.user) return;
        const verified = { user: data.user.username, email: data.user.email, role: data.user.role };
        verifiedKeyRef.current = key;
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(verified));
        setUser(verified);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user, logout]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === "admin",
        signIn,
        logout,
        pendingPath,
        setPendingPath,
        clearPendingPath,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
