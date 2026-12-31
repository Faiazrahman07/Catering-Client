"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  Bell,
  Check,
  CheckCheck,
  Loader2,
  RefreshCw,
} from "lucide-react";
import {
  fetchNotifications,
  getNotificationErrorMessage,
  markAllNotificationsRead,
  markNotificationRead,
  type UserNotification,
} from "@/lib/notifications";
import { NOTIFICATIONS_UPDATED_EVENT } from "./CustomerNotificationWatcher";

function formatNotificationTime(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleString("en-BD", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function CustomerNotificationsPanel() {
  const [notifications, setNotifications] = useState<UserNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [markingAll, setMarkingAll] = useState(false);

  const loadNotifications = useCallback(
    async (options?: { silent?: boolean }) => {
      try {
        const result = await fetchNotifications(30);
        setNotifications(result.notifications);
        setUnreadCount(result.unreadCount);
        setError("");
      } catch (err) {
        if (!options?.silent) {
          setError(
            getNotificationErrorMessage(
              err,
              "Unable to load notifications. Please try again."
            )
          );
        }
      } finally {
        if (!options?.silent) {
          setLoading(false);
        }
      }
    },
    []
  );

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void loadNotifications();
    }, 0);

    const handleUpdate = () => {
      void loadNotifications({ silent: true });
    };

    window.addEventListener(NOTIFICATIONS_UPDATED_EVENT, handleUpdate);

    return () => {
      window.clearTimeout(timeoutId);
      window.removeEventListener(NOTIFICATIONS_UPDATED_EVENT, handleUpdate);
    };
  }, [loadNotifications]);

  const handleRetryNotifications = () => {
    setLoading(true);
    setError("");
    loadNotifications();
  };

  const handleMarkRead = async (notification: UserNotification) => {
    if (notification.isRead) return;

    try {
      setBusyId(String(notification._id));
      await markNotificationRead(String(notification._id));
      setNotifications((previous) =>
        previous.map((item) =>
          String(item._id) === String(notification._id)
            ? { ...item, isRead: true }
            : item
        )
      );
      setUnreadCount((previous) => Math.max(previous - 1, 0));
    } catch (err) {
      toast.error(
        getNotificationErrorMessage(
          err,
          "Unable to update notification. Please try again."
        )
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleMarkAllRead = async () => {
    if (unreadCount === 0) return;

    try {
      setMarkingAll(true);
      await markAllNotificationsRead();
      setNotifications((previous) =>
        previous.map((item) => ({ ...item, isRead: true }))
      );
      setUnreadCount(0);
      toast.success("All notifications marked as read.");
    } catch (err) {
      toast.error(
        getNotificationErrorMessage(
          err,
          "Unable to update notifications. Please try again."
        )
      );
    } finally {
      setMarkingAll(false);
    }
  };

  return (
    <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div className="flex items-center gap-3">
          <div className="relative rounded-lg bg-teal-500/10 p-3 text-teal-400">
            <Bell size={21} />
            {unreadCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-teal-500 px-1 text-[10px] font-bold text-zinc-950">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </div>

          <div>
            <h2 className="text-lg font-semibold text-white">
              Notifications
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Booking status updates and payment confirmations.
            </p>
          </div>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={handleMarkAllRead}
            disabled={markingAll}
            className="inline-flex items-center justify-center gap-2 self-start rounded-lg border border-zinc-700 px-3 py-2 text-xs font-semibold text-slate-300 transition hover:border-teal-500/50 hover:text-teal-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {markingAll ? (
              <Loader2 size={15} className="animate-spin" />
            ) : (
              <CheckCheck size={15} />
            )}
            Mark all as read
          </button>
        )}
      </div>

      {loading ? (
        <div className="mt-6 flex min-h-24 items-center justify-center">
          <Loader2 size={28} className="animate-spin text-teal-500" />
        </div>
      ) : error ? (
        <div className="mt-6 rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-center">
          <p className="text-sm text-red-400">{error}</p>
          <button
            type="button"
            onClick={handleRetryNotifications}
            className="mt-3 inline-flex items-center gap-2 rounded-lg border border-red-500/30 px-3 py-2 text-xs font-semibold text-red-400 transition hover:bg-red-500/10"
          >
            <RefreshCw size={14} />
            Try Again
          </button>
        </div>
      ) : notifications.length === 0 ? (
        <div className="mt-6 rounded-lg border border-dashed border-zinc-700 p-8 text-center">
          <Bell size={30} className="mx-auto text-slate-600" />
          <p className="mt-3 text-sm text-slate-400">
            You have no notifications yet.
          </p>
        </div>
      ) : (
        <ul className="mt-5 max-h-80 space-y-3 overflow-y-auto pr-1">
          {notifications.map((notification) => {
            const id = String(notification._id);
            const isBusy = busyId === id;

            return (
              <li
                key={id}
                className={`rounded-lg border p-4 transition ${
                  notification.isRead
                    ? "border-zinc-800 bg-zinc-950/60"
                    : "border-teal-500/30 bg-teal-500/5"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-white">
                        {notification.title}
                      </p>
                      {!notification.isRead && (
                        <span className="rounded-full bg-teal-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-teal-400">
                          New
                        </span>
                      )}
                    </div>

                    <p className="mt-1 break-words text-sm leading-6 text-slate-400">
                      {notification.message}
                    </p>

                    <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                      <span>{formatNotificationTime(notification.createdAt)}</span>

                      {notification.bookingId && (
                        <Link
                          href={`/dashboard/customer/bookings/${notification.bookingId}`}
                          className="font-medium text-teal-400 hover:text-teal-300"
                        >
                          View booking
                        </Link>
                      )}
                    </div>
                  </div>

                  {!notification.isRead && (
                    <button
                      type="button"
                      onClick={() => handleMarkRead(notification)}
                      disabled={isBusy}
                      aria-label="Mark notification as read"
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-zinc-700 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-teal-500/50 hover:text-teal-400 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isBusy ? (
                        <Loader2 size={14} className="animate-spin" />
                      ) : (
                        <Check size={14} />
                      )}
                      Mark read
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
