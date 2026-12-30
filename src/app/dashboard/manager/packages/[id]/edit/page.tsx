"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import ManagerPackageForm from "@/components/dashboard/manager/ManagerPackageForm";
import {
  getErrorMessage,
  getManagerPackages,
} from "@/components/dashboard/manager/api";
import type { ManagerPackage } from "@/components/dashboard/manager/types";
import {
  BackLink,
  ErrorState,
  LoadingState,
  PageHeader,
} from "@/components/dashboard/manager/ui";

export default function EditManagerPackagePage() {
  const params = useParams();
  const id = String(params.id || "");

  const [pkg, setPkg] = useState<ManagerPackage | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadPackage = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const packages = await getManagerPackages();
      const found = packages.find((item) => String(item._id) === id);

      if (!found) {
        setPkg(null);
        setError(
          "Package not found or you do not have permission to edit it."
        );
        return;
      }

      setPkg(found);
    } catch (err) {
      console.error("Edit package load error:", err);
      setPkg(null);
      setError(
        getErrorMessage(err, "Unable to load package details. Please try again.")
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const packages = await getManagerPackages();

        if (cancelled) return;

        const found = packages.find((item) => String(item._id) === id);

        if (!found) {
          setPkg(null);
          setError(
            "Package not found or you do not have permission to edit it."
          );
          return;
        }

        setPkg(found);
      } catch (err) {
        console.error("Edit package load error:", err);

        if (!cancelled) {
          setPkg(null);
          setError(
            getErrorMessage(
              err,
              "Unable to load package details. Please try again."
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
  }, [id]);

  return (
    <DashboardLayout role="CateringManager">
      <div className="mx-auto max-w-4xl space-y-8">
        <BackLink href="/dashboard/manager/packages">
          Back to My Packages
        </BackLink>

        <PageHeader
          title="Edit Package"
          description="Update your package details, pricing, menu items and availability."
        />

        {loading ? (
          <LoadingState />
        ) : error ? (
          <ErrorState message={error} onRetry={loadPackage} />
        ) : pkg ? (
          <ManagerPackageForm
            mode="edit"
            packageId={pkg._id}
            initialData={pkg}
          />
        ) : null}
      </div>
    </DashboardLayout>
  );
}
