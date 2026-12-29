"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  Users,
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Loader2,
} from "lucide-react";

interface CateringPackage {
  _id: string;
  name: string;
  description: string;
  image?: string;
  pricePerPerson: number;
  minGuests: number;
  maxGuests: number;
  menuItems: string[];
  isAvailable: boolean;
}

export default function PackageDetailsPage() {
  const params = useParams();
  const id = params.id as string;

  const [packageData, setPackageData] = useState<CateringPackage | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPackageDetails = async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/packages/${id}`
        );

        if (!response.ok) {
          throw new Error("Failed to fetch package details");
        }

        const result = await response.json();

        if (result.success && result.data) {
          setPackageData(result.data);
        } else {
          throw new Error("Package not found");
        }
      } catch (error) {
        console.error("Package details error:", error);
        setError("Unable to load package details.");
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchPackageDetails();
    }
  }, [id]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#09090B]">
        <Loader2 className="animate-spin text-teal-500" size={40} />
      </div>
    );
  }

  if (error || !packageData) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#09090B] px-6 text-center">
        <h2 className="text-2xl font-bold text-white">
          Package Not Found
        </h2>

        <p className="mt-3 text-slate-400">
          {error || "This package does not exist."}
        </p>

        <Link
          href="/packages"
          className="mt-6 rounded-lg bg-teal-600 px-6 py-3 font-semibold text-white hover:bg-teal-700"
        >
          Back to Packages
        </Link>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#09090B] px-6 py-16">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/packages"
          className="mb-8 inline-flex items-center gap-2 text-slate-400 transition hover:text-teal-400"
        >
          <ArrowLeft size={18} />
          Back to Packages
        </Link>

        <div className="grid gap-10 lg:grid-cols-2">
          {/* Package Image */}
          <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900">
            {packageData.image ? (
              <img
                src={packageData.image}
                alt={packageData.name}
                className="h-[400px] w-full object-cover"
              />
            ) : (
              <div className="flex h-[400px] items-center justify-center text-slate-400">
                Package Image Not Available
              </div>
            )}
          </div>

          {/* Package Information */}
          <div>
            <span
              className={`inline-block rounded-full px-4 py-2 text-sm font-semibold ${
                packageData.isAvailable
                  ? "bg-teal-500/10 text-teal-400"
                  : "bg-red-500/10 text-red-400"
              }`}
            >
              {packageData.isAvailable ? "Available" : "Unavailable"}
            </span>

            <h1 className="mt-5 text-3xl font-bold text-white sm:text-4xl">
              {packageData.name}
            </h1>

            <p className="mt-5 leading-7 text-slate-400">
              {packageData.description}
            </p>

            {/* Price and Guest Information */}
            <div className="mt-8 rounded-xl border border-zinc-800 bg-zinc-900 p-6">
              <p className="text-sm text-slate-400">Price Per Person</p>

              <p className="mt-2 text-3xl font-bold text-teal-400">
                ৳{packageData.pricePerPerson}
              </p>

              <div className="mt-6 flex items-center gap-3 text-slate-300">
                <Users className="text-teal-500" size={21} />

                <span>
                  {packageData.minGuests} - {packageData.maxGuests} Guests
                </span>
              </div>
            </div>

            {/* Menu Items */}
            <div className="mt-8">
              <h2 className="text-xl font-bold text-white">
                Included Menu Items
              </h2>

              {packageData.menuItems?.length > 0 ? (
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {packageData.menuItems.map((item, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-2 text-slate-300"
                    >
                      <CheckCircle2 size={18} className="text-teal-500" />
                      {item}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-3 text-sm text-slate-400">
                  Menu information is not available.
                </p>
              )}
            </div>

            {/* Booking Button */}
            <Link
              href={`/booking/${packageData._id}`}
              className={`mt-9 flex w-full items-center justify-center gap-2 rounded-xl px-6 py-4 font-semibold text-white transition ${
                packageData.isAvailable
                  ? "bg-teal-600 hover:bg-teal-700"
                  : "pointer-events-none bg-zinc-700 opacity-50"
              }`}
            >
              <CalendarDays size={20} />
              Book This Package
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}