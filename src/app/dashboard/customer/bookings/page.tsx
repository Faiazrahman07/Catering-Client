"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { NOTIFICATIONS_UPDATED_EVENT } from "@/components/dashboard/CustomerNotificationWatcher";
import { authClient } from "@/lib/auth-client";
import {
  getFriendlyErrorMessage,
  parseJsonSafely,
  sanitizeApiMessage,
} from "@/lib/api-error";
import {
  CalendarDays,
  Users,
  CreditCard,
  Loader2,
  ArrowRight,
  Package,
  RefreshCw,
  XCircle,
} from "lucide-react";

interface Booking {
  _id: string;
  packageId: string;
  guestCount: number;
  totalAmount: number;
  pricePerPerson: number;
  bookingStatus: string;
  paymentStatus: string;
  createdAt: string;
}

export default function CustomerBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  const fetchBookings = useCallback(async (silent = false) => {
    try {
      const { data, error: tokenError } = await authClient.token();

      if (tokenError || !data?.token) {
        throw new Error(
          "Unable to generate authentication token. Please login again."
        );
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/bookings/my-bookings`,
        {
          credentials: "include",
          cache: "no-store",
          headers: {
            Authorization: `Bearer ${data.token}`,
          },
        }
      );

      const result = await parseJsonSafely<{
        success?: boolean;
        data?: Booking[];
        message?: string;
      }>(response);

      if (!response.ok || !result?.success) {
        throw new Error(sanitizeApiMessage(result?.message, response.status));
      }

      setBookings(Array.isArray(result.data) ? result.data : []);
      setError("");
    } catch (error) {
      console.error("Bookings error:", error);

      if (!silent) {
        setError(
          getFriendlyErrorMessage(
            error,
            "Unable to load your bookings. Please try again."
          )
        );
      }
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void fetchBookings();
    }, 0);

    const refreshBookings = () => {
      void fetchBookings(true);
    };

    window.addEventListener(NOTIFICATIONS_UPDATED_EVENT, refreshBookings);

    return () => {
      window.clearTimeout(timeoutId);
      window.removeEventListener(NOTIFICATIONS_UPDATED_EVENT, refreshBookings);
    };
  }, [fetchBookings]);

  const handleRetryFetchBookings = () => {
    setLoading(true);
    setError("");
    fetchBookings();
  };

  const handleCancelBooking = async (bookingId: string) => {
    if (cancellingId) return;

    const confirmed = window.confirm(
      "Are you sure you want to cancel this booking?"
    );

    if (!confirmed) return;

    try {
      setCancellingId(bookingId);
      setMessage("");

      const { data, error: tokenError } = await authClient.token();

      if (tokenError || !data?.token) {
        throw new Error(
          "Unable to generate authentication token. Please login again."
        );
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/bookings/${encodeURIComponent(bookingId)}/cancel`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            Authorization: `Bearer ${data.token}`,
          },
        }
      );

      const result = await parseJsonSafely<{
        success?: boolean;
        message?: string;
      }>(response);

      if (!response.ok || !result?.success) {
        throw new Error(sanitizeApiMessage(result?.message, response.status));
      }

      setMessage("Booking cancelled successfully.");
      toast.success("Booking cancelled successfully.");

      await fetchBookings(true);
    } catch (error) {
      console.error("Cancel booking error:", error);

      const message = getFriendlyErrorMessage(
        error,
        "Unable to cancel booking. Please try again."
      );

      setMessage(message);
      toast.error(message);
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <DashboardLayout role="Customer">
      <div className="space-y-8">
        {/* Page Heading */}
        <div>
          <h1 className="text-2xl font-bold text-white sm:text-3xl">
            My Bookings
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            View and manage all your catering bookings.
          </p>
        </div>

        {/* Success / Error Message */}
        {message && (
          <div className="rounded-xl border border-teal-500/20 bg-teal-500/10 p-4 text-sm text-teal-400">
            {message}
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="flex min-h-64 items-center justify-center">
            <Loader2
              size={38}
              className="animate-spin text-teal-500"
            />
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-6 text-center">
            <p className="text-red-400">{error}</p>
            <button
              type="button"
              onClick={handleRetryFetchBookings}
              className="mt-4 inline-flex items-center gap-2 rounded-lg border border-red-500/30 px-4 py-2 text-sm font-medium text-red-400 transition hover:bg-red-500/10"
            >
              <RefreshCw size={16} />
              Try Again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && bookings.length === 0 && (
          <div className="rounded-xl border border-dashed border-zinc-700 bg-zinc-900 px-6 py-16 text-center">
            <Package size={48} className="mx-auto text-slate-600" />

            <h2 className="mt-5 text-xl font-semibold text-white">
              No Bookings Found
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-400">
              You haven&apos;t booked any catering packages yet.
              Explore our packages and plan your next event.
            </p>

            <Link
              href="/packages"
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-teal-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-700"
            >
              Explore Packages
              <ArrowRight size={17} />
            </Link>
          </div>
        )}

      
        {!loading && !error && bookings.length > 0 && (
          <div className="grid gap-5 lg:grid-cols-2">
            {bookings.map((booking) => (
              <div
                key={booking._id}
                className="rounded-xl border border-zinc-800 bg-zinc-900 p-6 transition hover:border-teal-500/40"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-slate-500">
                      BOOKING ID
                    </p>

                    <h2 className="mt-1 font-semibold text-white">
                      #{booking._id.slice(-8)}
                    </h2>
                  </div>

                  <BookingStatus status={booking.bookingStatus} />
                </div>

                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <InfoItem
                    icon={<Users size={19} />}
                    label="Guest Count"
                    value={`${booking.guestCount} Guests`}
                  />

                  <InfoItem
                    icon={<CreditCard size={19} />}
                    label="Total Amount"
                    value={`৳${Number(booking.totalAmount).toLocaleString("en-BD")}`}
                  />

                  <InfoItem
                    icon={<CalendarDays size={19} />}
                    label="Booking Date"
                    value={new Date(booking.createdAt).toLocaleDateString("en-BD")}
                  />

                  <InfoItem
                    icon={<CreditCard size={19} />}
                    label="Payment Status"
                    value={booking.paymentStatus}
                  />
                </div>

                <div className="mt-6 space-y-3 border-t border-zinc-800 pt-5">
                  <Link
                    href={`/dashboard/customer/bookings/${booking._id}`}
                    className="flex items-center justify-center gap-2 rounded-lg border border-teal-500/40 px-4 py-3 text-sm font-semibold text-teal-400 transition hover:bg-teal-500/10"
                  >
                    View Booking Details
                    <ArrowRight size={17} />
                  </Link>

                  {/* Cancel Button - Only Pending */}
                  {booking.bookingStatus === "Pending" && (
                    <button
                      onClick={() => handleCancelBooking(booking._id)}
                      disabled={cancellingId === booking._id}
                      className="flex w-full items-center justify-center gap-2 rounded-lg border border-red-500/30 px-4 py-3 text-sm font-semibold text-red-400 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {cancellingId === booking._id ? (
                        <>
                          <Loader2 size={17} className="animate-spin" />
                          Cancelling...
                        </>
                      ) : (
                        <>
                          <XCircle size={17} />
                          Cancel Booking
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

function BookingStatus({ status }: { status: string }) {
  const statusStyles: Record<string, string> = {
    Pending: "bg-yellow-500/10 text-yellow-400",
    Confirmed: "bg-blue-500/10 text-blue-400",
    Preparation: "bg-purple-500/10 text-purple-400",
    "In Progress": "bg-teal-500/10 text-teal-400",
    Completed: "bg-green-500/10 text-green-400",
    Rejected: "bg-red-500/10 text-red-400",
    Cancelled: "bg-red-500/10 text-red-400",
  };

  return (
    <span
      className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
        statusStyles[status] || "bg-zinc-700 text-slate-300"
      }`}
    >
      {status}
    </span>
  );
}

function InfoItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <div className="rounded-lg bg-teal-500/10 p-2.5 text-teal-400">
        {icon}
      </div>

      <div>
        <p className="text-xs text-slate-500">{label}</p>
        <p className="mt-1 text-sm font-medium text-white">{value}</p>
      </div>
    </div>
  );
}