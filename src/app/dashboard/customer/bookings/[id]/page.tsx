"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { authClient } from "@/lib/auth-client";
import {
  getFriendlyErrorMessage,
  parseJsonSafely,
  sanitizeApiMessage,
} from "@/lib/api-error";
import {
  ArrowLeft,
  CalendarDays,
  Users,
  CreditCard,
  Package,
  Loader2,
  CheckCircle2,
  Clock,
  MessageSquare,
  RefreshCw,
  Send,
} from "lucide-react";

interface Booking {
  _id: string;
  packageId: string;
  guestCount: number;
  pricePerPerson: number;
  totalAmount: number;
  bookingStatus: string;
  paymentStatus: string;
  createdAt: string;
}

interface Review {
  _id: string;
  bookingId: string;
  comment: string;
  createdAt: string;
}

export default function BookingDetailsPage() {
  const params = useParams();
  const id = params.id as string;

  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [error, setError] = useState("");
  const [paymentError, setPaymentError] = useState("");

  // Review states
  const [reviewComment, setReviewComment] = useState("");
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [hasReviewed, setHasReviewed] = useState(false);
  const [reviewMessage, setReviewMessage] = useState("");
  const [reviewError, setReviewError] = useState("");

  const fetchBookingDetails = useCallback(async () => {
    if (!id) return;

    try {
      const { data, error: tokenError } = await authClient.token();

      if (tokenError || !data?.token) {
        throw new Error(
          "Unable to generate authentication token. Please login again."
        );
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/bookings/${encodeURIComponent(id)}`,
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
        data?: Booking;
        message?: string;
      }>(response);

      if (!response.ok || !result?.success || !result.data) {
        throw new Error(
          sanitizeApiMessage(result?.message, response.status) ||
            "Booking not found."
        );
      }

      setBooking(result.data);
    } catch (fetchError) {
      console.error("Booking details error:", fetchError);
      setError(
        getFriendlyErrorMessage(
          fetchError,
          "Unable to load booking details. Please try again."
        )
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void fetchBookingDetails();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [fetchBookingDetails]);

  const handleRetryFetchBooking = () => {
    setLoading(true);
    setError("");
    fetchBookingDetails();
  };

  // Check whether customer already reviewed this booking
  useEffect(() => {
    if (!booking || booking.bookingStatus !== "Completed") return;

    const fetchMyReviews = async () => {
      setReviewLoading(true);

      try {
        const { data, error: tokenError } = await authClient.token();

        if (tokenError || !data?.token) {
          throw new Error(
            "Unable to generate authentication token. Please login again."
          );
        }

        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/reviews/my-reviews`,
          {
            credentials: "include",
            headers: {
              Authorization: `Bearer ${data.token}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error("Failed to fetch reviews.");
        }

        const result = await response.json();

        if (result.success) {
          const existingReview = (result.data || []).some(
            (review: Review) => String(review.bookingId) === booking._id
          );

          setHasReviewed(existingReview);
        }
      } catch (error) {
        console.error("Review fetching error:", error);
      } finally {
        setReviewLoading(false);
      }
    };

    fetchMyReviews();
  }, [booking]);

  const handlePayment = async () => {
    if (!booking || paymentLoading) return;

    try {
      setPaymentLoading(true);
      setPaymentError("");

      const { data, error: tokenError } = await authClient.token();

      if (tokenError || !data?.token) {
        throw new Error(
          "Unable to generate authentication token. Please login again."
        );
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/payments/initiate`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${data.token}`,
          },
          credentials: "include",
          body: JSON.stringify({
            bookingId: booking._id,
          }),
        }
      );

      const result = await parseJsonSafely<{
        success?: boolean;
        message?: string;
        data?: { paymentUrl?: string };
      }>(response);

      if (!response.ok || !result?.success) {
        throw new Error(sanitizeApiMessage(result?.message, response.status));
      }

      const paymentUrl = result.data?.paymentUrl;

      if (!paymentUrl) {
        throw new Error("Payment link could not be created. Please try again.");
      }

      window.location.href = paymentUrl;
    } catch (paymentFailure) {
      console.error("Payment initiation error:", paymentFailure);

      const message = getFriendlyErrorMessage(
        paymentFailure,
        "Unable to start payment. Please try again."
      );

      setPaymentError(message);
      toast.error(message);
      setPaymentLoading(false);
    }
  };

  // Submit Review
  const handleReviewSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!booking || reviewSubmitting) return;

    const trimmedComment = reviewComment.trim();

    if (!trimmedComment) {
      const message = "Please write your feedback before submitting.";
      setReviewError(message);
      toast.error(message);
      return;
    }

    if (trimmedComment.length < 3) {
      const message = "Your review must be at least 3 characters long.";
      setReviewError(message);
      toast.error(message);
      return;
    }

    if (trimmedComment.length > 1000) {
      const message = "Your review must be 1000 characters or fewer.";
      setReviewError(message);
      toast.error(message);
      return;
    }

    try {
      setReviewSubmitting(true);
      setReviewError("");
      setReviewMessage("");

      const { data, error: tokenError } = await authClient.token();

      if (tokenError || !data?.token) {
        throw new Error(
          "Unable to generate authentication token. Please login again."
        );
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/reviews`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${data.token}`,
          },
          credentials: "include",
          body: JSON.stringify({
            bookingId: booking._id,
            comment: trimmedComment,
          }),
        }
      );

      const result = await parseJsonSafely<{
        success?: boolean;
        message?: string;
      }>(response);

      if (!response.ok || !result?.success) {
        throw new Error(sanitizeApiMessage(result?.message, response.status));
      }

      setHasReviewed(true);
      setReviewComment("");
      setReviewMessage("Your review has been submitted successfully!");
      toast.success("Review submitted successfully.");
    } catch (reviewFailure) {
      console.error("Review submission error:", reviewFailure);

      const message = getFriendlyErrorMessage(
        reviewFailure,
        "Unable to submit your review. Please try again."
      );

      setReviewError(message);
      toast.error(message);
    } finally {
      setReviewSubmitting(false);
    }
  };

  return (
    <DashboardLayout role="Customer">
      <div className="mx-auto max-w-4xl space-y-8">
        <Link
          href="/dashboard/customer/bookings"
          className="inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-teal-400"
        >
          <ArrowLeft size={18} />
          Back to My Bookings
        </Link>

        <div>
          <h1 className="text-2xl font-bold text-white sm:text-3xl">
            Booking Details
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            View your catering booking information and current status.
          </p>
        </div>

        {loading && (
          <div className="flex min-h-64 items-center justify-center">
            <Loader2 size={38} className="animate-spin text-teal-500" />
          </div>
        )}

        {!loading && error && (
          <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-6 text-center">
            <p className="text-red-400">{error}</p>
            <button
              type="button"
              onClick={handleRetryFetchBooking}
              className="mt-4 inline-flex items-center gap-2 rounded-lg border border-red-500/30 px-4 py-2 text-sm font-medium text-red-400 transition hover:bg-red-500/10"
            >
              <RefreshCw size={16} />
              Try Again
            </button>
          </div>
        )}

        {!loading && booking && (
          <>
            {/* Booking Header */}
            <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <p className="text-sm text-slate-500">Booking ID</p>
                  <h2 className="mt-2 text-xl font-bold text-white">
                    #{booking._id}
                  </h2>
                </div>

                <BookingStatus status={booking.bookingStatus} />
              </div>
            </div>

            {/* Booking Information */}
            <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
              <h2 className="mb-6 text-lg font-semibold text-white">
                Booking Information
              </h2>

              <div className="grid gap-6 sm:grid-cols-2">
                <InfoItem
                  icon={<Package size={20} />}
                  label="Package ID"
                  value={booking.packageId}
                />

                <InfoItem
                  icon={<Users size={20} />}
                  label="Guest Count"
                  value={`${booking.guestCount} Guests`}
                />

                <InfoItem
                  icon={<CreditCard size={20} />}
                  label="Price Per Person"
                  value={`৳${Number(booking.pricePerPerson).toLocaleString("en-BD")}`}
                />

                <InfoItem
                  icon={<CalendarDays size={20} />}
                  label="Booking Date"
                  value={new Date(booking.createdAt).toLocaleDateString("en-BD")}
                />
              </div>
            </div>

            {/* Payment Information */}
            <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
              <h2 className="mb-6 text-lg font-semibold text-white">
                Payment Information
              </h2>

              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <p className="text-sm text-slate-400">Total Amount</p>
                  <p className="mt-2 text-3xl font-bold text-teal-400">
                    ৳{Number(booking.totalAmount).toLocaleString("en-BD")}
                  </p>
                </div>

                <PaymentStatus status={booking.paymentStatus} />
              </div>

              {booking.bookingStatus === "Completed" &&
                booking.paymentStatus !== "Paid" && (
                  <div className="mt-6 space-y-4">
                    <div className="rounded-lg border border-yellow-500/20 bg-yellow-500/10 p-4">
                      <p className="text-sm text-yellow-400">
                        Your event is completed. Payment is now available.
                      </p>
                    </div>

                    {paymentError && (
                      <p className="text-sm text-red-400">{paymentError}</p>
                    )}

                    <button
                      onClick={handlePayment}
                      disabled={paymentLoading}
                      className="flex w-full items-center justify-center gap-2 rounded-lg bg-teal-500 px-6 py-3 font-semibold text-zinc-950 transition hover:bg-teal-400 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                    >
                      {paymentLoading ? (
                        <>
                          <Loader2 size={18} className="animate-spin" />
                          Processing...
                        </>
                      ) : (
                        <>
                          <CreditCard size={18} />
                          Pay Now
                        </>
                      )}
                    </button>
                  </div>
                )}

              {booking.paymentStatus === "Paid" && (
                <div className="mt-6 rounded-lg border border-green-500/20 bg-green-500/10 p-4">
                  <p className="text-sm text-green-400">
                    Payment completed successfully.
                  </p>
                </div>
              )}
            </div>

            {/* Review Section */}
            {booking.bookingStatus === "Completed" && (
              <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
                <div className="mb-6 flex items-center gap-3">
                  <div className="rounded-lg bg-teal-500/10 p-3 text-teal-400">
                    <MessageSquare size={22} />
                  </div>

                  <div>
                    <h2 className="text-lg font-semibold text-white">
                      Share Your Experience
                    </h2>
                    <p className="mt-1 text-sm text-slate-400">
                      Tell us about your catering experience.
                    </p>
                  </div>
                </div>

                {reviewLoading ? (
                  <div className="flex items-center gap-2 text-sm text-slate-400">
                    <Loader2 size={18} className="animate-spin" />
                    Checking your review...
                  </div>
                ) : hasReviewed ? (
                  <div className="rounded-lg border border-green-500/20 bg-green-500/10 p-4">
                    <div className="flex items-center gap-2 text-green-400">
                      <CheckCircle2 size={20} />
                      <p className="text-sm font-semibold">
                        Review Submitted
                      </p>
                    </div>

                    <p className="mt-2 text-sm text-slate-400">
                      Thank you for sharing your experience!
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleReviewSubmit} className="space-y-4">
                    <div>
                      <label
                        htmlFor="review"
                        className="mb-2 block text-sm font-medium text-slate-300"
                      >
                        Your Feedback
                      </label>

                      <textarea
                        id="review"
                        value={reviewComment}
                        onChange={(e) => setReviewComment(e.target.value)}
                        rows={5}
                        maxLength={1000}
                        placeholder="Write about your catering experience..."
                        className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-teal-500"
                      />

                      <p className="mt-2 text-right text-xs text-slate-500">
                        {reviewComment.length}/1000 characters
                      </p>
                    </div>

                    {reviewError && (
                      <p className="text-sm text-red-400">{reviewError}</p>
                    )}

                    {reviewMessage && (
                      <p className="text-sm text-green-400">
                        {reviewMessage}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={reviewSubmitting || !reviewComment.trim()}
                      className="flex w-full items-center justify-center gap-2 rounded-lg bg-teal-500 px-6 py-3 font-semibold text-zinc-950 transition hover:bg-teal-400 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                    >
                      {reviewSubmitting ? (
                        <>
                          <Loader2 size={18} className="animate-spin" />
                          Submitting...
                        </>
                      ) : (
                        <>
                          <Send size={17} />
                          Submit Review
                        </>
                      )}
                    </button>
                  </form>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  );
}

function BookingStatus({ status }: { status: string }) {
  const styles: Record<string, string> = {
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
      className={`rounded-full px-4 py-2 text-sm font-semibold ${
        styles[status] || "bg-zinc-700 text-slate-300"
      }`}
    >
      {status}
    </span>
  );
}

function PaymentStatus({ status }: { status: string }) {
  const paid = status === "Paid";

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold ${
        paid
          ? "bg-green-500/10 text-green-400"
          : "bg-yellow-500/10 text-yellow-400"
      }`}
    >
      {paid ? <CheckCircle2 size={17} /> : <Clock size={17} />}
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
    <div className="flex min-w-0 items-start gap-3">
      <div className="rounded-lg bg-teal-500/10 p-3 text-teal-400">
        {icon}
      </div>

      <div className="min-w-0">
        <p className="text-xs text-slate-500">{label}</p>
        <p className="mt-1 break-all text-sm font-medium text-white">
          {value}
        </p>
      </div>
    </div>
  );
}