import { authClient } from "@/lib/auth-client";

import type {
  ApiResponse,
  Category,
  ManagerAnalyticsOverview,
  ManagerBooking,
  ManagerBookingStatusAnalytics,
  ManagerMonthlyRevenueAnalytics,
  ManagerPackage,
  ManagerPayment,
  ManagerPopularPackageAnalytics,
  PackagePayload,
} from "./types";

import {
  getFriendlyErrorMessage,
  parseJsonSafely,
  sanitizeApiMessage,
} from "@/lib/api-error";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

interface ApiRequestOptions extends RequestInit {
  requiresAuth?: boolean;
}

async function apiRequest<T>(
  path: string,
  { requiresAuth = true, ...options }: ApiRequestOptions = {}
): Promise<ApiResponse<T>> {
  const isJsonBody = options.body !== undefined && options.body !== null;

  let response: Response;

  try {
    let authHeader: Record<string, string> = {};

    if (requiresAuth) {
      const { data, error } = await authClient.token();

      if (error || !data?.token) {
        throw new Error(
          "Unable to generate authentication token. Please login again."
        );
      }

      // Send JWT with API request
      authHeader = { Authorization: `Bearer ${data.token}` };
    }

    response = await fetch(`${API_URL}${path}`, {
      ...options,
      credentials: "include",
      headers: {
        ...(isJsonBody ? { "Content-Type": "application/json" } : {}),
        ...authHeader,
        ...(options.headers || {}),
      },
    });
  } catch (error) {
    throw new Error(
      getFriendlyErrorMessage(
        error,
        "Unable to reach the server. Please check your connection and try again."
      )
    );
  }

  const result = await parseJsonSafely<ApiResponse<T>>(response);

  if (!response.ok || !result?.success) {
    throw new Error(sanitizeApiMessage(result?.message, response.status));
  }

  return result;
}

export function getErrorMessage(error: unknown, fallback: string): string {
  return getFriendlyErrorMessage(error, fallback);
}

export async function getManagerPackages(): Promise<ManagerPackage[]> {
  const result = await apiRequest<ManagerPackage[]>(
    "/api/packages/manager-packages"
  );

  return Array.isArray(result.data) ? result.data : [];
}

export async function createManagerPackage(
  payload: PackagePayload
): Promise<void> {
  await apiRequest("/api/packages", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateManagerPackage(
  id: string,
  payload: PackagePayload
): Promise<void> {
  await apiRequest(`/api/packages/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export async function deleteManagerPackage(id: string): Promise<void> {
  await apiRequest(`/api/packages/${id}`, {
    method: "DELETE",
  });
}

export async function getManagerBookings(): Promise<ManagerBooking[]> {
  const result = await apiRequest<ManagerBooking[]>(
    "/api/bookings/manager-bookings"
  );

  return Array.isArray(result.data) ? result.data : [];
}

export async function updateManagerBookingStatus(
  bookingId: string,
  status: string
): Promise<void> {
  await apiRequest(`/api/bookings/${bookingId}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

export async function getManagerPayments(): Promise<ManagerPayment[]> {
  const result = await apiRequest<ManagerPayment[]>(
    "/api/payments/manager-payments"
  );

  return Array.isArray(result.data) ? result.data : [];
}

export async function getManagerAnalyticsOverview(): Promise<ManagerAnalyticsOverview> {
  const result = await apiRequest<ManagerAnalyticsOverview>(
    "/api/bookings/manager-analytics"
  );
  const data = result.data;

  return {
    managerId: data?.managerId ?? "",
    totalBookings: Number(data?.totalBookings ?? 0),
    totalRevenue: Number(data?.totalRevenue ?? 0),
    completedBookings: Number(data?.completedBookings ?? 0),
    pendingBookings: Number(data?.pendingBookings ?? 0),
    awaitingPaymentsCount: Number(data?.awaitingPaymentsCount ?? 0),
    bookingStatusDistribution: Array.isArray(data?.bookingStatusDistribution)
      ? data.bookingStatusDistribution
      : [],
    monthlyRevenue: Array.isArray(data?.monthlyRevenue)
      ? data.monthlyRevenue
      : [],
    popularPackages: Array.isArray(data?.popularPackages)
      ? data.popularPackages
      : [],
  };
}

export async function getManagerMonthlyRevenue(): Promise<
  ManagerMonthlyRevenueAnalytics[]
> {
  const result = await apiRequest<ManagerMonthlyRevenueAnalytics[]>(
    "/api/bookings/manager-analytics/monthly-revenue"
  );

  return Array.isArray(result.data) ? result.data : [];
}

export async function getManagerBookingStatusDistribution(): Promise<
  ManagerBookingStatusAnalytics[]
> {
  const result = await apiRequest<ManagerBookingStatusAnalytics[]>(
    "/api/bookings/manager-analytics/booking-status"
  );

  return Array.isArray(result.data) ? result.data : [];
}

export async function getManagerPopularPackages(): Promise<
  ManagerPopularPackageAnalytics[]
> {
  const result = await apiRequest<ManagerPopularPackageAnalytics[]>(
    "/api/bookings/manager-analytics/popular-packages"
  );

  return Array.isArray(result.data) ? result.data : [];
}

export async function getManagerAwaitingPayments(): Promise<ManagerBooking[]> {
  const result = await apiRequest<ManagerBooking[]>(
    "/api/bookings/manager-analytics/awaiting-payments"
  );

  return Array.isArray(result.data) ? result.data : [];
}

export async function getCategories(): Promise<Category[]> {
  const result = await apiRequest<Category[]>("/api/category", {
    requiresAuth: false,
  });

  return Array.isArray(result.data) ? result.data : [];
}