import type {
  ManagerPackage,
  NoticeMessage,
  PackagePayload,
} from "./types";

export const MANAGER_FLASH_KEY = "caterpro_manager_flash";

export const BOOKING_TRANSITIONS: Record<string, string[]> = {
  Pending: ["Confirmed", "Rejected"],
  Confirmed: ["Preparation"],
  Preparation: ["In Progress"],
  "In Progress": ["Completed"],
};

export const BOOKING_STATUS_FLOW = [
  "Pending",
  "Confirmed",
  "Preparation",
  "In Progress",
  "Completed",
];

export const BOOKING_STATUS_FILTERS = [
  "All",
  "Pending",
  "Confirmed",
  "Preparation",
  "In Progress",
  "Completed",
  "Rejected",
  "Cancelled",
];

export const BOOKING_STATUS_ACTION_LABELS: Record<string, string> = {
  Confirmed: "Accept Booking",
  Rejected: "Reject Booking",
  Preparation: "Start Preparation",
  "In Progress": "Mark In Progress",
  Completed: "Mark Completed",
};

export function getNextBookingStatuses(status: string): string[] {
  return BOOKING_TRANSITIONS[status] ?? [];
}

export function formatCurrency(value: number | string | undefined): string {
  const amount = Number(value || 0);

  return `৳${amount.toLocaleString("en-BD")}`;
}

export function formatDate(value?: string | Date): string {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return date.toLocaleDateString("en-BD");
}

export function shortId(value?: string, length = 8): string {
  if (!value) return "N/A";

  const text = String(value);

  return text.length > length ? text.slice(-length) : text;
}

export function buildMonthlyRevenueSeries(
  rows: Array<{ _id: string; totalRevenue: number }>
): { key: string; label: string; revenue: number }[] {
  const revenueByMonth = new Map<string, number>();

  rows.forEach((row) => {
    if (!row?._id) return;
    revenueByMonth.set(String(row._id), Number(row.totalRevenue || 0));
  });

  const now = new Date();
  const series: { key: string; label: string; revenue: number }[] = [];

  for (let index = 5; index >= 0; index -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth() - index, 1);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
      2,
      "0"
    )}`;

    series.push({
      key,
      label: date.toLocaleDateString("en-US", { month: "short" }),
      revenue: revenueByMonth.get(key) ?? 0,
    });
  }

  return series;
}

export function packageToPayload(pkg: ManagerPackage): PackagePayload {
  return {
    name: pkg.name,
    description: pkg.description,
    image: pkg.image || "",
    categoryId: String(pkg.categoryId),
    pricePerPerson: Number(pkg.pricePerPerson),
    minGuests: Number(pkg.minGuests),
    maxGuests: Number(pkg.maxGuests),
    menuItems: Array.isArray(pkg.menuItems) ? pkg.menuItems : [],
    isAvailable: Boolean(pkg.isAvailable),
  };
}

export function setFlashNotice(notice: NoticeMessage): void {
  try {
    sessionStorage.setItem(MANAGER_FLASH_KEY, JSON.stringify(notice));
  } catch {
    // Storage may be unavailable in restricted browser contexts.
  }
}

export function consumeFlashNotice(): NoticeMessage | null {
  try {
    const raw = sessionStorage.getItem(MANAGER_FLASH_KEY);

    if (!raw) return null;

    sessionStorage.removeItem(MANAGER_FLASH_KEY);

    const parsed = JSON.parse(raw) as Partial<NoticeMessage>;

    if (
      parsed &&
      (parsed.type === "success" || parsed.type === "error") &&
      typeof parsed.message === "string"
    ) {
      return { type: parsed.type, message: parsed.message };
    }

    return null;
  } catch {
    return null;
  }
}
