import { authClient } from "@/lib/auth-client";
import type {
  AdminBooking,
  AdminBookingStatusAnalytics,
  AdminCategory,
  AdminManagerBookingAnalytics,
  AdminMonthlyRevenue,
  AdminPackage,
  AdminPayment,
  AdminPopularPackageAnalytics,
  AdminStatistics,
  AdminUser,
  ApiResponse,
  CategoryPayload,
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

function asArray<T>(value: T[] | undefined): T[] {
  return Array.isArray(value) ? value : [];
}

export async function getAllUsers(): Promise<AdminUser[]> {
  const result = await apiRequest<AdminUser[]>("/api/admin/users");
  return asArray(result.data);
}

export async function getCustomerDetails(
  customerId: string
): Promise<AdminUser | null> {
  const result = await apiRequest<AdminUser>(
    `/api/admin/customers/${encodeURIComponent(customerId)}`
  );

  return result.data || null;
}

export async function updateUserRole(
  userId: string,
  role: "Admin" | "CateringManager" | "Customer"
): Promise<void> {
  await apiRequest(`/api/admin/users/${encodeURIComponent(userId)}/role`, {
    method: "PATCH",
    body: JSON.stringify({ role }),
  });
}

export async function getAdminManagers(): Promise<AdminUser[]> {
  const result = await apiRequest<AdminUser[]>("/api/admin/managers");
  return asArray(result.data);
}

export async function updateManagerStatus(
  managerId: string,
  isActive: boolean
): Promise<void> {
  await apiRequest(
    `/api/admin/managers/${encodeURIComponent(managerId)}/status`,
    {
      method: "PATCH",
      body: JSON.stringify({ isActive }),
    }
  );
}

export async function getManagerPackagesForAdmin(
  managerId: string
): Promise<AdminPackage[]> {
  const result = await apiRequest<AdminPackage[]>(
    `/api/admin/managers/${encodeURIComponent(managerId)}/packages`
  );
  return asArray(result.data);
}

export async function getManagerBookingsForAdmin(
  managerId: string
): Promise<AdminBooking[]> {
  const result = await apiRequest<AdminBooking[]>(
    `/api/admin/managers/${encodeURIComponent(managerId)}/bookings`
  );
  return asArray(result.data);
}

export async function getPublicPackages(): Promise<AdminPackage[]> {
  const result = await apiRequest<AdminPackage[]>("/api/packages", {
    requiresAuth: false,
  });
  return asArray(result.data);
}

export async function getAdminBookings(): Promise<AdminBooking[]> {
  const result = await apiRequest<AdminBooking[]>("/api/bookings");
  return asArray(result.data);
}

export async function getAdminPayments(): Promise<AdminPayment[]> {
  const result = await apiRequest<AdminPayment[]>("/api/payments/all-payments");
  return asArray(result.data);
}

const EMPTY_ADMIN_STATISTICS: AdminStatistics = {
  totalUsers: 0,
  totalCustomers: 0,
  totalManagers: 0,
  totalPackages: 0,
  totalBookings: 0,
  totalRevenue: 0,
  totalCompletedEvents: 0,
};

export async function getAdminStatistics(): Promise<AdminStatistics> {
  const result = await apiRequest<AdminStatistics>("/api/admin/statistics");
  const data = result.data;

  if (!data) return EMPTY_ADMIN_STATISTICS;

  return {
    totalUsers: Number(data.totalUsers ?? 0),
    totalCustomers: Number(data.totalCustomers ?? 0),
    totalManagers: Number(data.totalManagers ?? 0),
    totalPackages: Number(data.totalPackages ?? 0),
    totalBookings: Number(data.totalBookings ?? 0),
    totalRevenue: Number(data.totalRevenue ?? 0),
    totalCompletedEvents: Number(data.totalCompletedEvents ?? 0),
  };
}

export async function getAdminMonthlyRevenue(): Promise<AdminMonthlyRevenue[]> {
  const result = await apiRequest<AdminMonthlyRevenue[]>(
    "/api/admin/analytics/monthly-revenue"
  );
  return asArray(result.data);
}

export async function getAdminBookingStatus(): Promise<
  AdminBookingStatusAnalytics[]
> {
  const result = await apiRequest<AdminBookingStatusAnalytics[]>(
    "/api/admin/analytics/booking-status"
  );
  return asArray(result.data);
}

export async function getAdminPopularPackages(): Promise<
  AdminPopularPackageAnalytics[]
> {
  const result = await apiRequest<AdminPopularPackageAnalytics[]>(
    "/api/admin/analytics/popular-packages"
  );
  return asArray(result.data);
}

export async function getAdminManagerBookings(): Promise<
  AdminManagerBookingAnalytics[]
> {
  const result = await apiRequest<AdminManagerBookingAnalytics[]>(
    "/api/admin/analytics/manager-bookings"
  );
  return asArray(result.data);
}

export async function getAdminAwaitingPayments(): Promise<AdminBooking[]> {
  const result = await apiRequest<AdminBooking[]>(
    "/api/admin/analytics/awaiting-payments"
  );
  return asArray(result.data);
}

export async function getAdminCategories(): Promise<AdminCategory[]> {
  const result = await apiRequest<AdminCategory[]>("/api/category", {
    requiresAuth: false,
  });
  return asArray(result.data);
}

export async function createAdminCategory(
  payload: CategoryPayload
): Promise<void> {
  await apiRequest("/api/category", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateAdminCategory(
  categoryId: string,
  payload: CategoryPayload
): Promise<void> {
  await apiRequest(`/api/category/${encodeURIComponent(categoryId)}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export async function deleteAdminCategory(categoryId: string): Promise<void> {
  await apiRequest(`/api/category/${encodeURIComponent(categoryId)}`, {
    method: "DELETE",
  });
}

/**
 * Combines the public package list with every registered manager's package
 * list. The public endpoint only exposes available packages, while the admin
 * manager-packages endpoint exposes all packages for a registered manager.
 */
export async function getAllPlatformPackages(
  knownManagers?: AdminUser[]
): Promise<AdminPackage[]> {
  const [managersResult, publicResult] = await Promise.allSettled([
    knownManagers ? Promise.resolve(knownManagers) : getAdminManagers(),
    getPublicPackages(),
  ]);

  if (
    managersResult.status === "rejected" &&
    publicResult.status === "rejected"
  ) {
    throw publicResult.reason ?? managersResult.reason;
  }

  const managerList =
    managersResult.status === "fulfilled" ? managersResult.value : [];

  const packageMap = new Map<string, AdminPackage>();

  if (publicResult.status === "fulfilled") {
    publicResult.value.forEach((pkg) => {
      packageMap.set(String(pkg._id), pkg);
    });
  }

  const managerPackageResults = await Promise.allSettled(
    managerList.map((manager) => getManagerPackagesForAdmin(String(manager._id)))
  );

  managerPackageResults.forEach((result) => {
    if (result.status === "fulfilled") {
      result.value.forEach((pkg) => {
        packageMap.set(String(pkg._id), pkg);
      });
    }
  });

  if (
    managerList.length > 0 &&
    managerPackageResults.length > 0 &&
    managerPackageResults.every((result) => result.status === "rejected") &&
    publicResult.status === "rejected"
  ) {
    throw managerPackageResults[0].reason;
  }

  return Array.from(packageMap.values());
}
