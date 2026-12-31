"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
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
  BOOKING_STATUS_FLOW,
  formatCurrency,
  formatDate,
  getNextBookingStatuses,
  shortId,
} from "@/components/dashboard/manager/utils";
import {
  BackLink,
  BookingStatusBadge,
  ErrorState,
  InfoItem,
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
  CreditCard,
  FileText,
  Loader2,
  MapPin,
  Package,
  ShieldCheck,
  User,
  Users,
  XCircle,
} from "lucide-react";

async function fetchManagerBookingDetails(id: string) {
  const [bookingsResult, packagesResult] = await Promise.allSettled([
    getManagerBookings(),
    getManagerPackages(),
  ]);

  if (bookingsResult.status === "rejected") {
    throw bookingsResult.reason;
  }

  const found =
    bookingsResult.value.find((item) => String(item._id) === id) || null;

  return {
    booking: found,
    packages:
      packagesResult.status === "fulfilled" ? packagesResult.value : null,
  };
}

export default function ManagerBookingDetailsPage() {
  const params = useParams();
  const id = String(params.id || "");

  const [booking, setBooking] = useState<ManagerBooking | null>(null);
  const [packages, setPackages] = useState<ManagerPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState<NoticeMessage | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState<string | null>(null);

  const loadBooking = useCallback(
    async (silent = false) => {
      if (!id) {
        setBooking(null);
        setError("Booking not found or you do not have permission to view it.");
        setLoading(false);
        return;
      }

      if (!silent) {
        setLoading(true);
        setError("");
      }

      try {
        const { booking: found, packages: packageList } =
          await fetchManagerBookingDetails(id);

        if (!found) {
          if (!silent) {
            setBooking(null);
            setError(
              "Booking not found or you do not have permission to view it."
            );
          }
          return;
        }

        setBooking(found);

        if (packageList) {
          setPackages(packageList);
        }
      } catch (err) {
        console.error("Manager booking details error:", err);

        if (silent) {
          setNotice({
            type: "error",
            message: getErrorMessage(
              err,
              "Unable to refresh booking details."
            ),
          });
        } else {
          setBooking(null);
          setError(
            getErrorMessage(
              err,
              "Unable to load booking details. Please try again."
            )
          );
        }
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [id]
  );

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const { booking: found, packages: packageList } =
          await fetchManagerBookingDetails(id);

        if (cancelled) return;

        if (!found) {
          setBooking(null);
          setError(
            "Booking not found or you do not have permission to view it."
          );
          return;
        }

        setBooking(found);

        if (packageList) {
          setPackages(packageList);
        }
      } catch (err) {
        console.error("Manager booking details error:", err);

        if (!cancelled) {
          setBooking(null);
          setError(
            getErrorMessage(
              err,
              "Unable to load booking details. Please try again."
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
  }, [id]);

  const packageName = useMemo(() => {
    if (!booking) return "";
    return (
      packages.find(
        (pkg) => String(pkg._id) === String(booking.packageId)
      )?.name || ""
    );
  }, [booking, packages]);

  const handleStatusUpdate = async (nextStatus: string) => {
    if (!booking) return;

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

    setUpdatingStatus(nextStatus);
    setNotice(null);

    try {
      await updateManagerBookingStatus(booking._id, nextStatus);

      setBooking((previous) =>
        previous ? { ...previous, bookingStatus: nextStatus } : previous
      );

      const successMessage = `Booking status updated to ${nextStatus}.`;
      setNotice({ type: "success", message: successMessage });
      toast.success(successMessage);

      await loadBooking(true);
    } catch (err) {
      console.error("Booking status update error:", err);
      const message = getErrorMessage(err, "Unable to update booking status.");
      setNotice({ type: "error", message });
      toast.error(message);
    } finally {
      setUpdatingStatus(null);
    }
  };

  const currentStepIndex = booking
    ? BOOKING_STATUS_FLOW.indexOf(booking.bookingStatus)
    : -1;
  const nextStatuses = booking
    ? getNextBookingStatuses(booking.bookingStatus)
    : [];

  return (
    <DashboardLayout role="CateringManager">
      <div className="mx-auto max-w-6xl space-y-8">
        <BackLink href="/dashboard/manager/bookings">
          Back to Bookings
        </BackLink>

        <PageHeader
          title="Booking Details"
          description="Review booking information, manage event progress, and monitor backend-verified payment status."
        />

        {notice ? (
          <NoticeBanner notice={notice} onClose={() => setNotice(null)} />
        ) : null}

        {loading ? (
          <LoadingState />
        ) : error ? (
          <ErrorState message={error} onRetry={() => loadBooking()} />
        ) : booking ? (
          <>
            {/* Booking Header */}
            <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="min-w-0">
                  <p className="text-sm text-slate-500">Booking ID</p>
                  <h2 className="mt-2 break-all text-xl font-bold text-white">
                    #{booking._id}
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <BookingStatusBadge status={booking.bookingStatus} />
                  <PaymentStatusBadge status={booking.paymentStatus} />
                </div>
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
              {/* Main Information */}
              <div className="space-y-6 lg:col-span-2">
                <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
                  <h2 className="mb-6 text-lg font-semibold text-white">
                    Booking Information
                  </h2>

                  <div className="grid gap-6 sm:grid-cols-2">
                    <InfoItem
                      icon={<User size={20} />}
                      label="Customer ID"
                      value={String(booking.customerId || "Not available")}
                      breakAll
                    />

                    <InfoItem
                      icon={<Package size={20} />}
                      label="Package"
                      value={
                        packageName ||
                        `Package #${shortId(booking.packageId, 8)}`
                      }
                    />

                    <InfoItem
                      icon={<Package size={20} />}
                      label="Package ID"
                      value={String(booking.packageId || "Not available")}
                      breakAll
                    />

                    <InfoItem
                      icon={<CalendarDays size={20} />}
                      label="Event Date"
                      value={formatDate(booking.eventDate)}
                    />

                    <InfoItem
                      icon={<MapPin size={20} />}
                      label="Event Location"
                      value={booking.eventLocation || "Not provided"}
                    />

                    <InfoItem
                      icon={<Users size={20} />}
                      label="Guest Count"
                      value={`${booking.guestCount} Guests`}
                    />

                    <InfoItem
                      icon={<CreditCard size={20} />}
                      label="Price Per Person"
                      value={formatCurrency(booking.pricePerPerson)}
                    />

                    <InfoItem
                      icon={<CreditCard size={20} />}
                      label="Total Amount"
                      value={formatCurrency(booking.totalAmount)}
                    />

                    <InfoItem
                      icon={<FileText size={20} />}
                      label="Booking Date"
                      value={formatDate(booking.createdAt)}
                    />
                  </div>

                  <div className="mt-6 border-t border-zinc-800 pt-5">
                    <p className="text-xs text-slate-500">
                      Special Requirements
                    </p>
                    <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-slate-300">
                      {booking.specialRequirements?.trim() ||
                        "No special requirements provided."}
                    </p>
                  </div>
                </div>
              </div>

              {/* Sidebar */}
              <div className="space-y-6">
                {/* Event Progress */}
                <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
                  <h2 className="text-lg font-semibold text-white">
                    Event Progress
                  </h2>
                  <p className="mt-1 text-sm text-slate-400">
                    Follow and update the booking workflow.
                  </p>

                  {booking.bookingStatus === "Rejected" ||
                  booking.bookingStatus === "Cancelled" ? (
                    <div className="mt-5 rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
                      This booking has been{" "}
                      {booking.bookingStatus.toLowerCase()} and cannot be
                      updated further.
                    </div>
                  ) : (
                    <>
                      <ol className="mt-6">
                        {BOOKING_STATUS_FLOW.map((step, index) => {
                          const reached =
                            currentStepIndex >= 0 &&
                            index <= currentStepIndex;
                          const isCurrent = index === currentStepIndex;

                          return (
                            <li key={step} className="flex items-start gap-3">
                              <div className="flex flex-col items-center">
                                <div
                                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-semibold ${
                                    reached
                                      ? "border-teal-500 bg-teal-500/10 text-teal-400"
                                      : "border-zinc-700 text-slate-500"
                                  }`}
                                >
                                  {reached ? (
                                    <CheckCircle2 size={17} />
                                  ) : (
                                    index + 1
                                  )}
                                </div>

                                {index <
                                BOOKING_STATUS_FLOW.length - 1 ? (
                                  <div
                                    className={`h-6 w-px ${
                                      index < currentStepIndex
                                        ? "bg-teal-500/50"
                                        : "bg-zinc-800"
                                    }`}
                                  />
                                ) : null}
                              </div>

                              <div className="pb-4">
                                <p
                                  className={`text-sm font-medium ${
                                    reached
                                      ? "text-white"
                                      : "text-slate-500"
                                  }`}
                                >
                                  {step}
                                </p>

                                {isCurrent ? (
                                  <p className="mt-0.5 text-xs text-teal-400">
                                    Current status
                                  </p>
                                ) : null}
                              </div>
                            </li>
                          );
                        })}
                      </ol>

                      <div className="border-t border-zinc-800 pt-5">
                        {nextStatuses.length > 0 ? (
                          <>
                            <p className="mb-3 text-xs font-medium uppercase tracking-wider text-slate-500">
                              Available Actions
                            </p>

                            <div className="space-y-2">
                              {nextStatuses.map((nextStatus) => {
                                const isReject =
                                  nextStatus === "Rejected";
                                const isUpdating =
                                  updatingStatus === nextStatus;

                                return (
                                  <button
                                    key={nextStatus}
                                    type="button"
                                    onClick={() =>
                                      handleStatusUpdate(nextStatus)
                                    }
                                    disabled={updatingStatus !== null}
                                    className={`flex w-full items-center justify-center gap-2 rounded-lg border px-4 py-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                                      isReject
                                        ? "border-red-500/30 text-red-400 hover:bg-red-500/10"
                                        : "border-teal-500/40 text-teal-400 hover:bg-teal-500/10"
                                    }`}
                                  >
                                    {isUpdating ? (
                                      <Loader2
                                        size={17}
                                        className="animate-spin"
                                      />
                                    ) : isReject ? (
                                      <XCircle size={17} />
                                    ) : nextStatus === "Preparation" ||
                                      nextStatus === "In Progress" ? (
                                      <Clock size={17} />
                                    ) : (
                                      <CheckCircle2 size={17} />
                                    )}

                                    {isUpdating
                                      ? "Updating..."
                                      : BOOKING_STATUS_ACTION_LABELS[
                                          nextStatus
                                        ] || `Mark ${nextStatus}`}
                                  </button>
                                );
                              })}
                            </div>
                          </>
                        ) : (
                          <div className="rounded-lg border border-green-500/20 bg-green-500/10 p-4 text-sm text-green-400">
                            This event is completed. No further status
                            updates are available.
                          </div>
                        )}
                      </div>
                    </>
                  )}
                </div>

                {/* Payment Information */}
                <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
                  <h2 className="text-lg font-semibold text-white">
                    Payment Information
                  </h2>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs text-slate-500">Total Amount</p>
                      <p className="mt-1 text-2xl font-bold text-teal-400">
                        {formatCurrency(booking.totalAmount)}
                      </p>
                    </div>

                    <PaymentStatusBadge status={booking.paymentStatus} />
                  </div>

                  <div className="mt-5 rounded-lg border border-blue-500/20 bg-blue-500/10 p-4">
                    <div className="flex items-start gap-2.5 text-blue-400">
                      <ShieldCheck
                        size={18}
                        className="mt-0.5 shrink-0"
                      />
                      <p className="text-xs leading-5">
                        Payment status is verified and updated only by the
                        backend after SSLCommerz validation. Managers cannot
                        manually mark payments as paid.
                      </p>
                    </div>
                  </div>

                  <Link
                    href="/dashboard/manager/payments"
                    className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-teal-400 transition hover:text-teal-300"
                  >
                    View Payments & Revenue
                    <ArrowRight size={16} />
                  </Link>
                </div>
              </div>
            </div>
          </>
        ) : null}
      </div>
    </DashboardLayout>
  );
}
