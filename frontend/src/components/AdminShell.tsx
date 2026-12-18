"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CalendarClock,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  Package,
  PawPrint,
  Settings,
  Star,
  ThermometerSnowflake,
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
  { href: "/orders", label: "Orders & Cold-Chain", icon: Package, badgeKey: "orders" },
  { href: "/recipes", label: "Recipes Catalog", icon: UtensilsCrossed },
  { href: "/meal-plans", label: "Meal Plans", icon: CalendarClock },
  { href: "/customers", label: "Pet Parents", icon: Users },
  { href: "/reviews", label: "Reviews", icon: Star, badgeKey: "reviews" },
  {
    href: "/inquiries",
    label: "Inquiries",
    icon: MessageSquareText,
    badgeKey: "inquiries",
  },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { admin, authReady, logout, orders, reviews, inquiries, settings } =
    useAdminData();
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
      <div className="min-h-screen flex items-center justify-center bg-[#F5F3EE] text-[#1A1A1A]">
        <div className="flex items-center gap-3 rounded-2xl bg-white px-6 py-4 shadow-sm border border-[#E5E0D8]">
          <PawPrint className="w-5 h-5 text-[#E76F51] animate-pulse" />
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
    <div className="flex h-full flex-col bg-[#1A1A1A] text-[#F7F4EE]">
      {/* Brand Header */}
      <div className="flex items-center justify-between px-5 py-5 border-b border-white/10">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#F98055] to-[#E76F51] text-white shadow-md shadow-[#E76F51]/25">
            <PawPrint className="w-5 h-5" />
          </div>
          <div>
            <p className="font-display text-lg font-bold tracking-tight leading-none">
              Wayora
            </p>
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#FAB294] mt-1">
              Admin Studio
            </p>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden rounded-lg p-1.5 text-white/70 hover:bg-white/10 hover:text-white"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Cold-chain mini indicator */}
      <div className="mx-4 mt-4 rounded-2xl bg-white/[0.06] border border-white/10 px-3.5 py-3">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-xs font-medium text-[#FAB294]">
            <ThermometerSnowflake className="w-3.5 h-3.5" />
            Cold-Chain Kitchen
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400 font-medium">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            {settings.targetColdChainTemp}
          </span>
        </div>
        <p className="mt-1 text-[11px] text-white/55">
          All chilled delivery vans within safe range (&lt; {settings.maxSafeTemp}).
        </p>
      </div>

      {/* Nav Links */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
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
                "flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all",
                isActive
                  ? "bg-[#E76F51] text-white shadow-sm shadow-[#E76F51]/30"
                  : "text-white/70 hover:bg-white/[0.07] hover:text-white"
              )}
            >
              <span className="flex items-center gap-3">
                <Icon className="w-4 h-4 shrink-0" />
                {item.label}
              </span>
              {count > 0 && (
                <span
                  className={cn(
                    "min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-semibold flex items-center justify-center",
                    isActive
                      ? "bg-white/20 text-white"
                      : "bg-[#F98055]/20 text-[#FAB294]"
                  )}
                >
                  {count}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Storefront quick link + Admin Profile */}
      <div className="border-t border-white/10 p-4 space-y-3">
        <a
          href="http://localhost:3000"
          target="_blank"
          rel="noreferrer"
          className="flex items-center justify-between rounded-xl bg-white/[0.06] hover:bg-white/[0.11] px-3.5 py-2.5 text-xs font-medium text-white/80 transition"
        >
          <span>Open Storefront</span>
          <ExternalLink className="w-3.5 h-3.5 text-[#FAB294]" />
        </a>

        <div className="flex items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-9 w-9 rounded-full bg-[#F7F4EE] text-[#1A1A1A] font-display font-bold text-xs flex items-center justify-center shrink-0">
              {admin.avatarInitials}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold truncate">{admin.name}</p>
              <p className="text-[11px] text-white/55 truncate">{admin.role}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              logout();
              router.push("/login");
            }}
            title="Sign out"
            className="rounded-lg p-2 text-white/60 hover:bg-white/10 hover:text-white transition"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F5F3EE] text-[#1A1A1A]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-68 shrink-0 sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/45 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 w-72 max-w-[85vw] h-full shadow-2xl">
            {SidebarContent}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-30 bg-[#F5F3EE]/85 backdrop-blur-md border-b border-[#E5E0D8]">
          <div className="flex items-center justify-between px-4 sm:px-8 h-16">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="lg:hidden rounded-xl p-2 bg-white border border-[#E5E0D8] text-[#1A1A1A]"
                aria-label="Open menu"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div>
                <h1 className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#1A1A1A]">
                  {activeNav.label}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden sm:flex items-center gap-2 rounded-full bg-white border border-[#E5E0D8] px-3.5 py-1.5 text-xs font-medium text-[#524B45]">
                <span
                  className={cn(
                    "h-2 w-2 rounded-full",
                    settings.apiMode === "live"
                      ? "bg-emerald-500"
                      : "bg-[#F98055]"
                  )}
                />
                {settings.apiMode === "live"
                  ? "Live Laravel API"
                  : "Demo Workspace Mode"}
              </div>
              <Link
                href="/orders"
                className="rounded-full bg-[#1A1A1A] hover:bg-[#302C2A] text-[#F7F4EE] px-4 py-1.5 text-xs font-semibold transition"
              >
                {badgeCounts.orders} Active Boxes
              </Link>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-8 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
