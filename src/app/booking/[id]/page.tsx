"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import {
  CalendarDays,
  MapPin,
  Users,
  FileText,
  Package,
  ArrowLeft,
  Loader2,
  CheckCircle2,
} from "lucide-react";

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

  useEffect(() => {
    const fetchPackage = async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/packages/${id}`
        );

        if (!response.ok) {
          throw new Error("Failed to load package.");
        }

        const result = await response.json();

        if (result.success && result.data) {
          setPackageData(result.data);
        } else {
          throw new Error("Package not found.");
        }
      } catch (error) {
        console.error(error);
        setError("Unable to load package information.");
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchPackage();
  }, [id]);

  const estimatedTotal =
    packageData && guestCount
      ? Number(guestCount) * packageData.pricePerPerson
      : 0;

  const handleBooking = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!packageData) return;

    setError("");

    const guests = Number(guestCount);

    if (
      !Number.isInteger(guests) ||
      guests < packageData.minGuests ||
      guests > packageData.maxGuests
    ) {
      setError(
        `Guest count must be between ${packageData.minGuests} and ${packageData.maxGuests}.`
      );
      return;
    }

    try {
      setSubmitting(true);

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/bookings`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            packageId: packageData._id,
            eventDate,
            eventLocation,
            guestCount: guests,
            specialRequirements,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Booking failed.");
      }

      router.push("/dashboard/customer/bookings");
      router.refresh();
    } catch (error) {
      console.error("Booking error:", error);

      setError(
        error instanceof Error
          ? error.message
          : "Unable to create booking."
      );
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

          <Link
            href="/packages"
            className="mt-4 inline-block text-teal-400 hover:underline"
          >
            Browse Packages
          </Link>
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
              type="date"
              required
              min={new Date().toLocaleDateString("en-CA")}
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-3 text-white outline-none focus:border-teal-500"
            />
          </div>

          {/* Event Location */}
          <div>
            <label className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-300">
              <MapPin size={17} className="text-teal-400" />
              Event Location
            </label>

            <input
              type="text"
              required
              placeholder="Enter your event location"
              value={eventLocation}
              onChange={(e) => setEventLocation(e.target.value)}
              className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-3 text-white outline-none focus:border-teal-500"
            />
          </div>

          {/* Guest Count */}
          <div>
            <label className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-300">
              <Users size={17} className="text-teal-400" />
              Number of Guests
            </label>

            <input
              type="number"
              required
              min={packageData.minGuests}
              max={packageData.maxGuests}
              placeholder={`Between ${packageData.minGuests} and ${packageData.maxGuests}`}
              value={guestCount}
              onChange={(e) => setGuestCount(e.target.value)}
              className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-3 text-white outline-none focus:border-teal-500"
            />

            <p className="mt-2 text-xs text-slate-500">
              Guest count must be between {packageData.minGuests} and{" "}
              {packageData.maxGuests}.
            </p>
          </div>

          {/* Special Requirements */}
          <div>
            <label className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-300">
              <FileText size={17} className="text-teal-400" />
              Special Requirements
            </label>

            <textarea
              rows={4}
              placeholder="Any special instructions or requirements..."
              value={specialRequirements}
              onChange={(e) => setSpecialRequirements(e.target.value)}
              className="w-full resize-none rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-3 text-white outline-none focus:border-teal-500"
            />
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