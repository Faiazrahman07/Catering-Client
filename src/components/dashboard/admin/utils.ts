import type { AdminBooking, AdminPackage, AdminPayment } from "./types";
import { getFriendlyErrorMessage } from "@/lib/api-error";

export {
  buildMonthlyRevenueSeries,
  formatCurrency,
  formatDate,
  shortId,
} from "@/components/dashboard/manager/utils";

export function getErrorMessage(error: unknown, fallback: string): string {
  return getFriendlyErrorMessage(error, fallback);
}

export function formatDateTime(value?: string | Date): string {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not available";

  return date.toLocaleString("en-BD", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function toDateKey(value?: string): string {
  if (!value) return "";

  const text = String(value);
  const match = text.match(/^(\d{4}-\d{2}-\d{2})/);

  if (match) return match[1];

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
    2,
    "0"
  )}-${String(date.getDate()).padStart(2, "0")}`;
}

export function formatRoleLabel(role?: string): string {
  if (!role) return "Unknown";

  if (role === "CateringManager") return "Catering Manager";

  return role;
}

export function getDisplayName(
  user: { name?: string; email?: string } | undefined,
  fallbackId?: string
): string {
  if (user?.name?.trim()) return user.name.trim();
  if (user?.email?.trim()) return user.email.trim();

  return fallbackId ? `User #${String(fallbackId).slice(-8)}` : "Unknown user";
}

export function getPaymentMethod(payment: AdminPayment): string {
  if (payment.paymentMethod?.trim()) {
    return payment.paymentMethod.trim();
  }

  if (payment.stripePaymentIntentId) {
    return "Stripe (card)";
  }

  if (payment.stripeSessionId) {
    return "Stripe Checkout";
  }

  return "Not recorded";
}

export function getBookingFlags(
  booking: AdminBooking,
  pkg?: AdminPackage
): string[] {
  const flags: string[] = [];

  if (!booking.managerId) {
    flags.push("No catering manager is assigned to this booking.");
  }

  const eventDateKey = toDateKey(booking.eventDate);
  const now = new Date();
  const todayKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
    2,
    "0"
  )}-${String(now.getDate()).padStart(2, "0")}`;

  if (
    eventDateKey &&
    eventDateKey < todayKey &&
    !["Completed", "Rejected", "Cancelled"].includes(booking.bookingStatus)
  ) {
    flags.push(
      `Event date passed on ${booking.eventDate} while the booking is still ${booking.bookingStatus}.`
    );
  }

  if (pkg) {
    const guests = Number(booking.guestCount);
    const min = Number(pkg.minGuests);
    const max = Number(pkg.maxGuests);

    if (
      Number.isFinite(guests) &&
      Number.isFinite(min) &&
      Number.isFinite(max) &&
      (guests < min || guests > max)
    ) {
      flags.push(
        `Guest count (${guests}) is outside the package range (${min}-${max}).`
      );
    }
  }

  const price = Number(booking.pricePerPerson);
  const guests = Number(booking.guestCount);
  const total = Number(booking.totalAmount);

  if (
    Number.isFinite(price) &&
    Number.isFinite(guests) &&
    Number.isFinite(total) &&
    price > 0 &&
    Math.abs(price * guests - total) > 0.01
  ) {
    flags.push(
      "Booking total does not match price per person multiplied by guest count."
    );
  }

  if (
    booking.bookingStatus === "Completed" &&
    booking.paymentStatus !== "Paid"
  ) {
    flags.push(
      `Event is completed but payment is still ${booking.paymentStatus || "unpaid"}.`
    );
  }

  return flags;
}
