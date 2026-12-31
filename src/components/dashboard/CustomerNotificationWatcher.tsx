"use client";

import { useEffect } from "react";
import toast from "react-hot-toast";
import {
  fetchNotifications,
  type UserNotification,
} from "@/lib/notifications";

export const NOTIFICATIONS_UPDATED_EVENT = "caterpro:notifications-updated";
const SEEN_STORAGE_KEY = "caterpro:seen-notifications";

function readSeenIds(): Set<string> {
  if (typeof window === "undefined") return new Set();

  try {
    const raw = window.sessionStorage.getItem(SEEN_STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];

    return new Set(
      Array.isArray(parsed) ? parsed.map((item) => String(item)) : []
    );
  } catch {
    return new Set();
  }
}

function writeSeenIds(ids: Set<string>) {
  if (typeof window === "undefined") return;

  try {
    // Keep storage bounded while retaining the most recent identifiers.
    const values = Array.from(ids).slice(-200);
    window.sessionStorage.setItem(SEEN_STORAGE_KEY, JSON.stringify(values));
  } catch {
    // Storage may be unavailable in private browsing; ignore.
  }
}

export function showNotificationToast(notification: UserNotification) {
  const options = {
    id: `notification-${notification._id}`,
    duration: 6000,
  };

  if (
    notification.type === "booking_confirmed" ||
    notification.type === "booking_completed" ||
    notification.type === "payment_success"
  ) {
    toast.success(notification.message || notification.title, options);
    return;
  }

  if (
    notification.type === "booking_rejected" ||
    notification.type === "booking_cancelled"
  ) {
    toast.error(notification.message || notification.title, options);
    return;
  }

  toast(notification.message || notification.title, options);
}

/**
 * Polls the customer's notifications while they are inside the dashboard and
 * surfaces new real backend notifications (booking status changes, payment
 * success, etc.) as toasts. Non-realtime by design: polls every 30 seconds.
 */
export default function CustomerNotificationWatcher() {
  useEffect(() => {
    let active = true;
    let initialized = false;
    const seen = readSeenIds();

    const poll = async () => {
      try {
        const { notifications, unreadCount } = await fetchNotifications(30);

        if (!active) return;

        const unseen = notifications.filter(
          (notification) => !seen.has(String(notification._id))
        );

        // On first load, surface up to three existing unread notifications so
        // events that happened while the user was away are not missed.
        const toShow = initialized
          ? unseen
          : unseen.filter((notification) => !notification.isRead).slice(0, 3);

        toShow
          .slice()
          .reverse()
          .forEach((notification) => {
            showNotificationToast(notification);
          });

        notifications.forEach((notification) => {
          seen.add(String(notification._id));
        });

        writeSeenIds(seen);
        initialized = true;

        window.dispatchEvent(
          new CustomEvent(NOTIFICATIONS_UPDATED_EVENT, {
            detail: { unreadCount },
          })
        );
      } catch {
        // Notification polling should never break the dashboard UI.
      }
    };

    poll();
    const interval = window.setInterval(poll, 30000);

    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, []);

  return null;
}
