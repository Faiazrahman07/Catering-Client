"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import {
  getAdminCategories,
  getAdminManagers,
  getAllPlatformPackages,
} from "@/components/dashboard/admin/api";
import type {
  AdminCategory,
  AdminPackage,
  AdminUser,
} from "@/components/dashboard/admin/types";
import {
  formatCurrency,
  formatDate,
  formatDateTime,
  getDisplayName,
  getErrorMessage,
} from "@/components/dashboard/admin/utils";
import {
  AdminModal,
  InfoBanner,
  SearchField,
  adminLabelClass,
  adminSelectClass,
} from "@/components/dashboard/admin/ui";
import {
  EmptyState,
  ErrorState,
  InfoItem,
  LoadingState,
  PageHeader,
} from "@/components/dashboard/manager/ui";
import {
  CalendarDays,
  CheckCircle2,
  CreditCard,
  Eye,
  Filter,
  Folder,
  Hash,
  ImageOff,
  Package,
  UserCircle,
  Users,
} from "lucide-react";

type AvailabilityFilter = "All" | "Available" | "Unavailable";

export default function AdminPackagesPage() {
  const [packages, setPackages] = useState<AdminPackage[]>([]);
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [managers, setManagers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [managerFilter, setManagerFilter] = useState("All");
  const [availabilityFilter, setAvailabilityFilter] =
    useState<AvailabilityFilter>("All");

  const [selectedPackage, setSelectedPackage] = useState<AdminPackage | null>(
    null
  );

  const fetchPackageData = useCallback(
    async (silent = false): Promise<boolean> => {
      if (!silent) {
        setLoading(true);
        setError("");
      }

      try {
        const [categoriesData, managersData] = await Promise.all([
          getAdminCategories(),
          getAdminManagers(),
        ]);

        const packageData = await getAllPlatformPackages(managersData);

        setCategories(categoriesData);
        setManagers(managersData);
        setPackages(packageData);
        return true;
      } catch (err) {
        console.error("Admin packages error:", err);

        if (!silent) {
          setError(
            getErrorMessage(
              err,
              "Unable to load catering packages. Please try again."
            )
          );
        }

        return false;
      } finally {
        if (!silent) setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const [categoriesData, managersData] = await Promise.all([
          getAdminCategories(),
          getAdminManagers(),
        ]);

        const packageData = await getAllPlatformPackages(managersData);

        if (cancelled) return;

        setCategories(categoriesData);
        setManagers(managersData);
        setPackages(packageData);
      } catch (err) {
        console.error("Admin packages error:", err);

        if (!cancelled) {
          setError(
            getErrorMessage(
              err,
              "Unable to load catering packages. Please try again."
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

  const categoryMap = useMemo(() => {
    return new Map(
      categories.map((category) => [String(category._id), category.name])
    );
  }, [categories]);

  const managerMap = useMemo(() => {
    return new Map(
      managers.map((manager) => [
        String(manager._id),
        getDisplayName(manager),
      ])
    );
  }, [managers]);

  const getCategoryName = useCallback(
    (categoryId?: string): string => {
      if (!categoryId) return "Uncategorized";

      return (
        categoryMap.get(String(categoryId)) ||
        `Unknown category (${categoryId})`
      );
    },
    [categoryMap]
  );

  const getManagerName = useCallback(
    (managerId?: string): string => {
      if (!managerId) return "Unassigned manager";

      return (
        managerMap.get(String(managerId)) || `Unknown manager (${managerId})`
      );
    },
    [managerMap]
  );

  const categoryOptions = useMemo(() => {
    const options = new Map<string, string>();

    categories.forEach((category) => {
      options.set(String(category._id), category.name);
    });

    packages.forEach((pkg) => {
      const id = String(pkg.categoryId || "");
      if (id && !options.has(id)) {
        options.set(id, `Unknown category (${id})`);
      }
    });

    return Array.from(options.entries());
  }, [categories, packages]);

  const managerOptions = useMemo(() => {
    const options = new Map<string, string>();

    managers.forEach((manager) => {
      options.set(String(manager._id), getDisplayName(manager));
    });

    packages.forEach((pkg) => {
      const id = pkg.managerId ? String(pkg.managerId) : "";
      if (id && !options.has(id)) {
        options.set(id, `Unknown manager (${id})`);
      }
    });

    return Array.from(options.entries());
  }, [managers, packages]);

  const filteredPackages = useMemo(() => {
    const term = query.trim().toLowerCase();

    return packages.filter((pkg) => {
      if (
        categoryFilter !== "All" &&
        String(pkg.categoryId || "") !== categoryFilter
      ) {
        return false;
      }

      if (
        managerFilter !== "All" &&
        String(pkg.managerId || "") !== managerFilter
      ) {
        return false;
      }

      if (availabilityFilter === "Available" && !pkg.isAvailable) {
        return false;
      }

      if (availabilityFilter === "Unavailable" && pkg.isAvailable) {
        return false;
      }

      if (!term) return true;

      const haystack = [
        pkg.name,
        pkg.description,
        Array.isArray(pkg.menuItems) ? pkg.menuItems.join(" ") : "",
        getCategoryName(pkg.categoryId),
        getManagerName(pkg.managerId),
        pkg._id,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return haystack.includes(term);
    });
  }, [
    packages,
    query,
    categoryFilter,
    managerFilter,
    availabilityFilter,
    getCategoryName,
    getManagerName,
  ]);

  const hasActiveFilters =
    query.trim().length > 0 ||
    categoryFilter !== "All" ||
    managerFilter !== "All" ||
    availabilityFilter !== "All";

  const clearFilters = () => {
    setQuery("");
    setCategoryFilter("All");
    setManagerFilter("All");
    setAvailabilityFilter("All");
  };

  return (
    <DashboardLayout role="Admin">
      <div className="space-y-8">
        <PageHeader
          title="Manage Catering Packages"
          description="Browse all catering packages across the platform, search and filter them, and inspect full package details and menu items."
        />

        <InfoBanner title="Read-only package management">
          The existing backend restricts package updates, deletion, and
          availability changes to the owning CateringManager account; Admin
          requests to those endpoints are rejected. Packages are therefore
          displayed as read-only here, and no unsupported edit, delete, or
          visibility actions are shown. The list combines available platform
          packages with each registered manager&apos;s package list.
        </InfoBanner>

        {loading ? (
          <LoadingState />
        ) : error ? (
          <ErrorState message={error} onRetry={() => fetchPackageData()} />
        ) : packages.length === 0 ? (
          <EmptyState
            icon={<Package size={48} />}
            title="No Packages Found"
            description="No catering packages are exposed by the existing platform APIs yet."
          />
        ) : (
          <>
            {/* Search & Filters */}
            <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-5">
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                <div>
                  <label
                    htmlFor="package-search"
                    className={adminLabelClass}
                  >
                    Search packages
                  </label>
                  <SearchField
                    value={query}
                    onChange={setQuery}
                    placeholder="Name, description, menu, manager..."
                    ariaLabel="Search catering packages"
                  />
                </div>

                <div>
                  <label
                    htmlFor="package-category-filter"
                    className={adminLabelClass}
                  >
                    Category
                  </label>
                  <select
                    id="package-category-filter"
                    value={categoryFilter}
                    onChange={(event) =>
                      setCategoryFilter(event.target.value)
                    }
                    className={adminSelectClass}
                  >
                    <option value="All">All Categories</option>
                    {categoryOptions.map(([id, name]) => (
                      <option key={id} value={id}>
                        {name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="package-manager-filter"
                    className={adminLabelClass}
                  >
                    Manager
                  </label>
                  <select
                    id="package-manager-filter"
                    value={managerFilter}
                    onChange={(event) =>
                      setManagerFilter(event.target.value)
                    }
                    className={adminSelectClass}
                  >
                    <option value="All">All Managers</option>
                    {managerOptions.map(([id, name]) => (
                      <option key={id} value={id}>
                        {name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="package-availability-filter"
                    className={adminLabelClass}
                  >
                    Availability
                  </label>
                  <select
                    id="package-availability-filter"
                    value={availabilityFilter}
                    onChange={(event) =>
                      setAvailabilityFilter(
                        event.target.value as AvailabilityFilter
                      )
                    }
                    className={adminSelectClass}
                  >
                    <option value="All">All Availability</option>
                    <option value="Available">Available</option>
                    <option value="Unavailable">Unavailable</option>
                  </select>
                </div>
              </div>

              <div className="mt-4 flex flex-col justify-between gap-3 border-t border-zinc-800 pt-4 sm:flex-row sm:items-center">
                <p className="text-sm text-slate-400">
                  Showing {filteredPackages.length} of {packages.length}{" "}
                  package{packages.length === 1 ? "" : "s"}.
                </p>

                {hasActiveFilters ? (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="inline-flex w-fit items-center gap-2 rounded-lg border border-zinc-700 px-3 py-2 text-xs font-semibold text-slate-300 transition hover:border-teal-500/40 hover:text-teal-400"
                  >
                    Clear Filters
                  </button>
                ) : null}
              </div>
            </div>

            {filteredPackages.length === 0 ? (
              <EmptyState
                compact
                icon={<Filter size={42} />}
                title="No Matching Packages"
                description="No catering package matches the current search and filter selections."
                action={
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="rounded-lg border border-teal-500/40 px-4 py-2 text-sm font-semibold text-teal-400 transition hover:bg-teal-500/10"
                  >
                    Clear Filters
                  </button>
                }
              />
            ) : (
              <div className="grid gap-5 xl:grid-cols-2">
                {filteredPackages.map((pkg) => (
                  <div
                    key={pkg._id}
                    className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900 transition hover:border-teal-500/40"
                  >
                    {pkg.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={pkg.image}
                        alt={pkg.name}
                        className="h-48 w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-48 w-full flex-col items-center justify-center gap-2 bg-zinc-800 text-slate-500">
                        <ImageOff size={32} />
                        <span className="text-sm">
                          Package Image Not Available
                        </span>
                      </div>
                    )}

                    <div className="p-6">
                      <div className="flex items-start justify-between gap-3">
                        <h2 className="min-w-0 break-words text-xl font-bold text-white">
                          {pkg.name}
                        </h2>

                        <span
                          className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold ${
                            pkg.isAvailable
                              ? "bg-teal-500/10 text-teal-400"
                              : "bg-red-500/10 text-red-400"
                          }`}
                        >
                          {pkg.isAvailable ? "Available" : "Unavailable"}
                        </span>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-slate-400">
                        <span>
                          Category:{" "}
                          <span className="text-slate-300">
                            {getCategoryName(pkg.categoryId)}
                          </span>
                        </span>
                        <span>
                          Manager:{" "}
                          <span className="text-slate-300">
                            {getManagerName(pkg.managerId)}
                          </span>
                        </span>
                      </div>

                      <p className="mt-3 text-sm leading-6 text-slate-400">
                        {pkg.description}
                      </p>

                      <div className="mt-5 grid gap-3 sm:grid-cols-2">
                        <div className="rounded-lg border border-zinc-800 bg-zinc-950/60 p-3">
                          <p className="text-xs text-slate-500">
                            Price Per Person
                          </p>
                          <p className="mt-1 text-lg font-bold text-teal-400">
                            {formatCurrency(pkg.pricePerPerson)}
                          </p>
                        </div>

                        <div className="rounded-lg border border-zinc-800 bg-zinc-950/60 p-3">
                          <p className="flex items-center gap-1.5 text-xs text-slate-500">
                            <Users size={14} />
                            Guest Range
                          </p>
                          <p className="mt-1 text-sm font-semibold text-white">
                            {pkg.minGuests} - {pkg.maxGuests} guests
                          </p>
                        </div>
                      </div>

                      {Array.isArray(pkg.menuItems) &&
                      pkg.menuItems.length > 0 ? (
                        <div className="mt-5">
                          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                            Menu Items ({pkg.menuItems.length})
                          </p>

                          <div className="mt-3 grid gap-2 sm:grid-cols-2">
                            {pkg.menuItems.slice(0, 6).map((item, index) => (
                              <div
                                key={`${pkg._id}-menu-${index}`}
                                className="flex items-start gap-2 text-sm text-slate-300"
                              >
                                <CheckCircle2
                                  size={15}
                                  className="mt-0.5 shrink-0 text-teal-500"
                                />
                                <span className="break-words">{item}</span>
                              </div>
                            ))}
                          </div>

                          {pkg.menuItems.length > 6 ? (
                            <p className="mt-3 text-xs text-slate-500">
                              +{pkg.menuItems.length - 6} more menu items
                            </p>
                          ) : null}
                        </div>
                      ) : (
                        <p className="mt-5 text-sm text-slate-500">
                          No menu items added.
                        </p>
                      )}

                      <div className="mt-6 border-t border-zinc-800 pt-5">
                        <button
                          type="button"
                          onClick={() => setSelectedPackage(pkg)}
                          className="flex w-full items-center justify-center gap-2 rounded-lg border border-teal-500/40 px-4 py-2.5 text-sm font-semibold text-teal-400 transition hover:bg-teal-500/10"
                        >
                          <Eye size={17} />
                          View Full Details
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* Package Details Modal */}
        <AdminModal
          open={Boolean(selectedPackage)}
          onClose={() => setSelectedPackage(null)}
          title={selectedPackage?.name || "Package Details"}
          description="Complete catering package information."
          size="xl"
          footer={
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedPackage(null)}
                className="rounded-lg border border-zinc-700 px-5 py-2.5 text-sm font-semibold text-slate-300 transition hover:border-zinc-500 hover:text-white"
              >
                Close
              </button>
            </div>
          }
        >
          {selectedPackage ? (
            <div className="space-y-6">
              {selectedPackage.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={selectedPackage.image}
                  alt={selectedPackage.name}
                  className="h-56 w-full rounded-xl border border-zinc-800 object-cover"
                />
              ) : (
                <div className="flex h-56 w-full flex-col items-center justify-center gap-2 rounded-xl border border-zinc-800 bg-zinc-950 text-slate-600">
                  <ImageOff size={36} />
                  <span className="text-sm">Package Image Not Available</span>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3">
                <span
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                    selectedPackage.isAvailable
                      ? "bg-teal-500/10 text-teal-400"
                      : "bg-red-500/10 text-red-400"
                  }`}
                >
                  {selectedPackage.isAvailable ? "Available" : "Unavailable"}
                </span>

                <span className="text-xs text-slate-500">
                  Created {formatDate(selectedPackage.createdAt)}
                </span>
              </div>

              <p className="whitespace-pre-wrap break-words text-sm leading-6 text-slate-300">
                {selectedPackage.description}
              </p>

              <div className="grid gap-5 rounded-xl border border-zinc-800 bg-zinc-950/60 p-5 sm:grid-cols-2">
                <InfoItem
                  icon={<CreditCard size={18} />}
                  label="Price Per Person"
                  value={formatCurrency(selectedPackage.pricePerPerson)}
                />

                <InfoItem
                  icon={<Users size={18} />}
                  label="Guest Range"
                  value={`${selectedPackage.minGuests} - ${selectedPackage.maxGuests} guests`}
                />

                <InfoItem
                  icon={<Folder size={18} />}
                  label="Category"
                  value={getCategoryName(selectedPackage.categoryId)}
                />

                <InfoItem
                  icon={<UserCircle size={18} />}
                  label="Catering Manager"
                  value={getManagerName(selectedPackage.managerId)}
                />

                <InfoItem
                  icon={<CheckCircle2 size={18} />}
                  label="Visibility"
                  value={
                    selectedPackage.isAvailable
                      ? "Available for booking"
                      : "Unavailable for booking"
                  }
                />

                <InfoItem
                  icon={<CalendarDays size={18} />}
                  label="Last Updated"
                  value={formatDateTime(
                    selectedPackage.updatedAt || selectedPackage.createdAt
                  )}
                />

                <InfoItem
                  icon={<Hash size={18} />}
                  label="Package ID"
                  value={String(selectedPackage._id)}
                  breakAll
                />

                <InfoItem
                  icon={<Hash size={18} />}
                  label="Manager ID"
                  value={
                    selectedPackage.managerId
                      ? String(selectedPackage.managerId)
                      : "Not assigned"
                  }
                  breakAll
                />
              </div>

              <div>
                <h3 className="text-base font-semibold text-white">
                  Included Menu Items
                </h3>

                {Array.isArray(selectedPackage.menuItems) &&
                selectedPackage.menuItems.length > 0 ? (
                  <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                    {selectedPackage.menuItems.map((item, index) => (
                      <div
                        key={`${selectedPackage._id}-full-menu-${index}`}
                        className="flex items-start gap-2.5 rounded-lg border border-zinc-800 bg-zinc-950/60 p-3 text-sm text-slate-300"
                      >
                        <CheckCircle2
                          size={16}
                          className="mt-0.5 shrink-0 text-teal-500"
                        />
                        <span className="break-words">{item}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-3 text-sm text-slate-500">
                    No menu items are listed for this package.
                  </p>
                )}
              </div>
            </div>
          ) : null}
        </AdminModal>
      </div>
    </DashboardLayout>
  );
}
