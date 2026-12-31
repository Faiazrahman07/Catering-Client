"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";
import {
  Menu,
  X,
  LogOut,
  LayoutDashboard,
  UserCircle,
} from "lucide-react";

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const handleLogout = async () => {
    try {
      setLoggingOut(true);
      const result = await authClient.signOut();

      if (result?.error) {
        toast.error(
          result.error.message || "Unable to log out. Please try again."
        );
        return;
      }

      toast.success("Logged out successfully.");
      setMobileMenuOpen(false);
      router.push("/login");
      router.refresh();
    } catch (error) {
      console.error("Logout error:", error);
      toast.error("Unable to log out. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  };

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "Catering Services", href: "/packages" },
    { name: "About Us", href: "/about" },
    { name: "Contact", href: "/contact" },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-zinc-800 bg-[#09090B]/95 backdrop-blur">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        {/* Logo */}
        <Link href="/" className="text-2xl font-bold text-white">
          Cater<span className="text-teal-400">Pro</span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-8 lg:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-slate-300 transition hover:text-teal-400"
            >
              {link.name}
            </Link>
          ))}
        </div>

        {/* Desktop Auth */}
        <div className="hidden items-center gap-4 lg:flex">
          {isPending ? (
            <div className="h-9 w-24 animate-pulse rounded-lg bg-zinc-800" />
          ) : session ? (
            <>
              <span className="flex items-center gap-2 text-sm text-slate-300">
                <UserCircle size={19} className="text-teal-400" />
                {session.user.name}
              </span>

              <Link
                href="/dashboard"
                className="flex items-center gap-2 rounded-lg border border-zinc-700 px-4 py-2 text-sm text-white transition hover:border-teal-500 hover:text-teal-400"
              >
                <LayoutDashboard size={17} />
                Dashboard
              </Link>

              <button
                onClick={handleLogout}
                disabled={loggingOut}
                className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-60"
              >
                <LogOut size={17} />
                {loggingOut ? "Logging out..." : "Logout"}
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="text-sm font-semibold text-slate-300 transition hover:text-teal-400"
              >
                Login
              </Link>

              <Link
                href="/register"
                className="rounded-lg bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700"
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="flex h-10 w-10 items-center justify-center rounded-lg text-white transition hover:bg-zinc-800 lg:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X size={26} /> : <Menu size={26} />}
        </button>
      </nav>

      {/* Mobile Navigation */}
      {mobileMenuOpen && (
        <div className="border-t border-zinc-800 bg-[#09090B] px-6 py-5 lg:hidden">
          <div className="flex flex-col gap-5">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-11 items-center rounded-lg px-2 text-sm font-medium text-slate-300 transition hover:bg-zinc-800 hover:text-teal-400"
              >
                {link.name}
              </Link>
            ))}

            <div className="border-t border-zinc-800 pt-5">
              {isPending ? (
                <p className="text-sm text-slate-400">Loading...</p>
              ) : session ? (
                <div className="flex flex-col gap-4">
                  <p className="text-sm text-teal-400">
                    Welcome, {session.user.name}
                  </p>

                  <Link
                    href="/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm text-white transition hover:bg-zinc-800"
                  >
                    <LayoutDashboard size={17} />
                    Dashboard
                  </Link>

                  <button
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="flex min-h-11 items-center gap-2 rounded-lg px-2 text-left text-sm text-red-400 transition hover:bg-zinc-800 disabled:opacity-60"
                  >
                    <LogOut size={17} />
                    {loggingOut ? "Logging out..." : "Logout"}
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  <Link
                    href="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex min-h-11 items-center rounded-lg px-2 text-sm text-white transition hover:bg-zinc-800"
                  >
                    Login
                  </Link>

                  <Link
                    href="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-lg bg-teal-600 px-5 py-3 text-center text-sm font-semibold text-white"
                  >
                    Get Started
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}