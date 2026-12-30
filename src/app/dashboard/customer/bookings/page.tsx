"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import {
  CalendarDays,
  Users,
  CreditCard,
  Loader2,
  ArrowRight,
  Package,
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

  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/bookings/my-bookings`,
        {
          credentials: "include",
        }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch bookings.");
      }

      const result = await response.json();

      if (result.success) {
        setBookings(result.data || []);
      } else {
        throw new Error(result.message || "Unable to load bookings.");
      }
    } catch (error) {
      console.error("Bookings error:", error);
      setError("Unable to load your bookings. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancelBooking = async (bookingId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this booking?"
    );

    if (!confirmed) return;

    try {
      setCancellingId(bookingId);
      setMessage("");

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/bookings/${bookingId}/cancel`,
        {
          method: "PATCH",
          credentials: "include",
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to cancel booking.");
      }

      setMessage("Booking cancelled successfully!");

      await fetchBookings();
    } catch (error) {
      console.error("Cancel booking error:", error);

      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to cancel booking."
      );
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
              You haven't booked any catering packages yet.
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