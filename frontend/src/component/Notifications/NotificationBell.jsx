import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Bell, CheckCheck, Loader2 } from "lucide-react";
import { useAuth } from "../AuthContext";
import {
  formatNotificationTime,
  getNotifications,
  getUnreadCount,
  isSafeInternalPath,
  markAllNotificationsRead,
  markNotificationRead,
} from "./notificationApi";

const POLL_MS = 45000;

const NotificationBell = () => {
  const { isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const rootRef = useRef(null);
  const mountedRef = useRef(true);

  const [open, setOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [markingAll, setMarkingAll] = useState(false);
  const [markingId, setMarkingId] = useState(null);

  const handleAuthError = useCallback(
    async (err) => {
      if (err?.status === 401) {
        setOpen(false);
        setItems([]);
        setUnreadCount(0);
        await logout();
        return true;
      }
      return false;
    },
    [logout]
  );

  const refreshUnreadCount = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const data = await getUnreadCount();
      if (!mountedRef.current) return;
      const count = Number(data?.unread_count ?? 0);
      setUnreadCount(Number.isFinite(count) && count > 0 ? count : 0);
    } catch (err) {
      if (await handleAuthError(err)) return;
    }
  }, [isAuthenticated, handleAuthError]);

  const loadRecent = useCallback(async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    setError("");
    try {
      const data = await getNotifications({ page: 1, limit: 6 });
      if (!mountedRef.current) return;
      setItems(Array.isArray(data?.notifications) ? data.notifications : []);
    } catch (err) {
      if (await handleAuthError(err)) return;
      if (mountedRef.current) setError(err?.message || "Could not load notifications.");
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  }, [isAuthenticated, handleAuthError]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!isAuthenticated) {
      setUnreadCount(0);
      setItems([]);
      setError("");
      setOpen(false);
      return undefined;
    }

    refreshUnreadCount();
    const id = window.setInterval(refreshUnreadCount, POLL_MS);
    const onFocus = () => refreshUnreadCount();
    window.addEventListener("focus", onFocus);
    return () => {
      window.clearInterval(id);
      window.removeEventListener("focus", onFocus);
    };
  }, [isAuthenticated, refreshUnreadCount]);

  useEffect(() => {
    if (open) loadRecent();
  }, [open, loadRecent]);

  useEffect(() => {
    if (!open) return undefined;
    const handlePointer = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) setOpen(false);
    };
    const handleKey = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handlePointer);
    document.addEventListener("touchstart", handlePointer);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handlePointer);
      document.removeEventListener("touchstart", handlePointer);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  const onMarkAll = async () => {
    if (markingAll || unreadCount === 0) return;
    setMarkingAll(true);
    setError("");
    try {
      await markAllNotificationsRead();
      if (!mountedRef.current) return;
      setItems((prev) => prev.map((n) => ({ ...n, is_read: true, read_at: n.read_at || new Date().toISOString() })));
      setUnreadCount(0);
    } catch (err) {
      if (await handleAuthError(err)) return;
      if (mountedRef.current) setError(err?.message || "Could not mark notifications as read.");
    } finally {
      if (mountedRef.current) setMarkingAll(false);
    }
  };

  const onItemClick = async (notification) => {
    const dest = isSafeInternalPath(notification?.link_url) ? notification.link_url : null;
    const wasUnread = !notification?.is_read;
    if (wasUnread && markingId !== notification.recipient_id) {
      setMarkingId(notification.recipient_id);
      setItems((prev) =>
        prev.map((n) => (n.recipient_id === notification.recipient_id ? { ...n, is_read: true } : n))
      );
      setUnreadCount((c) => Math.max(0, c - 1));
      try {
        await markNotificationRead(notification.recipient_id);
      } catch (err) {
        if (await handleAuthError(err)) return;
        if (mountedRef.current) {
          setItems((prev) =>
            prev.map((n) => (n.recipient_id === notification.recipient_id ? { ...n, is_read: false } : n))
          );
          setUnreadCount((c) => c + 1);
          setError(err?.message || "Could not mark notification as read.");
        }
        setMarkingId(null);
        return;
      }
      if (mountedRef.current) setMarkingId(null);
    }

    setOpen(false);
    if (dest) navigate(dest);
  };

  if (!isAuthenticated) return null;

  const badge = unreadCount > 99 ? "99+" : String(unreadCount);

  return (
    <div className="relative" ref={rootRef}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={unreadCount > 0 ? `Open notifications, ${unreadCount} unread` : "Open notifications"}
        className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:border-green-400 hover:text-green-600 dark:hover:text-green-400 transition-colors"
      >
        <Bell size={18} />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold leading-none flex items-center justify-center ring-2 ring-white dark:ring-gray-900">
            {badge}
          </span>
        )}
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Notifications"
          className="absolute right-0 mt-2 w-[22rem] max-w-[calc(100vw-2rem)] rounded-2xl border border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-lg overflow-hidden z-50"
        >
          <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-gray-900 dark:text-white">Notifications</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {unreadCount > 0 ? `${unreadCount} unread` : "You're all caught up"}
              </p>
            </div>
            <button
              type="button"
              onClick={onMarkAll}
              disabled={markingAll || unreadCount === 0}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-green-600 dark:text-green-400 hover:text-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {markingAll ? <Loader2 size={13} className="animate-spin" /> : <CheckCheck size={13} />}
              Mark all read
            </button>
          </div>

          <div className="max-h-96 overflow-y-auto">
            {loading && (
              <div className="px-4 py-8 flex items-center justify-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                <Loader2 size={16} className="animate-spin text-green-500" />
                Loading notifications...
              </div>
            )}

            {!loading && error && (
              <div className="px-4 py-6 text-sm text-red-600 dark:text-red-300">
                <p>{error}</p>
                <button
                  type="button"
                  onClick={loadRecent}
                  className="mt-2 font-semibold text-green-600 dark:text-green-400 hover:underline"
                >
                  Try again
                </button>
              </div>
            )}

            {!loading && !error && items.length === 0 && (
              <div className="px-4 py-8 text-center">
                <div className="mx-auto mb-2 h-10 w-10 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center text-gray-400">
                  <Bell size={18} />
                </div>
                <p className="text-sm font-medium text-gray-700 dark:text-gray-200">No notifications yet</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">New announcements and resource updates will appear here.</p>
              </div>
            )}

            {!loading && !error && items.map((n) => (
              <button
                key={n.recipient_id}
                type="button"
                role="menuitem"
                onClick={() => onItemClick(n)}
                className={`w-full text-left px-4 py-3 border-b border-gray-50 dark:border-gray-700/70 last:border-b-0 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors ${
                  n.is_read ? "" : "bg-green-50/60 dark:bg-green-900/10"
                }`}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`mt-1.5 h-2 w-2 rounded-full shrink-0 ${n.is_read ? "bg-transparent" : "bg-green-500"}`}
                    aria-hidden="true"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className={`text-sm truncate ${n.is_read ? "font-medium text-gray-800 dark:text-gray-200" : "font-semibold text-gray-900 dark:text-white"}`}>
                        {n.title || "Notification"}
                      </p>
                      {markingId === n.recipient_id && <Loader2 size={13} className="animate-spin text-green-500 shrink-0 mt-0.5" />}
                    </div>
                    {n.message && (
                      <p className="text-xs text-gray-600 dark:text-gray-400 mt-0.5 line-clamp-2">{n.message}</p>
                    )}
                    <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1.5">{formatNotificationTime(n.created_at)}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>

          <div className="px-4 py-2.5 border-t border-gray-100 dark:border-gray-700 bg-gray-50/70 dark:bg-gray-800/70">
            <Link
              to="/notifications"
              onClick={() => setOpen(false)}
              className="block text-center text-sm font-semibold text-green-600 dark:text-green-400 hover:text-green-700"
            >
              View all notifications
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
