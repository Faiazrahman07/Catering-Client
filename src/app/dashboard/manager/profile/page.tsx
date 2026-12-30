"use client";

import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { authClient } from "@/lib/auth-client";
import {
  CalendarDays,
  Hash,
  Loader2,
  Mail,
  ShieldCheck,
  UserCircle,
} from "lucide-react";
import { InfoItem, PageHeader } from "@/components/dashboard/manager/ui";

interface ManagerSessionUser {
  id?: string;
  name?: string | null;
  email?: string;
  role?: string;
  createdAt?: string | Date;
}

function formatAccountDate(value?: string | Date): string {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not available";

  return date.toLocaleDateString("en-BD", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export default function ManagerProfilePage() {
  const { data: session, isPending } = authClient.useSession();

  if (isPending) {
    return (
      <DashboardLayout role="CateringManager">
        <div className="flex min-h-64 items-center justify-center">
          <Loader2 size={38} className="animate-spin text-teal-500" />
        </div>
      </DashboardLayout>
    );
  }

  const user = session?.user as ManagerSessionUser | undefined;
  const role = user?.role || "CateringManager";

  return (
    <DashboardLayout role="CateringManager">
      <div className="mx-auto max-w-4xl space-y-8">
        <PageHeader
          title="My Profile"
          description="View your manager account information from your authenticated session."
        />

        <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
          <div className="flex flex-col items-center gap-4 sm:flex-row">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-teal-500/10">
              <UserCircle size={52} className="text-teal-400" />
            </div>

            <div className="min-w-0 text-center sm:text-left">
              <h2 className="break-words text-xl font-bold text-white">
                {user?.name || "Catering Manager"}
              </h2>

              <p className="mt-1 break-all text-sm text-slate-400">
                {user?.email || "Not available"}
              </p>

              <span className="mt-3 inline-flex items-center gap-2 rounded-full bg-teal-500/10 px-3 py-1 text-xs font-semibold text-teal-400">
                <ShieldCheck size={14} />
                {role === "CateringManager"
                  ? "Catering Manager Account"
                  : role}
              </span>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
          <h2 className="mb-6 text-lg font-semibold text-white">
            Account Information
          </h2>

          <div className="grid gap-6 sm:grid-cols-2">
            <InfoItem
              icon={<UserCircle size={20} />}
              label="Manager Name"
              value={user?.name || "Not available"}
            />

            <InfoItem
              icon={<Mail size={20} />}
              label="Email Address"
              value={user?.email || "Not available"}
            />

            <InfoItem
              icon={<ShieldCheck size={20} />}
              label="Account Role"
              value={role}
            />

            <InfoItem
              icon={<CalendarDays size={20} />}
              label="Account Created"
              value={formatAccountDate(user?.createdAt)}
            />

            <InfoItem
              icon={<Hash size={20} />}
              label="Account ID"
              value={user?.id || "Not available"}
              breakAll
            />
          </div>
        </div>

        <div className="rounded-xl border border-blue-500/20 bg-blue-500/10 p-4">
          <p className="text-sm leading-6 text-blue-400">
            Your profile information is retrieved from your authenticated
            BetterAuth session. Account fields are managed by the existing
            authentication system.
          </p>
        </div>
      </div>
    </DashboardLayout>
  );
}
