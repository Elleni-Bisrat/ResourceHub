import { API_ENDPOINTS } from "../../config/api";

const parseJson = async (response) => {
  try {
    return await response.json();
  } catch {
    return {};
  }
};

const request = async (url, options = {}) => {
  const response = await fetch(url, {
    credentials: "include",
    headers: { Accept: "application/json", ...(options.headers || {}) },
    ...options,
  });
  const data = await parseJson(response);
  if (!response.ok) {
    const error = new Error(data.error || "Request failed");
    error.status = response.status;
    error.data = data;
    throw error;
  }
  return data;
};

export const getNotifications = ({ page = 1, limit = 10, unreadOnly = false } = {}) => {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });
  if (unreadOnly) params.set("unread_only", "1");
  return request(`${API_ENDPOINTS.notifications}?${params.toString()}`, { method: "GET" });
};

export const getUnreadCount = () => request(API_ENDPOINTS.notificationsUnreadCount, { method: "GET" });

export const markNotificationRead = (recipientId) =>
  request(API_ENDPOINTS.notificationsMarkRead, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ recipient_id: recipientId }),
  });

export const markAllNotificationsRead = () =>
  request(API_ENDPOINTS.notificationsMarkAllRead, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({}),
  });

export const isSafeInternalPath = (value) => {
  if (typeof value !== "string") return false;
  const path = value.trim();
  if (!path.startsWith("/") || path.startsWith("//")) return false;
  if (path.includes("\\")) return false;
  if (Array.from(path).some((ch) => ch.charCodeAt(0) < 32)) return false;
  try {
    const url = new URL(path, "http://localhost");
    return url.origin === "http://localhost" && url.pathname.startsWith("/");
  } catch {
    return false;
  }
};

export const formatNotificationTime = (value) => {
  if (!value) return "";
  const date = new Date(String(value).replace(" ", "T"));
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};
