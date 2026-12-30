import type {
  ApiResponse,
  Category,
  ManagerBooking,
  ManagerPackage,
  ManagerPayment,
  PackagePayload,
} from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const isJsonBody = options.body !== undefined && options.body !== null;

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    credentials: "include",
    headers: {
      ...(isJsonBody ? { "Content-Type": "application/json" } : {}),
      ...(options.headers || {}),
    },
  });

  let result: ApiResponse<T> | null = null;

  try {
    result = (await response.json()) as ApiResponse<T>;
  } catch {
    result = null;
  }

  if (!response.ok || !result?.success) {
    throw new Error(
      result?.message || `Request failed with status ${response.status}.`
    );
  }

  return result;
}

export function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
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

export async function getCategories(): Promise<Category[]> {
  const result = await apiRequest<Category[]>("/api/category");

  return Array.isArray(result.data) ? result.data : [];
}
