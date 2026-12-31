"use client";

import { useCallback, useEffect, useState } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { authClient } from "@/lib/auth-client";
import {
  getFriendlyErrorMessage,
  parseJsonSafely,
  sanitizeApiMessage,
} from "@/lib/api-error";
import {
  MessageSquare,
  CalendarDays,
  Package,
  Loader2,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

interface Review {
  _id: string;
  bookingId: string;
  packageId: string;
  comment: string;
  createdAt: string;
}

export default function CustomerReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchReviews = useCallback(async () => {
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
          cache: "no-store",
          headers: {
            Authorization: `Bearer ${data.token}`,
          },
        }
      );

      const result = await parseJsonSafely<{
        success?: boolean;
        data?: Review[];
        message?: string;
      }>(response);

      if (!response.ok || !result?.success) {
        throw new Error(sanitizeApiMessage(result?.message, response.status));
      }

      setReviews(Array.isArray(result.data) ? result.data : []);
    } catch (fetchError) {
      console.error("Reviews error:", fetchError);
      setError(
        getFriendlyErrorMessage(
          fetchError,
          "Unable to load your reviews. Please try again."
        )
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void fetchReviews();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [fetchReviews]);

  const handleRetryFetchReviews = () => {
    setLoading(true);
    setError("");
    fetchReviews();
  };

  return (
    <DashboardLayout role="Customer">
      <div className="mx-auto max-w-5xl space-y-8">
        {/* Page Header */}
        <div>
          <h1 className="text-2xl font-bold text-white sm:text-3xl">
            My Reviews
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            View the feedback you have submitted for completed catering events.
          </p>
        </div>

        {/* Review Count */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-teal-500/10 p-4 text-teal-400">
              <MessageSquare size={28} />
            </div>

            <div>
              <p className="text-sm text-slate-400">
                Total Reviews
              </p>

              <p className="mt-1 text-3xl font-bold text-white">
                {loading ? "..." : reviews.length}
              </p>
            </div>
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex min-h-48 items-center justify-center">
            <Loader2
              size={38}
              className="animate-spin text-teal-500"
            />
          </div>
        )}

        {!loading && error && (
          <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-6 text-center">
            <div className="flex items-center justify-center gap-3 text-red-400">
              <AlertCircle size={22} />
              <p className="text-sm">{error}</p>
            </div>
            <button
              type="button"
              onClick={handleRetryFetchReviews}
              className="mt-4 inline-flex items-center gap-2 rounded-lg border border-red-500/30 px-4 py-2 text-sm font-medium text-red-400 transition hover:bg-red-500/10"
            >
              <RefreshCw size={16} />
              Try Again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && reviews.length === 0 && (
          <div className="rounded-xl border border-dashed border-zinc-700 bg-zinc-900/50 p-12 text-center">
            <MessageSquare
              size={42}
              className="mx-auto text-slate-500"
            />

            <h2 className="mt-4 text-lg font-semibold text-white">
              No Reviews Yet
            </h2>

            <p className="mt-2 text-sm text-slate-400">
              You have not submitted any reviews yet.
            </p>
          </div>
        )}

        {/* Reviews List */}
        {!loading && !error && reviews.length > 0 && (
          <div className="space-y-4">
            {reviews.map((review) => (
              <div
                key={review._id}
                className="rounded-xl border border-zinc-800 bg-zinc-900 p-6 transition hover:border-teal-500/30"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-teal-500/10 p-3 text-teal-400">
                      <MessageSquare size={22} />
                    </div>

                    <div>
                      <h2 className="font-semibold text-white">
                        Your Review
                      </h2>

                      <p className="text-xs text-slate-500">
                        Booking #{String(review.bookingId)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <CalendarDays size={15} />

                    {new Date(review.createdAt).toLocaleDateString("en-BD")}
                  </div>
                </div>

                <div className="mt-5 rounded-lg bg-zinc-800/70 p-4">
                  <p className="text-sm leading-7 text-slate-300">
                    {review.comment}
                  </p>
                </div>

                <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
                  <Package size={15} />

                  <span className="break-all">
                    Package ID: {String(review.packageId)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}