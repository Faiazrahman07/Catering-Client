"use client";

import DashboardLayout from "@/components/dashboard/DashboardLayout";
import ManagerPackageForm from "@/components/dashboard/manager/ManagerPackageForm";
import { BackLink, PageHeader } from "@/components/dashboard/manager/ui";

export default function CreateManagerPackagePage() {
  return (
    <DashboardLayout role="CateringManager">
      <div className="mx-auto max-w-4xl space-y-8">
        <BackLink href="/dashboard/manager/packages">
          Back to My Packages
        </BackLink>

        <PageHeader
          title="Create Package"
          description="Add a new catering package with pricing, guest limits, menu items and availability."
        />

        <ManagerPackageForm mode="create" />
      </div>
    </DashboardLayout>
  );
}
