"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import {
  deleteManagerPackage,
  getErrorMessage,
  getManagerPackages,
  updateManagerPackage,
} from "@/components/dashboard/manager/api";
import type { ManagerPackage, NoticeMessage } from "@/components/dashboard/manager/types";
import {
  consumeFlashNotice,
  formatCurrency,
  packageToPayload,
} from "@/components/dashboard/manager/utils";
import {
  EmptyState,
  ErrorState,
  LoadingState,
  NoticeBanner,
  PageHeader,
} from "@/components/dashboard/manager/ui";
import {
  CheckCircle2,
  ImageOff,
  Loader2,
  Package,
  Pencil,
  Plus,
  Power,
  Trash2,
  Users,
} from "lucide-react";

export default function ManagerPackagesPage() {
  const [packages, setPackages] = useState<ManagerPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState<NoticeMessage | null>(null);
  const [action, setAction] = useState<{
    id: string;
    type: "delete" | "toggle";
  } | null>(null);

  const fetchPackages = useCallback(async (silent = false) => {
    if (!silent) {
      setLoading(true);
      setError("");
    }

    try {
      const data = await getManagerPackages();
      setPackages(data);
    } catch (err) {
      console.error("Manager packages error:", err);

      if (silent) {
        setNotice({
          type: "error",
          message: getErrorMessage(err, "Unable to refresh packages."),
        });
      } else {
        setError(
          getErrorMessage(
            err,
            "Unable to load your packages. Please try again."
          )
        );
      }
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const data = await getManagerPackages();

        if (cancelled) return;

        setPackages(data);

        const flash = consumeFlashNotice();
        if (flash) {
          setNotice(flash);
          if (flash.type === "success") {
            toast.success(flash.message);
          } else {
            toast.error(flash.message);
          }
        }
      } catch (err) {
        console.error("Manager packages error:", err);

        if (!cancelled) {
          setError(
            getErrorMessage(
              err,
              "Unable to load your packages. Please try again."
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

  const handleToggleAvailability = async (pkg: ManagerPackage) => {
    setNotice(null);
    setAction({ id: pkg._id, type: "toggle" });

    try {
      await updateManagerPackage(pkg._id, {
        ...packageToPayload(pkg),
        isAvailable: !pkg.isAvailable,
      });

      const successMessage = pkg.isAvailable
        ? `"${pkg.name}" is now unavailable for booking.`
        : `"${pkg.name}" is now available for booking.`;

      setNotice({ type: "success", message: successMessage });
      toast.success(successMessage);

      await fetchPackages(true);
    } catch (err) {
      console.error("Toggle availability error:", err);
      const message = getErrorMessage(
        err,
        "Unable to change package availability."
      );
      setNotice({ type: "error", message });
      toast.error(message);
    } finally {
      setAction(null);
    }
  };

  const handleDelete = async (pkg: ManagerPackage) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${pkg.name}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    setNotice(null);
    setAction({ id: pkg._id, type: "delete" });

    try {
      await deleteManagerPackage(pkg._id);
      setNotice({
        type: "success",
        message: "Package deleted successfully!",
      });
      toast.success("Package deleted successfully!");
      await fetchPackages(true);
    } catch (err) {
      console.error("Delete package error:", err);
      const message = getErrorMessage(err, "Unable to delete package.");
      setNotice({ type: "error", message });
      toast.error(message);
    } finally {
      setAction(null);
    }
  };

  return (
    <DashboardLayout role="CateringManager">
      <div className="space-y-8">
        <PageHeader
          title="My Packages"
          description="Manage the catering packages you offer, including pricing, menus and availability."
          action={
            <Link
              href="/dashboard/manager/packages/create"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-teal-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-700"
            >
              <Plus size={18} />
              Create Package
            </Link>
          }
        />

        {notice ? (
          <NoticeBanner notice={notice} onClose={() => setNotice(null)} />
        ) : null}

        {loading ? (
          <LoadingState />
        ) : error ? (
          <ErrorState message={error} onRetry={() => fetchPackages()} />
        ) : packages.length === 0 ? (
          <EmptyState
            icon={<Package size={48} />}
            title="No Packages Yet"
            description="You haven't created any catering packages yet. Create your first package to start receiving bookings."
            action={
              <Link
                href="/dashboard/manager/packages/create"
                className="inline-flex items-center gap-2 rounded-lg bg-teal-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-700"
              >
                <Plus size={17} />
                Create Package
              </Link>
            }
          />
        ) : (
          <div className="grid gap-5 xl:grid-cols-2">
            {packages.map((pkg) => {
              const toggling =
                action?.id === pkg._id && action.type === "toggle";
              const deleting =
                action?.id === pkg._id && action.type === "delete";
              const busy =
                action?.id === pkg._id;

              return (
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

                    {Array.isArray(pkg.menuItems) && pkg.menuItems.length > 0 ? (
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

                    <div className="mt-6 space-y-2 border-t border-zinc-800 pt-5">
                      <div className="grid gap-2 sm:grid-cols-2">
                        <button
                          type="button"
                          onClick={() => handleToggleAvailability(pkg)}
                          disabled={busy}
                          className={`flex items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                            pkg.isAvailable
                              ? "border-yellow-500/30 text-yellow-400 hover:bg-yellow-500/10"
                              : "border-teal-500/40 text-teal-400 hover:bg-teal-500/10"
                          }`}
                        >
                          {toggling ? (
                            <Loader2
                              size={17}
                              className="animate-spin"
                            />
                          ) : (
                            <Power size={17} />
                          )}
                          {pkg.isAvailable
                            ? "Mark Unavailable"
                            : "Mark Available"}
                        </button>

                        <Link
                          href={`/dashboard/manager/packages/${pkg._id}/edit`}
                          className="flex items-center justify-center gap-2 rounded-lg border border-teal-500/40 px-4 py-2.5 text-sm font-semibold text-teal-400 transition hover:bg-teal-500/10"
                        >
                          <Pencil size={17} />
                          Edit Package
                        </Link>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleDelete(pkg)}
                        disabled={busy}
                        className="flex w-full items-center justify-center gap-2 rounded-lg border border-red-500/30 px-4 py-2.5 text-sm font-semibold text-red-400 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {deleting ? (
                          <>
                            <Loader2 size={17} className="animate-spin" />
                            Deleting...
                          </>
                        ) : (
                          <>
                            <Trash2 size={17} />
                            Delete Package
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
