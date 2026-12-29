
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Users, Loader2 } from "lucide-react";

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

const FeaturedPackages = () => {
  const [packages, setPackages] = useState<CateringPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPackages = async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/packages`
        );

        if (!response.ok) {
          throw new Error("Failed to fetch packages");
        }

        const result = await response.json();

        if (result.success) {
          setPackages(result.data.slice(0, 4));
        } else {
          throw new Error("Unable to retrieve packages");
        }
      } catch (error) {
        console.error("Package fetching error:", error);
        setError("Unable to load catering packages.");
      } finally {
        setLoading(false);
      }
    };

    fetchPackages();
  }, []);

  return (
    <section className="bg-[#09090B] px-6 py-20">
      <div className="mx-auto max-w-7xl">
        {/* Section Heading */}
        <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-semibold text-teal-500">
              OUR CATERING SERVICES
            </p>

            <h2 className="mt-3 text-3xl font-bold text-white sm:text-4xl">
              Featured Packages
            </h2>

            <p className="mt-3 text-slate-400">
              Explore our available catering packages.
            </p>
          </div>

          <Link
            href="/packages"
            className="flex items-center gap-2 font-semibold text-teal-400 hover:text-teal-300"
          >
            View All Packages
            <ArrowRight size={18} />
          </Link>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex justify-center py-16">
            <Loader2 className="animate-spin text-teal-500" size={35} />
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <p className="py-10 text-center text-red-400">{error}</p>
        )}

        {/* Empty State */}
        {!loading && !error && packages.length === 0 && (
          <p className="py-16 text-center text-slate-400">
            No catering packages are available right now.
          </p>
        )}

        {/* Package Cards */}
        {!loading && !error && packages.length > 0 && (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {packages.map((pkg) => (
              <div
                key={pkg._id}
                className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900 transition hover:-translate-y-1 hover:border-teal-600"
              >
                {pkg.image ? (
                  <img
                    src={pkg.image}
                    alt={pkg.name}
                    className="h-52 w-full object-cover"
                  />
                ) : (
                  <div className="flex h-52 items-center justify-center bg-zinc-800 text-sm text-zinc-400">
                    Package Image Not Available
                  </div>
                )}

                <div className="p-5">
                  <h3 className="text-lg font-bold text-white">
                    {pkg.name}
                  </h3>

                  <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-400">
                    {pkg.description}
                  </p>

                  <div className="mt-5">
                    <p className="text-xl font-bold text-teal-400">
                      ৳{pkg.pricePerPerson}
                      <span className="text-sm font-normal text-slate-400">
                        {" "}/ person
                      </span>
                    </p>

                    <p className="mt-3 flex items-center gap-2 text-sm text-slate-400">
                      <Users size={17} />
                      Minimum {pkg.minGuests} guests
                    </p>
                  </div>

                  <Link
                    href={`/packages/${pkg._id}`}
                    className="mt-5 block rounded-lg bg-teal-600 px-4 py-3 text-center font-semibold text-white transition hover:bg-teal-700"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default FeaturedPackages;
