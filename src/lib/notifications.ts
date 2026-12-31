import {
  parseJsonSafely,
  sanitizeApiMessage,
  getFriendlyErrorMessage,
} from "./api-error";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export interface UserNotification {
  _id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  bookingId?: string | null;
  metadata?: Record<string, unknown>;
  isRead: boolean;
  readAt?: string;
  createdAt: string;
}

interface ApiResult<T> {
  success?: boolean;
  data?: T;
  unreadCount?: number;
  message?: string;
}

export interface NotificationsResult {
  notifications: UserNotification[];
  unreadCount: number;
}

export async function fetchNotifications(
  limit = 30
): Promise<NotificationsResult> {
  const response = await fetch(
    `${API_URL}/api/notifications?limit=${encodeURIComponent(String(limit))}`,
    {
      credentials: "include",
      cache: "no-store",
    }
  );

  const result = await parseJsonSafely<ApiResult<UserNotification[]>>(response);

  if (!response.ok || !result?.success) {
    throw new Error(
      sanitizeApiMessage(
        result?.message,
        response.status
      )
    );
  }

  const notifications = Array.isArray(result.data) ? result.data : [];

  return {
    notifications,
    unreadCount:
      typeof result.unreadCount === "number"
        ? result.unreadCount
        : notifications.filter((item) => !item.isRead).length,
  };
}

export async function markNotificationRead(
  notificationId: string
): Promise<void> {
  const response = await fetch(
    `${API_URL}/api/notifications/${encodeURIComponent(notificationId)}/read`,
    {
      method: "PATCH",
      credentials: "include",
    }
  );

  const result = await parseJsonSafely<ApiResult<unknown>>(response);

  if (!response.ok || !result?.success) {
    throw new Error(
      sanitizeApiMessage(result?.message, response.status)
    );
  }
}

export async function markAllNotificationsRead(): Promise<void> {
  const response = await fetch(`${API_URL}/api/notifications/read-all`, {
    method: "PATCH",
    credentials: "include",
  });

  const result = await parseJsonSafely<ApiResult<unknown>>(response);

  if (!response.ok || !result?.success) {
    throw new Error(
      sanitizeApiMessage(result?.message, response.status)
    );
  }
}

export function getNotificationErrorMessage(
  error: unknown,
  fallback = "Unable to load notifications. Please try again."
): string {
  return getFriendlyErrorMessage(error, fallback);
}
