"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import {
  getErrorMessage,
  getManagerBookings,
  getManagerPackages,
  updateManagerBookingStatus,
} from "@/components/dashboard/manager/api";
import type {
  ManagerBooking,
  ManagerPackage,
  NoticeMessage,
} from "@/components/dashboard/manager/types";
import {
  BOOKING_STATUS_ACTION_LABELS,
  BOOKING_STATUS_FILTERS,
  formatCurrency,
  formatDate,
  getNextBookingStatuses,
  shortId,
} from "@/components/dashboard/manager/utils";
import {
  BookingStatusBadge,
  EmptyState,
  ErrorState,
  LoadingState,
  NoticeBanner,
  PageHeader,
  PaymentStatusBadge,
} from "@/components/dashboard/manager/ui";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  Filter,
  Loader2,
  XCircle,
} from "lucide-react";

export default function ManagerBookingsPage() {
  const [bookings, setBookings] = useState<ManagerBooking[]>([]);
  const [packages, setPackages] = useState<ManagerPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState<NoticeMessage | null>(null);
  const [statusFilter, setStatusFilter] = useState("All");
  const [updating, setUpdating] = useState<{
    id: string;
    status: string;
  } | null>(null);

  const fetchBookings = useCallback(async (silent = false) => {
    if (!silent) {
      setLoading(true);
      setError("");
    }

    try {
      const [bookingsResult, packagesResult] = await Promise.allSettled([
        getManagerBookings(),
        getManagerPackages(),
      ]);

      if (bookingsResult.status === "rejected") {
        throw bookingsResult.reason;
      }

      setBookings(bookingsResult.value);

      if (packagesResult.status === "fulfilled") {
        setPackages(packagesResult.value);
      }
    } catch (err) {
      console.error("Manager bookings error:", err);

      if (silent) {
        setNotice({
          type: "error",
          message: getErrorMessage(err, "Unable to refresh bookings."),
        });
      } else {
        setError(
          getErrorMessage(
            err,
            "Unable to load bookings. Please try again."
          )
        );
      }
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const [bookingsResult, packagesResult] = await Promise.allSettled([
          getManagerBookings(),
          getManagerPackages(),
        ]);

        if (cancelled) return;

        if (bookingsResult.status === "rejected") {
          throw bookingsResult.reason;
        }

        setBookings(bookingsResult.value);

        if (packagesResult.status === "fulfilled") {
          setPackages(packagesResult.value);
        }
      } catch (err) {
        console.error("Manager bookings error:", err);

        if (!cancelled) {
          setError(
            getErrorMessage(
              err,
              "Unable to load bookings. Please try again."
            )
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();

    return () => {
      cancelled = true;
    };
  }, []);

  const packageNames = useMemo(() => {
    return new Map(packages.map((pkg) => [String(pkg._id), pkg.name]));
  }, [packages]);

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { All: bookings.length };

    bookings.forEach((booking) => {
      counts[booking.bookingStatus] =
        (counts[booking.bookingStatus] || 0) + 1;
    });

    return counts;
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    const sorted = [...bookings].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    if (statusFilter === "All") return sorted;

    return sorted.filter(
      (booking) => booking.bookingStatus === statusFilter
    );
  }, [bookings, statusFilter]);

  const handleStatusUpdate = async (
    booking: ManagerBooking,
    nextStatus: string
  ) => {
    if (nextStatus === "Rejected") {
      const confirmed = window.confirm(
        `Reject booking #${shortId(
          booking._id
        )}? This action cannot be undone.`
      );

      if (!confirmed) return;
    }

    if (nextStatus === "Completed") {
      const confirmed = window.confirm(
        `Mark booking #${shortId(
          booking._id
        )} as Completed? This will allow the customer to proceed with payment.`
      );

      if (!confirmed) return;
    }

    setUpdating({ id: booking._id, status: nextStatus });
    setNotice(null);

    try {
      await updateManagerBookingStatus(booking._id, nextStatus);
      const successMessage = `Booking #${shortId(
        booking._id
      )} status updated to ${nextStatus}.`;
      setNotice({ type: "success", message: successMessage });
      toast.success(successMessage);
      await fetchBookings(true);
    } catch (err) {
      console.error("Booking status update error:", err);
      const message = getErrorMessage(
        err,
        "Unable to update booking status."
      );
      setNotice({ type: "error", message });
      toast.error(message);
    } finally {
      setUpdating(null);
    }
  };

  return (
    <DashboardLayout role="CateringManager">
      <div className="space-y-8">
        <PageHeader
          title="Booking Management"
          description="Review booking requests for your packages, accept or reject pending requests, and update event progress."
        />

        {notice ? (
          <NoticeBanner notice={notice} onClose={() => setNotice(null)} />
        ) : null}

        {loading ? (
          <LoadingState />
        ) : error ? (
          <ErrorState message={error} onRetry={() => fetchBookings()} />
        ) : bookings.length === 0 ? (
          <EmptyState
            icon={<CalendarDays size={48} />}
            title="No Bookings Found"
            description="Bookings placed for your catering packages will appear here."
            action={
              <Link
                href="/dashboard/manager/packages"
                className="inline-flex items-center gap-2 rounded-lg bg-teal-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-700"
              >
                View My Packages
              </Link>
            }
          />
        ) : (
          <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-lg font-semibold text-white">
                  Assigned Bookings
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  Showing {filteredBookings.length} of {bookings.length}{" "}
                  booking{bookings.length === 1 ? "" : "s"}.
                </p>
              </div>
            </div>

            {/* Status Filter */}
            <div className="mt-5 flex flex-wrap gap-2">
              {BOOKING_STATUS_FILTERS.map((status) => {
                const active = statusFilter === status;
                const count = statusCounts[status] || 0;

                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setStatusFilter(status)}
                    className={`rounded-lg border px-3 py-2 text-xs font-medium transition ${
                      active
                        ? "border-teal-500/40 bg-teal-500/10 text-teal-400"
                        : "border-zinc-800 bg-zinc-950/60 text-slate-400 hover:border-zinc-700 hover:text-white"
                    }`}
                  >
                    {status}
                    <span className="ml-1.5 opacity-70">{count}</span>
                  </button>
                );
              })}
            </div>

            {filteredBookings.length === 0 ? (
              <div className="mt-6 flex flex-col items-center justify-center rounded-lg border border-dashed border-zinc-700 py-12 text-center">
                <Filter size={38} className="text-slate-600" />
                <h3 className="mt-4 font-semibold text-white">
                  No {statusFilter} Bookings
                </h3>
                <p className="mt-2 text-sm text-slate-400">
                  There are no bookings with this status right now.
                </p>
                <button
                  type="button"
                  onClick={() => setStatusFilter("All")}
                  className="mt-4 rounded-lg border border-teal-500/40 px-4 py-2 text-sm font-semibold text-teal-400 transition hover:bg-teal-500/10"
                >
                  Show All Bookings
                </button>
              </div>
            ) : (
              <div className="mt-6 overflow-x-auto">
                <table className="w-full min-w-[1250px] text-left">
                  <thead>
                    <tr className="border-b border-zinc-800 text-sm text-slate-400">
                      <th className="px-4 py-4 font-medium">Booking ID</th>
                      <th className="px-4 py-4 font-medium">Customer</th>
                      <th className="px-4 py-4 font-medium">Package</th>
                      <th className="px-4 py-4 font-medium">Event Date</th>
                      <th className="px-4 py-4 font-medium">Location</th>
                      <th className="px-4 py-4 font-medium">Guests</th>
                      <th className="px-4 py-4 font-medium">Total</th>
                      <th className="px-4 py-4 font-medium">Booking Status</th>
                      <th className="px-4 py-4 font-medium">Payment</th>
                      <th className="px-4 py-4 font-medium">Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredBookings.map((booking) => {
                      const packageName = packageNames.get(
                        String(booking.packageId)
                      );
                      const nextStatuses = getNextBookingStatuses(
                        booking.bookingStatus
                      );
                      const rowUpdating = updating?.id === booking._id;

                      return (
                        <tr
                          key={booking._id}
                          className="border-b border-zinc-800/70 align-top text-sm last:border-0"
                        >
                          <td className="px-4 py-4">
                            <Link
                              href={`/dashboard/manager/bookings/${booking._id}`}
                              className="font-medium text-teal-400 transition hover:text-teal-300"
                            >
                              #{shortId(booking._id)}
                            </Link>
                          </td>

                          <td
                            className="px-4 py-4 text-slate-300"
                            title={String(booking.customerId || "")}
                          >
                            #{shortId(booking.customerId, 8)}
                          </td>

                          <td className="px-4 py-4">
                            <p className="max-w-[180px] break-words text-slate-200">
                              {packageName ||
                                `Package #${shortId(
                                  booking.packageId,
                                  6
                                )}`}
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                              #{shortId(booking.packageId, 6)}
                            </p>
                          </td>

                          <td className="whitespace-nowrap px-4 py-4 text-slate-300">
                            {formatDate(booking.eventDate)}
                          </td>

                          <td className="px-4 py-4">
                            <p
                              className="max-w-[160px] break-words text-slate-300"
                              title={booking.eventLocation || ""}
                            >
                              {booking.eventLocation || "Not provided"}
                            </p>
                          </td>

                          <td className="px-4 py-4 text-slate-300">
                            {booking.guestCount}
                          </td>

                          <td className="whitespace-nowrap px-4 py-4 font-medium text-white">
                            {formatCurrency(booking.totalAmount)}
                          </td>

                          <td className="px-4 py-4">
                            <BookingStatusBadge
                              status={booking.bookingStatus}
                            />
                          </td>

                          <td className="px-4 py-4">
                            <PaymentStatusBadge
                              status={booking.paymentStatus}
                            />
                          </td>

                          <td className="px-4 py-4">
                            <div className="flex min-w-[160px] flex-col gap-2">
                              <Link
                                href={`/dashboard/manager/bookings/${booking._id}`}
                                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-teal-500/40 px-3 py-2 text-xs font-semibold text-teal-400 transition hover:bg-teal-500/10"
                              >
                                View Details
                                <ArrowRight size={14} />
                              </Link>

                              {nextStatuses.map((nextStatus) => {
                                const isReject = nextStatus === "Rejected";
                                const isUpdatingThis =
                                  rowUpdating &&
                                  updating?.status === nextStatus;

                                return (
                                  <button
                                    key={nextStatus}
                                    type="button"
                                    onClick={() =>
                                      handleStatusUpdate(
                                        booking,
                                        nextStatus
                                      )
                                    }
                                    disabled={rowUpdating}
                                    className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                                      isReject
                                        ? "border-red-500/30 text-red-400 hover:bg-red-500/10"
                                        : "border-zinc-700 text-slate-300 hover:border-teal-500/40 hover:text-teal-400"
                                    }`}
                                  >
                                    {isUpdatingThis ? (
                                      <Loader2
                                        size={14}
                                        className="animate-spin"
                                      />
                                    ) : isReject ? (
                                      <XCircle size={14} />
                                    ) : nextStatus === "Preparation" ||
                                      nextStatus === "In Progress" ? (
                                      <Clock size={14} />
                                    ) : (
                                      <CheckCircle2 size={14} />
                                    )}

                                    {isUpdatingThis
                                      ? "Updating..."
                                      : BOOKING_STATUS_ACTION_LABELS[
                                          nextStatus
                                        ] || `Mark ${nextStatus}`}
                                  </button>
                                );
                              })}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
