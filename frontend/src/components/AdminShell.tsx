"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  Package,
  PawPrint,
  RefreshCw,
  Star,
  Users,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { useAdminData } from "@/context/AdminDataContext";
import { cn } from "@/lib/utils";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badgeKey?: "orders" | "reviews" | "inquiries";
}

const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Overview", icon: LayoutDashboard },
  { href: "/orders", label: "Orders", icon: Package, badgeKey: "orders" },
  { href: "/recipes", label: "Recipes", icon: UtensilsCrossed },
  { href: "/meal-plans", label: "Meal Plans", icon: CalendarClock },
  { href: "/customers", label: "Pet Parents", icon: Users },
  { href: "/reviews", label: "Reviews", icon: Star, badgeKey: "reviews" },
  {
    href: "/inquiries",
    label: "Inquiries",
    icon: MessageSquareText,
    badgeKey: "inquiries",
  },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    admin,
    authReady,
    loadingData,
    apiError,
    clearApiError,
    toast,
    dismissToast,
    logout,
    refreshDashboard,
    orders,
    reviews,
    inquiries,
  } = useAdminData();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isLoginPage = pathname === "/login";

  useEffect(() => {
    if (!authReady) return;
    if (!admin && !isLoginPage) {
      router.replace("/login");
    } else if (admin && isLoginPage) {
      router.replace("/");
    }
  }, [admin, authReady, isLoginPage, router]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  if (isLoginPage) {
    return <>{children}</>;
  }

  if (!authReady || !admin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FFF4F8] text-[#2A1621]">
        <div className="flex items-center gap-3 rounded-2xl bg-white px-6 py-4 shadow-sm border border-[#F7D4E3]">
          <PawPrint className="w-5 h-5 text-[#E8457A] animate-pulse" />
          <span className="text-sm font-medium">Loading Wayora Admin...</span>
        </div>
      </div>
    );
  }

  const badgeCounts: Record<NonNullable<NavItem["badgeKey"]>, number> = {
    orders: orders.filter(
      (o) => o.status === "pending" || o.status === "packed"
    ).length,
    reviews: reviews.filter((r) => !r.is_approved).length,
    inquiries: inquiries.filter((i) => i.status === "received").length,
  };

  const activeNav =
    NAV_ITEMS.find((item) =>
      item.href === "/" ? pathname === "/" : pathname.startsWith(item.href)
    ) || NAV_ITEMS[0];

  const SidebarContent = (
    <div className="flex h-full flex-col bg-[#2A1621] text-white">
      {/* Brand Header matching Wayora Navbar */}
      <div className="flex items-center justify-between px-5 py-5 border-b border-white/10">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FF6F9C] to-[#E8457A] text-white shadow-md shadow-[#E8457A]/35">
            <PawPrint className="w-5 h-5 fill-current" />
          </div>
          <div>
            <p className="font-display text-lg font-bold tracking-wide text-[#FFF6C5] leading-none">
              WAYORA
            </p>
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#FFB3C8] mt-1">
              Admin Panel
            </p>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden rounded-xl p-1.5 text-white/70 hover:bg-white/10 hover:text-white cursor-pointer"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Nav Links with smooth sliding spring pill */}
      <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          const count = item.badgeKey ? badgeCounts[item.badgeKey] : 0;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "relative flex items-center justify-between rounded-2xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                isActive
                  ? "text-white"
                  : "text-white/70 hover:text-white hover:bg-white/[0.06]"
              )}
            >
              {isActive && (
                <motion.span
                  layoutId="wayora-admin-active-nav"
                  transition={{
                    type: "spring",
                    stiffness: 380,
                    damping: 32,
                    mass: 0.75,
                  }}
                  className="absolute inset-0 rounded-2xl bg-gradient-to-r from-[#E8457A] to-[#D43F73] shadow-md shadow-[#E8457A]/30"
                />
              )}
              <span className="relative z-10 flex items-center gap-3">
                <Icon className="w-4 h-4 shrink-0" />
                {item.label}
              </span>
              {count > 0 && (
                <span
                  className={cn(
                    "relative z-10 min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-bold flex items-center justify-center",
                    isActive
                      ? "bg-[#FFF6C5] text-[#2A1621]"
                      : "bg-[#E8457A]/25 text-[#FFB3C8]"
                  )}
                >
                  {count}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Storefront link & Admin Profile */}
      <div className="border-t border-white/10 p-4 space-y-3">
        <a
          href={process.env.NEXT_PUBLIC_STOREFRONT_URL || "http://localhost:3000"}
          target="_blank"
          rel="noreferrer"
          className="flex items-center justify-between rounded-2xl bg-white/[0.07] hover:bg-white/[0.13] px-3.5 py-2.5 text-xs font-medium text-white/85"
        >
          <span>Open Wayora Store</span>
          <ExternalLink className="w-3.5 h-3.5 text-[#FFB3C8]" />
        </a>

        <div className="flex items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-9 w-9 rounded-full bg-[#FFE4EE] text-[#B8225C] font-display font-bold text-xs flex items-center justify-center shrink-0">
              {admin.avatarInitials}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold truncate">{admin.name}</p>
              <p className="text-[11px] text-[#FFB3C8]/80 truncate">
                {admin.role}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              logout();
              router.push("/login");
            }}
            title="Sign out"
            className="rounded-xl p-2 text-white/65 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#FFF4F8] text-[#2A1621]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-[#2A1621]/45 backdrop-blur-xs"
              onClick={() => setMobileOpen(false)}
            />
            <motion.div
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", stiffness: 360, damping: 34 }}
              className="relative z-10 w-68 max-w-[85vw] h-full shadow-2xl"
            >
              {SidebarContent}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Main Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Clean Wayora Top Header */}
        <header className="sticky top-0 z-30 bg-[#FFF4F8]/88 backdrop-blur-xl border-b border-[#F7D4E3]">
          <div className="flex items-center justify-between px-4 sm:px-8 h-16">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="lg:hidden rounded-xl p-2 bg-white border border-[#F7D4E3] text-[#2A1621] cursor-pointer"
                aria-label="Open menu"
              >
                <Menu className="w-5 h-5" />
              </button>
              <h1 className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#2A1621]">
                {activeNav.label}
              </h1>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => refreshDashboard()}
                disabled={loadingData}
                className="inline-flex items-center gap-1.5 rounded-full bg-white hover:bg-[#FFE8F1] border border-[#F7D4E3] px-3.5 py-1.5 text-xs font-semibold text-[#2A1621] cursor-pointer disabled:opacity-60"
              >
                <RefreshCw
                  className={cn(
                    "w-3.5 h-3.5 text-[#E8457A]",
                    loadingData && "animate-spin"
                  )}
                />
                Sync
              </button>
            </div>
          </div>
        </header>

        {/* API Connection Error Banner */}
        <AnimatePresence>
          {apiError && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="px-4 sm:px-8 pt-4 max-w-[1400px] w-full mx-auto"
            >
              <div className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-rose-800">
                <div className="flex items-center gap-2.5">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span className="font-medium">{apiError}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => refreshDashboard()}
                    className="rounded-xl bg-rose-600 hover:bg-rose-700 text-white px-3 py-1.5 font-semibold cursor-pointer"
                  >
                    Retry
                  </button>
                  <button
                    type="button"
                    onClick={clearApiError}
                    className="rounded-lg p-1 text-rose-500 hover:bg-rose-100 cursor-pointer"
                    aria-label="Dismiss error"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Smooth Page Content */}
        <motion.main
          key={pathname}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          className="flex-1 p-4 sm:p-8 max-w-[1400px] w-full mx-auto"
        >
          {children}
        </motion.main>
      </div>

      {/* Smooth Toast Notification (Success & Error Variants) */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 420, damping: 28 }}
            onClick={dismissToast}
            className={cn(
              "fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-2xl px-4 py-3 text-xs font-semibold shadow-xl border cursor-pointer max-w-sm",
              toast.type === "error"
                ? "bg-rose-600 text-white border-rose-500 shadow-rose-600/30"
                : "bg-[#2A1621] text-white border-white/10 shadow-[#2A1621]/25"
            )}
          >
            {toast.type === "error" ? (
              <AlertCircle className="w-4 h-4 text-white shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-[#D9F27A] shrink-0" />
            )}
            <span>{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
