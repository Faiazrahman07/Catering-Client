"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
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
  CalendarDays,
  MapPin,
  Users,
  FileText,
  Package,
  ArrowLeft,
  Loader2,
  CheckCircle2,
  RefreshCw,
} from "lucide-react";

type BookingField =
  | "eventDate"
  | "eventLocation"
  | "guestCount"
  | "specialRequirements";

type BookingFieldErrors = Partial<Record<BookingField, string>>;

function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

interface CateringPackage {
  _id: string;
  name: string;
  description: string;
  image?: string;
  pricePerPerson: number;
  minGuests: number;
  maxGuests: number;
  isAvailable: boolean;
}

export default function BookingPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [packageData, setPackageData] =
    useState<CateringPackage | null>(null);

  const [eventDate, setEventDate] = useState("");
  const [eventLocation, setEventLocation] = useState("");
  const [guestCount, setGuestCount] = useState("");
  const [specialRequirements, setSpecialRequirements] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<BookingFieldErrors>({});

  const today = getTodayDateString();

  const fetchPackage = useCallback(async () => {
    if (!id) return;

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/packages/${encodeURIComponent(id)}`,
        { cache: "no-store" }
      );

      const result = await parseJsonSafely<{
        success?: boolean;
        data?: CateringPackage;
        message?: string;
      }>(response);

      if (!response.ok || !result?.success || !result.data) {
        throw new Error(
          sanitizeApiMessage(
            result?.message,
            response.status
          ) || "Package not found."
        );
      }

      setPackageData(result.data);
    } catch (fetchError) {
      console.error(fetchError);
      setPackageData(null);
      setError(
        getFriendlyErrorMessage(
          fetchError,
          "Unable to load package information. Please try again."
        )
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void fetchPackage();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [fetchPackage]);

  const handleRetryFetchPackage = () => {
    setLoading(true);
    setError("");
    setPackageData(null);
    fetchPackage();
  };

  const estimatedTotal =
    packageData && guestCount
      ? Number(guestCount) * packageData.pricePerPerson
      : 0;

  const clearFieldError = (field: BookingField) => {
    setFieldErrors((previous) => {
      if (!previous[field]) return previous;
      const next = { ...previous };
      delete next[field];
      return next;
    });
  };

  const validateBooking = (): {
    errors: BookingFieldErrors;
    guests: number;
  } => {
    const errors: BookingFieldErrors = {};

    if (!packageData) {
      errors.eventDate = "Package information is missing.";
      return { errors, guests: 0 };
    }

    if (!eventDate) {
      errors.eventDate = "Event date is required.";
    } else if (eventDate < today) {
      errors.eventDate = "Event date cannot be in the past.";
    }

    const location = eventLocation.trim();

    if (!location) {
      errors.eventLocation = "Event location is required.";
    } else if (location.length < 3) {
      errors.eventLocation =
        "Please enter a more specific event location.";
    } else if (location.length > 300) {
      errors.eventLocation =
        "Event location must be 300 characters or fewer.";
    }

    const guests = Number(guestCount);

    if (!guestCount.trim()) {
      errors.guestCount = "Guest count is required.";
    } else if (!Number.isInteger(guests) || guests <= 0) {
      errors.guestCount = "Guest count must be a whole number.";
    } else if (guests < packageData.minGuests) {
      errors.guestCount = `Guest count must be at least ${packageData.minGuests} for this package.`;
    } else if (guests > packageData.maxGuests) {
      errors.guestCount = `Guest count cannot exceed ${packageData.maxGuests} for this package.`;
    }

    if (specialRequirements.trim().length > 1000) {
      errors.specialRequirements =
        "Special requirements must be 1000 characters or fewer.";
    }

    return { errors, guests };
  };

  const handleBooking = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!packageData || submitting) return;

    setError("");

    const { errors, guests } = validateBooking();
    setFieldErrors(errors);

    const firstError = Object.values(errors)[0];

    if (firstError) {
      setError(firstError);
      toast.error(firstError);
      return;
    }

    try {
      setSubmitting(true);

      const { data, error: tokenError } = await authClient.token();

      if (tokenError || !data?.token) {
        throw new Error(
          "Unable to generate authentication token. Please login again."
        );
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/bookings`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${data.token}`,
          },
          credentials: "include",
          body: JSON.stringify({
            packageId: packageData._id,
            eventDate,
            eventLocation: eventLocation.trim(),
            guestCount: guests,
            specialRequirements: specialRequirements.trim(),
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

      toast.success("Booking request submitted successfully!");
      router.push("/dashboard/customer/bookings");
      router.refresh();
    } catch (bookingError) {
      console.error("Booking error:", bookingError);

      const message = getFriendlyErrorMessage(
        bookingError,
        "Unable to create booking. Please try again."
      );

      setError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout role="Customer">
        <div className="flex min-h-64 items-center justify-center">
          <Loader2 size={38} className="animate-spin text-teal-500" />
        </div>
      </DashboardLayout>
    );
  }

  if (!packageData) {
    return (
      <DashboardLayout role="Customer">
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-8 text-center">
          <p className="text-red-400">
            {error || "Package not found."}
          </p>

          <div className="mt-4 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={handleRetryFetchPackage}
              className="inline-flex items-center gap-2 rounded-lg border border-red-500/30 px-4 py-2 text-sm font-medium text-red-400 transition hover:bg-red-500/10"
            >
              <RefreshCw size={16} />
              Try Again
            </button>

            <Link
              href="/packages"
              className="text-teal-400 hover:underline"
            >
              Browse Packages
            </Link>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role="Customer">
      <div className="mx-auto max-w-4xl space-y-8">
        <Link
          href={`/packages/${id}`}
          className="inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-teal-400"
        >
          <ArrowLeft size={18} />
          Back to Package
        </Link>

        <div>
          <h1 className="text-2xl font-bold text-white sm:text-3xl">
            Book Your Catering Service
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Provide your event details to request a booking.
          </p>
        </div>

        {/* Selected Package */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-teal-500/10 p-3 text-teal-400">
              <Package size={24} />
            </div>

            <div>
              <p className="text-xs text-slate-500">
                Selected Package
              </p>

              <h2 className="text-lg font-semibold text-white">
                {packageData.name}
              </h2>
            </div>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <div>
              <p className="text-xs text-slate-500">
                Price Per Person
              </p>

              <p className="mt-1 font-semibold text-teal-400">
                ৳{packageData.pricePerPerson.toLocaleString("en-BD")}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">
                Minimum Guests
              </p>

              <p className="mt-1 font-semibold text-white">
                {packageData.minGuests}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">
                Maximum Guests
              </p>

              <p className="mt-1 font-semibold text-white">
                {packageData.maxGuests}
              </p>
            </div>
          </div>
        </div>

        {/* Booking Form */}
        <form
          onSubmit={handleBooking}
          noValidate
          className="space-y-6 rounded-xl border border-zinc-800 bg-zinc-900 p-6"
        >
          <h2 className="text-lg font-semibold text-white">
            Event Information
          </h2>

          {/* Event Date */}
          <div>
            <label className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-300">
              <CalendarDays size={17} className="text-teal-400" />
              Event Date
            </label>

            <input
              id="event-date"
              type="date"
              required
              min={today}
              value={eventDate}
              onChange={(e) => {
                setEventDate(e.target.value);
                clearFieldError("eventDate");
              }}
              aria-label="Event Date"
              aria-invalid={Boolean(fieldErrors.eventDate)}
              disabled={submitting}
              className="w-full min-w-0 rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-3 text-white outline-none focus:border-teal-500 disabled:cursor-not-allowed disabled:opacity-60"
            />
            {fieldErrors.eventDate && (
              <p className="mt-2 text-xs text-red-400">
                {fieldErrors.eventDate}
              </p>
            )}
          </div>

          {/* Event Location */}
          <div>
            <label className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-300">
              <MapPin size={17} className="text-teal-400" />
              Event Location
            </label>

            <input
              id="event-location"
              type="text"
              required
              maxLength={300}
              placeholder="Enter your event location"
              value={eventLocation}
              onChange={(e) => {
                setEventLocation(e.target.value);
                clearFieldError("eventLocation");
              }}
              aria-label="Event Location"
              aria-invalid={Boolean(fieldErrors.eventLocation)}
              disabled={submitting}
              className="w-full min-w-0 rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-3 text-white outline-none focus:border-teal-500 disabled:cursor-not-allowed disabled:opacity-60"
            />
            {fieldErrors.eventLocation && (
              <p className="mt-2 text-xs text-red-400">
                {fieldErrors.eventLocation}
              </p>
            )}
          </div>

          {/* Guest Count */}
          <div>
            <label className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-300">
              <Users size={17} className="text-teal-400" />
              Number of Guests
            </label>

            <input
              id="guest-count"
              type="number"
              required
              min={packageData.minGuests}
              max={packageData.maxGuests}
              step={1}
              inputMode="numeric"
              placeholder={`Between ${packageData.minGuests} and ${packageData.maxGuests}`}
              value={guestCount}
              onChange={(e) => {
                setGuestCount(e.target.value);
                clearFieldError("guestCount");
              }}
              aria-label="Number of Guests"
              aria-invalid={Boolean(fieldErrors.guestCount)}
              disabled={submitting}
              className="w-full min-w-0 rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-3 text-white outline-none focus:border-teal-500 disabled:cursor-not-allowed disabled:opacity-60"
            />

            {fieldErrors.guestCount ? (
              <p className="mt-2 text-xs text-red-400">
                {fieldErrors.guestCount}
              </p>
            ) : (
              <p className="mt-2 text-xs text-slate-500">
                Guest count must be between {packageData.minGuests} and{" "}
                {packageData.maxGuests}.
              </p>
            )}
          </div>

          {/* Special Requirements */}
          <div>
            <label className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-300">
              <FileText size={17} className="text-teal-400" />
              Special Requirements
            </label>

            <textarea
              id="special-requirements"
              rows={4}
              maxLength={1000}
              placeholder="Any special instructions or requirements..."
              value={specialRequirements}
              onChange={(e) => {
                setSpecialRequirements(e.target.value);
                clearFieldError("specialRequirements");
              }}
              aria-label="Special Requirements"
              disabled={submitting}
              className="w-full resize-none rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-3 text-white outline-none focus:border-teal-500 disabled:cursor-not-allowed disabled:opacity-60"
            />
            <p className="mt-2 text-right text-xs text-slate-500">
              {specialRequirements.trim().length}/1000 characters
            </p>
            {fieldErrors.specialRequirements && (
              <p className="mt-2 text-xs text-red-400">
                {fieldErrors.specialRequirements}
              </p>
            )}
          </div>

          {/* Estimated Amount */}
          {guestCount && Number.isInteger(Number(guestCount)) &&
            Number(guestCount) > 0 && (
              <div className="rounded-lg border border-teal-500/20 bg-teal-500/10 p-5">
                <p className="text-sm text-slate-400">
                  Estimated Total Amount
                </p>

                <p className="mt-2 text-3xl font-bold text-teal-400">
                  ৳{estimatedTotal.toLocaleString("en-BD")}
                </p>

                <p className="mt-2 text-xs text-slate-500">
                  Final amount will be calculated and verified by the backend.
                </p>
              </div>
            )}

          {/* Error */}
          {error && (
            <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-4">
              <p className="text-sm text-red-400">{error}</p>
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={submitting || !packageData.isAvailable}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-teal-500 px-6 py-3 font-semibold text-zinc-950 transition hover:bg-teal-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Submitting Booking...
              </>
            ) : (
              <>
                <CheckCircle2 size={18} />
                Confirm Booking Request
              </>
            )}
          </button>

          {!packageData.isAvailable && (
            <p className="text-center text-sm text-red-400">
              This package is currently unavailable.
            </p>
          )}

          <p className="text-center text-xs text-slate-500">
            No advance payment is required. Payment will be available after
            your event is completed.
          </p>
        </form>
      </div>
    </DashboardLayout>
  );
}