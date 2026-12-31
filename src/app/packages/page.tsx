"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  getFriendlyErrorMessage,
  parseJsonSafely,
  sanitizeApiMessage,
} from "@/lib/api-error";
import { ArrowRight, RefreshCw, Users, Loader2 } from "lucide-react";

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

export default function PackagesPage() {
  const [packages, setPackages] = useState<CateringPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchPackages = useCallback(async () => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/packages`,
        { cache: "no-store" }
      );

      const result = await parseJsonSafely<{
        success?: boolean;
        data?: CateringPackage[];
        message?: string;
      }>(response);

      if (!response.ok || !result?.success || !Array.isArray(result.data)) {
        throw new Error(
          sanitizeApiMessage(result?.message, response.status) ||
            "Unable to retrieve packages."
        );
      }

      setPackages(result.data);
    } catch (fetchError) {
      console.error("Package fetching error:", fetchError);
      setError(
        getFriendlyErrorMessage(
          fetchError,
          "Unable to load catering packages. Please try again."
        )
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void fetchPackages();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [fetchPackages]);

  const handleRetryFetchPackages = () => {
    setLoading(true);
    setError("");
    fetchPackages();
  };

  return (
    <main className="min-h-screen bg-[#09090B] px-6 py-16">
      <div className="mx-auto max-w-7xl">

        {/* Page Heading */}
        <div className="mb-12 text-center">
          <p className="font-semibold tracking-widest text-teal-500">
            EXPLORE OUR SERVICES
          </p>

          <h1 className="mt-3 text-3xl font-bold text-white sm:text-5xl">
            Our Catering Packages
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-slate-400">
            Discover the perfect catering package for your special event.
            From weddings to corporate events, we have something for everyone.
          </p>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex justify-center py-20">
            <Loader2 className="animate-spin text-teal-500" size={40} />
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="mx-auto max-w-md rounded-xl border border-red-500/20 bg-red-500/10 p-6 text-center">
            <p className="text-red-400">{error}</p>
            <button
              type="button"
              onClick={handleRetryFetchPackages}
              className="mt-4 inline-flex items-center gap-2 rounded-lg border border-red-500/30 px-4 py-2 text-sm font-medium text-red-400 transition hover:bg-red-500/10"
            >
              <RefreshCw size={16} />
              Try Again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && packages.length === 0 && (
          <p className="py-16 text-center text-slate-400">
            No catering packages are available right now.
          </p>
        )}

        {/* Package Cards */}
        {!loading && !error && packages.length > 0 && (
          <>
            <p className="mb-6 text-sm text-slate-400">
              Showing {packages.length} catering packages
            </p>

            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {packages.map((pkg) => (
                <div
                  key={pkg._id}
                  className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900 transition duration-300 hover:-translate-y-1 hover:border-teal-600"
                >
                  {/* Package Image */}
                  {pkg.image ? (
                    <img
                      src={pkg.image}
                      alt={pkg.name}
                      className="h-56 w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-56 items-center justify-center bg-zinc-800 text-sm text-zinc-400">
                      Package Image Not Available
                    </div>
                  )}

                  <div className="p-6">
                    <h2 className="break-words text-xl font-bold text-white">
                      {pkg.name}
                    </h2>

                    <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-400">
                      {pkg.description}
                    </p>

                    <div className="mt-5">
                      <p className="text-2xl font-bold text-teal-400">
                        ৳{pkg.pricePerPerson}
                        <span className="text-sm font-normal text-slate-400">
                          {" "}/ person
                        </span>
                      </p>

                      <p className="mt-3 flex items-center gap-2 text-sm text-slate-400">
                        <Users size={17} />
                        {pkg.minGuests} - {pkg.maxGuests} guests
                      </p>
                    </div>

                    <Link
                      href={`/packages/${pkg._id}`}
                      className="mt-6 flex items-center justify-center gap-2 rounded-lg bg-teal-600 px-4 py-3 font-semibold text-white transition hover:bg-teal-700"
                    >
                      View Details
                      <ArrowRight size={18} />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}