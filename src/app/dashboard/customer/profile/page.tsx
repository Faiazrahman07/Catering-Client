"use client";

import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { authClient } from "@/lib/auth-client";
import {
  UserCircle,
  Mail,
  ShieldCheck,
  CalendarDays,
  Loader2,
} from "lucide-react";

export default function CustomerProfilePage() {
  const { data: session, isPending } = authClient.useSession();

  if (isPending) {
    return (
      <DashboardLayout role="Customer">
        <div className="flex min-h-64 items-center justify-center">
          <Loader2 size={38} className="animate-spin text-teal-500" />
        </div>
      </DashboardLayout>
    );
  }

  const user = session?.user;

  return (
    <DashboardLayout role="Customer">
      <div className="mx-auto max-w-4xl space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-white sm:text-3xl">
            My Profile
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            View your personal account information.
          </p>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
          <div className="flex flex-col items-center gap-4 sm:flex-row">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-teal-500/10">
              <UserCircle size={52} className="text-teal-400" />
            </div>

            <div className="text-center sm:text-left">
              <h2 className="text-xl font-bold text-white">
                {user?.name || "Customer"}
              </h2>

              <p className="mt-1 text-sm text-slate-400">
                {user?.email}
              </p>

              <span className="mt-3 inline-flex items-center gap-2 rounded-full bg-teal-500/10 px-3 py-1 text-xs font-semibold text-teal-400">
                <ShieldCheck size={14} />
                Customer Account
              </span>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
          <h2 className="mb-6 text-lg font-semibold text-white">
            Personal Information
          </h2>

          <div className="grid gap-6 sm:grid-cols-2">
            <ProfileInfo
              icon={<UserCircle size={20} />}
              label="Full Name"
              value={user?.name || "Not available"}
            />

            <ProfileInfo
              icon={<Mail size={20} />}
              label="Email Address"
              value={user?.email || "Not available"}
            />

            <ProfileInfo
              icon={<ShieldCheck size={20} />}
              label="Account Role"
              value="Customer"
            />

            <ProfileInfo
              icon={<CalendarDays size={20} />}
              label="Account Status"
              value="Active"
            />
          </div>
        </div>

        <div className="rounded-xl border border-blue-500/20 bg-blue-500/10 p-4">
          <p className="text-sm text-blue-400">
            Your profile information is retrieved from your authenticated
            account.
          </p>
        </div>
      </div>
    </DashboardLayout>
  );
}

function ProfileInfo({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="rounded-lg bg-teal-500/10 p-3 text-teal-400">
        {icon}
      </div>

      <div className="min-w-0">
        <p className="text-xs text-slate-500">{label}</p>
        <p className="mt-1 break-all text-sm font-medium text-white">
          {value}
        </p>
      </div>
    </div>
  );
}