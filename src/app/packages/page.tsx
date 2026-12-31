"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  getFriendlyErrorMessage,
  parseJsonSafely,
  sanitizeApiMessage,
} from "@/lib/api-error";

import {
  ArrowRight,
  RefreshCw,
  Users,
  Loader2,
  Search,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";

interface CateringPackage {
  _id: string;
  name: string;
  description: string;
  image?: string;
  categoryId?: string;
  pricePerPerson: number;
  minGuests: number;
  maxGuests: number;
  isAvailable: boolean;
}

interface Category {
  _id: string;
  name: string;
}

interface Pagination {
  currentPage: number;
  totalPages: number;
  totalPackages: number;
  limit: number;
}

export default function PackagesPage() {
  const [packages, setPackages] = useState<CateringPackage[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Search and Filter States
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState("newest");

  // Pagination State
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<Pagination>({
    currentPage: 1,
    totalPages: 0,
    totalPackages: 0,
    limit: 9,
  });

  const [retryCount, setRetryCount] = useState(0);

  // Fetch Categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/category`,
          { cache: "no-store" }
        );

        const result = await parseJsonSafely<{
          success?: boolean;
          data?: Category[];
        }>(response);

        if (response.ok && result?.success && Array.isArray(result.data)) {
          setCategories(result.data);
        }
      } catch (error) {
        console.error("Category fetching error:", error);
      }
    };

    void fetchCategories();
  }, []);

  // Fetch Packages with Search, Filters, Sorting and Pagination
  const fetchPackages = useCallback(
    async (signal: AbortSignal) => {
      try {
        setLoading(true);
        setError("");

        const queryParams = new URLSearchParams();

        if (search.trim()) {
          queryParams.set("search", search.trim());
        }

        if (categoryId) {
          queryParams.set("categoryId", categoryId);
        }

        if (minPrice !== "") {
          queryParams.set("minPrice", minPrice);
        }

        if (maxPrice !== "") {
          queryParams.set("maxPrice", maxPrice);
        }

        queryParams.set("sort", sort);
        queryParams.set("page", String(page));
        queryParams.set("limit", "9");

        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/packages?${queryParams.toString()}`,
          {
            cache: "no-store",
            signal,
          }
        );

        const result = await parseJsonSafely<{
          success?: boolean;
          data?: CateringPackage[];
          pagination?: Pagination;
          message?: string;
        }>(response);

        if (
          !response.ok ||
          !result?.success ||
          !Array.isArray(result.data)
        ) {
          throw new Error(
            sanitizeApiMessage(result?.message, response.status) ||
              "Unable to retrieve packages."
          );
        }

        setPackages(result.data);

        setPagination(
          result.pagination || {
            currentPage: page,
            totalPages: 0,
            totalPackages: result.data.length,
            limit: 9,
          }
        );
      } catch (fetchError) {
        if (
          fetchError instanceof Error &&
          fetchError.name === "AbortError"
        ) {
          return;
        }

        console.error("Package fetching error:", fetchError);

        setError(
          getFriendlyErrorMessage(
            fetchError,
            "Unable to load catering packages. Please try again."
          )
        );

        setPackages([]);
      } finally {
        if (!signal.aborted) {
          setLoading(false);
        }
      }
    },
    [search, categoryId, minPrice, maxPrice, sort, page]
  );

  // Fetch whenever search/filter/sort/page changes
  useEffect(() => {
    const controller = new AbortController();

    const timeoutId = window.setTimeout(() => {
      void fetchPackages(controller.signal);
    }, 400);

    return () => {
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [fetchPackages, retryCount]);

  // Reset page when filters change
  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleCategoryChange = (value: string) => {
    setCategoryId(value);
    setPage(1);
  };

  const handleMinPriceChange = (value: string) => {
    setMinPrice(value);
    setPage(1);
  };

  const handleMaxPriceChange = (value: string) => {
    setMaxPrice(value);
    setPage(1);
  };

  const handleSortChange = (value: string) => {
    setSort(value);
    setPage(1);
  };

  
  const handleResetFilters = () => {
    setSearch("");
    setCategoryId("");
    setMinPrice("");
    setMaxPrice("");
    setSort("newest");
    setPage(1);
  };


  const handleRetryFetchPackages = () => {
    setError("");
    setRetryCount((previous) => previous + 1);
  };

  const hasActiveFilters =
    search.trim() !== "" ||
    categoryId !== "" ||
    minPrice !== "" ||
    maxPrice !== "" ||
    sort !== "newest";

  const invalidPriceRange =
    minPrice !== "" &&
    maxPrice !== "" &&
    Number(minPrice) > Number(maxPrice);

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
]
        <div className="mb-10 rounded-2xl border border-zinc-800 bg-zinc-900 p-5 sm:p-6">

          <div className="mb-5 flex items-center gap-2">
            <SlidersHorizontal className="text-teal-500" size={20} />

            <h2 className="text-lg font-semibold text-white">
              Search & Filter Packages
            </h2>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">

            {/* Search */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Search Package
              </label>

              <div className="relative">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                />

                <input
                  type="text"
                  placeholder="Search by package name..."
                  value={search}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-800 py-3 pl-10 pr-4 text-white outline-none transition placeholder:text-slate-500 focus:border-teal-500"
                />
              </div>
            </div>

            {/* Category Filter */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Category
              </label>

              <select
                value={categoryId}
                onChange={(e) => handleCategoryChange(e.target.value)}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-3 text-white outline-none focus:border-teal-500"
              >
                <option value="">All Categories</option>

                {categories.map((category) => (
                  <option key={category._id} value={category._id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Sorting */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Sort By
              </label>

              <select
                value={sort}
                onChange={(e) => handleSortChange(e.target.value)}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-3 text-white outline-none focus:border-teal-500"
              >
                <option value="newest">Newest First</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
              </select>
            </div>

            {/* Minimum Price */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Minimum Price (৳)
              </label>

              <input
                type="number"
                min="0"
                placeholder="Minimum price"
                value={minPrice}
                onChange={(e) => handleMinPriceChange(e.target.value)}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-3 text-white outline-none placeholder:text-slate-500 focus:border-teal-500"
              />
            </div>

            {/* Maximum Price */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Maximum Price (৳)
              </label>

              <input
                type="number"
                min="0"
                placeholder="Maximum price"
                value={maxPrice}
                onChange={(e) => handleMaxPriceChange(e.target.value)}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-3 text-white outline-none placeholder:text-slate-500 focus:border-teal-500"
              />
            </div>

            {/* Reset Button */}
            <div className="flex items-end">
              <button
                type="button"
                onClick={handleResetFilters}
                disabled={!hasActiveFilters}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-zinc-700 px-4 py-3 font-medium text-slate-300 transition hover:border-teal-500 hover:text-teal-400 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <X size={17} />
                Reset Filters
              </button>
            </div>

          </div>

          {invalidPriceRange && (
            <p className="mt-4 text-sm text-red-400">
              Minimum price cannot be greater than maximum price.
            </p>
          )}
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

        {/* Invalid Price Range */}
        {!loading && !error && invalidPriceRange && (
          <p className="py-16 text-center text-slate-400">
            Please enter a valid price range.
          </p>
        )}

        {/* Empty State */}
        {!loading &&
          !error &&
          !invalidPriceRange &&
          packages.length === 0 && (
            <div className="py-16 text-center">
              <p className="text-lg text-slate-400">
                No catering packages found.
              </p>

              <p className="mt-2 text-sm text-slate-500">
                Try changing your search or filter options.
              </p>

              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-5 rounded-lg bg-teal-600 px-5 py-2.5 font-medium text-white transition hover:bg-teal-700"
              >
                Clear All Filters
              </button>
            </div>
          )}

        {!loading &&
          !error &&
          !invalidPriceRange &&
          packages.length > 0 && (
            <>
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-slate-400">
                  Showing {packages.length} of{" "}
                  {pagination.totalPackages} catering packages
                </p>

                <p className="text-sm text-slate-500">
                  Page {pagination.currentPage} of{" "}
                  {Math.max(pagination.totalPages, 1)}
                </p>
              </div>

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

              {pagination.totalPages > 1 && (
                <div className="mt-12 flex flex-wrap items-center justify-center gap-4">

                  <button
                    type="button"
                    onClick={() => setPage((previous) => previous - 1)}
                    disabled={page <= 1 || loading}
                    className="inline-flex items-center gap-2 rounded-lg border border-zinc-700 px-5 py-3 font-medium text-slate-300 transition hover:border-teal-500 hover:text-teal-400 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft size={18} />
                    Previous
                  </button>

                  <span className="text-sm text-slate-400">
                    Page {pagination.currentPage} /{" "}
                    {pagination.totalPages}
                  </span>

                  <button
                    type="button"
                    onClick={() => setPage((previous) => previous + 1)}
                    disabled={
                      page >= pagination.totalPages || loading
                    }
                    className="inline-flex items-center gap-2 rounded-lg border border-zinc-700 px-5 py-3 font-medium text-slate-300 transition hover:border-teal-500 hover:text-teal-400 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                    <ChevronRight size={18} />
                  </button>

                </div>
              )}
            </>
          )}
      </div>
    </main>
  );
}