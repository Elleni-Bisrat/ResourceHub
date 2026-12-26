import React, { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, CheckCheck, Loader2, RefreshCw } from "lucide-react";
import Navigate from "../component/Nav";
import Footer from "../component/Footer";
import { useAuth } from "../component/AuthContext";
import {
  formatNotificationTime,
  getNotifications,
  isSafeInternalPath,
  markAllNotificationsRead,
  markNotificationRead,
} from "../component/Notifications/notificationApi";

const PAGE_LIMIT = 10;

function Notifications() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const mountedRef = useRef(true);
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [markingAll, setMarkingAll] = useState(false);
  const [markingId, setMarkingId] = useState(null);

  const handleAuthError = useCallback(
    async (err) => {
      if (err?.status === 401) {
        await logout();
        return true;
      }
      return false;
    },
    [logout]
  );

  const load = useCallback(
    async (nextPage, append) => {
      if (append) setLoadingMore(true);
      else setLoading(true);
      setError("");
      try {
        const data = await getNotifications({ page: nextPage, limit: PAGE_LIMIT });
        if (!mountedRef.current) return;
        const nextItems = Array.isArray(data?.notifications) ? data.notifications : [];
        setItems((prev) => (append ? [...prev, ...nextItems] : nextItems));
        setPage(nextPage);
        setHasMore(Boolean(data?.pagination?.has_more));
      } catch (err) {
        if (await handleAuthError(err)) return;
        if (mountedRef.current) setError(err?.message || "Could not load notifications.");
      } finally {
        if (mountedRef.current) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    [handleAuthError]
  );

  useEffect(() => {
    mountedRef.current = true;
    load(1, false);
    return () => {
      mountedRef.current = false;
    };
  }, [load]);

  const onMarkRead = async (notification) => {
    if (notification.is_read || markingId === notification.recipient_id) return;
    setMarkingId(notification.recipient_id);
    setError("");
    setItems((prev) => prev.map((n) => (n.recipient_id === notification.recipient_id ? { ...n, is_read: true } : n)));
    try {
      await markNotificationRead(notification.recipient_id);
    } catch (err) {
      if (await handleAuthError(err)) return;
      if (mountedRef.current) {
        setItems((prev) => prev.map((n) => (n.recipient_id === notification.recipient_id ? { ...n, is_read: false } : n)));
        setError(err?.message || "Could not mark notification as read.");
      }
    } finally {
      if (mountedRef.current) setMarkingId(null);
    }
  };

  const onMarkAll = async () => {
    if (markingAll) return;
    const hasUnread = items.some((n) => !n.is_read);
    if (!hasUnread) return;
    setMarkingAll(true);
    setError("");
    const snapshot = items;
    setItems((prev) => prev.map((n) => ({ ...n, is_read: true })));
    try {
      await markAllNotificationsRead();
    } catch (err) {
      if (await handleAuthError(err)) return;
      if (mountedRef.current) {
        setItems(snapshot);
        setError(err?.message || "Could not mark all notifications as read.");
      }
    } finally {
      if (mountedRef.current) setMarkingAll(false);
    }
  };

  const onOpen = async (notification) => {
    if (!notification.is_read) await onMarkRead(notification);
    const dest = isSafeInternalPath(notification?.link_url) ? notification.link_url : null;
    if (dest) navigate(dest);
  };

  const unreadInView = items.filter((n) => !n.is_read).length;

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-100 dark:from-gray-900 dark:to-gray-800 text-black dark:text-white transition-colors duration-300 flex flex-col">
      <Navigate />
      <main className="flex-1 container mx-auto px-4 sm:px-6 py-8 md:py-10 max-w-4xl w-full">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-400/15 text-green-700 dark:text-green-300 text-xs font-semibold border border-green-400/30 mb-3">
              <Bell size={14} />
              Notifications
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">Your notifications</h1>
            <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
              Announcements and resource updates for your account.
            </p>
          </div>
          <button
            type="button"
            onClick={onMarkAll}
            disabled={markingAll || unreadInView === 0}
            className="inline-flex items-center justify-center gap-2 self-start px-4 py-2.5 rounded-full text-sm font-semibold border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:border-green-400 hover:text-green-600 dark:hover:text-green-400 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {markingAll ? <Loader2 size={16} className="animate-spin" /> : <CheckCheck size={16} />}
            Mark all as read
          </button>
        </div>

        {error && (
          <div className="mb-5 rounded-2xl border border-red-200 dark:border-red-800/60 bg-red-50 dark:bg-red-900/20 px-4 py-3 text-sm text-red-700 dark:text-red-300 flex items-start justify-between gap-3">
            <span>{error}</span>
            <button type="button" onClick={() => load(1, false)} className="inline-flex items-center gap-1 font-semibold text-red-700 dark:text-red-200 hover:underline shrink-0">
              <RefreshCw size={14} /> Retry
            </button>
          </div>
        )}

        {loading && (
          <div className="rounded-2xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shadow-md py-16 flex flex-col items-center gap-3">
            <Loader2 size={30} className="animate-spin text-green-500" />
            <p className="text-sm text-gray-600 dark:text-gray-300">Loading notifications...</p>
          </div>
        )}

        {!loading && items.length === 0 && !error && (
          <div className="rounded-2xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shadow-md py-16 px-6 text-center">
            <div className="mx-auto mb-4 h-14 w-14 rounded-full bg-green-400/15 text-green-600 dark:text-green-400 flex items-center justify-center">
              <Bell size={26} />
            </div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">No notifications yet</h2>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-2 max-w-md mx-auto">
              When there are announcements or new resources for you, they will show up here.
            </p>
          </div>
        )}

        {!loading && items.length > 0 && (
          <div className="rounded-2xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shadow-md overflow-hidden">
            <ul className="divide-y divide-gray-100 dark:divide-gray-700">
              {items.map((n) => (
                <li key={n.recipient_id}>
                  <button
                    type="button"
                    onClick={() => onOpen(n)}
                    className={`w-full text-left px-5 py-4 hover:bg-gray-50 dark:hover:bg-gray-700/40 transition-colors ${
                      n.is_read ? "" : "bg-green-50/50 dark:bg-green-900/10"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className={`mt-1.5 h-2.5 w-2.5 rounded-full shrink-0 ${n.is_read ? "bg-gray-200 dark:bg-gray-600" : "bg-green-500"}`}
                        aria-label={n.is_read ? "Read" : "Unread"}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
                          <p className={`text-sm md:text-base ${n.is_read ? "font-medium text-gray-800 dark:text-gray-100" : "font-semibold text-gray-900 dark:text-white"}`}>
                            {n.title || "Notification"}
                          </p>
                          <div className="flex items-center gap-3 shrink-0">
                            <span className="text-xs text-gray-500 dark:text-gray-400">{formatNotificationTime(n.created_at)}</span>
                            {!n.is_read && (
                              <span
                                onClick={(e) => { e.stopPropagation(); onMarkRead(n); }}
                                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); onMarkRead(n); } }}
                                role="button"
                                tabIndex={0}
                                className="text-xs font-semibold text-green-600 dark:text-green-400 hover:underline"
                              >
                                {markingId === n.recipient_id ? "Marking..." : "Mark read"}
                              </span>
                            )}
                          </div>
                        </div>
                        {n.message && <p className="text-sm text-gray-600 dark:text-gray-300 mt-1.5 leading-relaxed">{n.message}</p>}
                        {isSafeInternalPath(n.link_url) && (
                          <p className="text-xs text-green-600 dark:text-green-400 mt-2 font-medium">Open related page</p>
                        )}
                      </div>
                    </div>
                  </button>
                </li>
              ))}
            </ul>

            {hasMore && (
              <div className="px-5 py-4 border-t border-gray-100 dark:border-gray-700 bg-gray-50/60 dark:bg-gray-800/60 text-center">
                <button
                  type="button"
                  onClick={() => load(page + 1, true)}
                  disabled={loadingMore}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold bg-green-400 hover:bg-green-500 text-white disabled:opacity-60 transition-colors"
                >
                  {loadingMore ? <Loader2 size={16} className="animate-spin" /> : null}
                  {loadingMore ? "Loading..." : "Load more"}
                </button>
              </div>
            )}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}

export default Notifications;
