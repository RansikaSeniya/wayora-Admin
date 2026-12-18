"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  DollarSign,
  MessageSquareText,
  Package,
  Star,
  ThermometerSnowflake,
  TrendingUp,
  Users,
} from "lucide-react";
import { useAdminData } from "@/context/AdminDataContext";
import { REVENUE_TREND_30D, REVENUE_TREND_7D } from "@/lib/mock-data";
import { cn, formatCurrency, formatDateTime } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import { CatIcon, DogIcon } from "@/components/ui/BrandIcons";
import type { OrderStatus } from "@/types/admin";

const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; variant: "amber" | "sky" | "coral" | "emerald" | "rose" | "neutral" }
> = {
  pending: { label: "Pending", variant: "amber" },
  packed: { label: "Packed", variant: "neutral" },
  chilled_transit: { label: "Chilled Transit", variant: "sky" },
  out_for_delivery: { label: "Out for Delivery", variant: "coral" },
  delivered: { label: "Delivered", variant: "emerald" },
  cancelled: { label: "Cancelled", variant: "rose" },
};

export default function OverviewPage() {
  const {
    orders,
    recipes,
    mealPlans,
    customers,
    reviews,
    inquiries,
    toggleReviewApproval,
  } = useAdminData();
  const [range, setRange] = useState<"7d" | "30d">("7d");

  const stats = useMemo(() => {
    const totalRevenue = orders
      .filter((o) => o.status !== "cancelled")
      .reduce((sum, o) => sum + o.total_amount, 0);
    const activePlans = mealPlans.filter((p) => !p.is_paused);
    const monthlyRecurring = activePlans.reduce(
      (sum, p) => sum + p.monthly_price,
      0
    );
    const inFlight = orders.filter(
      (o) =>
        o.status === "packed" ||
        o.status === "chilled_transit" ||
        o.status === "out_for_delivery"
    ).length;
    const pendingReviews = reviews.filter((r) => !r.is_approved);
    const openInquiries = inquiries.filter((i) => i.status !== "resolved");

    return {
      totalRevenue,
      monthlyRecurring,
      activePlansCount: activePlans.length,
      inFlight,
      pendingReviews,
      openInquiries,
    };
  }, [orders, mealPlans, reviews, inquiries]);

  const chartData = range === "7d" ? REVENUE_TREND_7D : REVENUE_TREND_30D;
  const maxRevenue = Math.max(...chartData.map((d) => d.revenue), 1);

  const pipelineCounts = useMemo(() => {
    const statuses: OrderStatus[] = [
      "pending",
      "packed",
      "chilled_transit",
      "out_for_delivery",
      "delivered",
    ];
    return statuses.map((status) => ({
      status,
      label: ORDER_STATUS_META[status].label,
      count: orders.filter((o) => o.status === status).length,
    }));
  }, [orders]);

  return (
    <div className="space-y-6">
      {/* Wayora Pink Gradient Hero Strip */}
      <div
        className="rounded-3xl text-white p-6 sm:p-7 flex flex-col md:flex-row md:items-center md:justify-between gap-4 relative overflow-hidden shadow-lg shadow-[#E8457A]/20"
        style={{
          background:
            "linear-gradient(120deg, #E8457A 0%, #D43F73 55%, #B8225C 100%)",
        }}
      >
        <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-[#FFF6C5]/20 blur-3xl pointer-events-none" />
        <div className="relative">
          <p className="text-xs uppercase tracking-[0.2em] text-[#FFF6C5] font-bold">
            Wayora Operations
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold mt-1">
            Kitchen & Cold-Chain Pulse
          </h2>
          <p className="text-sm text-white/85 mt-1">
            {stats.inFlight} chilled boxes in flight •{" "}
            {stats.openInquiries.length} open inquiries •{" "}
            {stats.pendingReviews.length} pending reviews
          </p>
        </div>
        <div className="relative flex flex-wrap gap-2.5">
          <Link
            href="/recipes"
            className="rounded-2xl bg-white/18 hover:bg-white/28 border border-white/30 px-4 py-2.5 text-xs font-semibold text-white"
          >
            Recipes
          </Link>
          <Link
            href="/orders"
            className="rounded-2xl bg-white hover:bg-[#FFF6C5] text-[#2A1621] px-4 py-2.5 text-xs font-bold inline-flex items-center gap-1.5 shadow-sm"
          >
            Live Orders
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          {
            title: "Order Revenue",
            value: formatCurrency(stats.totalRevenue),
            sub: "+18.4% vs last week",
            subColor: "text-emerald-700",
            icon: DollarSign,
            iconBg: "bg-[#FFE4EE] text-[#E8457A]",
            trend: true,
          },
          {
            title: "Meal Plan MRR",
            value: formatCurrency(stats.monthlyRecurring),
            sub: `${stats.activePlansCount} active of ${mealPlans.length} plans`,
            subColor: "text-[#7D6E85]",
            icon: CalendarClock,
            iconBg: "bg-emerald-50 text-emerald-700",
            trend: false,
          },
          {
            title: "Cold-Chain Boxes",
            value: `${stats.inFlight}`,
            sub: "Avg box temp: 3.1°C",
            subColor: "text-sky-700",
            icon: ThermometerSnowflake,
            iconBg: "bg-sky-50 text-sky-700",
            trend: false,
          },
          {
            title: "Pet Parents",
            value: `${customers.length}`,
            sub: `${recipes.filter((r) => r.is_active).length} active recipes`,
            subColor: "text-[#7D6E85]",
            icon: Users,
            iconBg: "bg-[#FFF0F5] text-[#2A1621]",
            trend: false,
          },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.title}
              className="rounded-2xl bg-white border border-[#F7D4E3] p-5 hover:shadow-md hover:shadow-[#E8457A]/8 transition-shadow"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#7D6E85]">
                  {kpi.title}
                </span>
                <span
                  className={cn(
                    "h-9 w-9 rounded-xl flex items-center justify-center",
                    kpi.iconBg
                  )}
                >
                  <Icon className="w-4 h-4" />
                </span>
              </div>
              <p className="font-display text-2xl font-bold mt-3 text-[#2A1621]">
                {kpi.value}
              </p>
              <p
                className={cn(
                  "mt-1 text-xs font-medium inline-flex items-center gap-1",
                  kpi.subColor
                )}
              >
                {kpi.trend && <TrendingUp className="w-3.5 h-3.5" />}
                {kpi.sub}
              </p>
            </div>
          );
        })}
      </div>

      {/* Analytics + Pipeline */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 rounded-3xl bg-white border border-[#F7D4E3] p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div>
              <h3 className="font-display text-lg font-bold text-[#2A1621]">
                Revenue & Dispatch Trend
              </h3>
              <p className="text-xs text-[#7D6E85]">
                Daily fresh-food orders and subscription renewals
              </p>
            </div>
            <div className="inline-flex rounded-xl bg-[#FFF4F8] p-1 border border-[#F7D4E3]">
              {(["7d", "30d"] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRange(r)}
                  className={cn(
                    "px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer",
                    range === r
                      ? "bg-[#E8457A] text-white shadow-xs"
                      : "text-[#7D6E85] hover:text-[#2A1621]"
                  )}
                >
                  {r === "7d" ? "7 Days" : "30 Days"}
                </button>
              ))}
            </div>
          </div>

          <div className="h-56 flex items-end gap-3 sm:gap-5 pt-4">
            {chartData.map((point) => {
              const heightPct = Math.max(
                14,
                Math.round((point.revenue / maxRevenue) * 100)
              );
              return (
                <div
                  key={point.label}
                  className="flex-1 flex flex-col items-center gap-2 group"
                >
                  <span className="text-[11px] font-semibold text-[#5B4756]">
                    ${point.revenue}
                  </span>
                  <div className="w-full max-w-[54px] h-40 bg-[#FFF4F8] rounded-2xl flex items-end p-1 overflow-hidden border border-[#F7D4E3]/60">
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${heightPct}%` }}
                      transition={{ type: "spring", stiffness: 220, damping: 24 }}
                      className="w-full rounded-xl bg-gradient-to-t from-[#E8457A] to-[#FF8FB1] group-hover:brightness-95"
                    />
                  </div>
                  <div className="text-center">
                    <p className="text-xs font-medium text-[#2A1621]">
                      {point.label}
                    </p>
                    <p className="text-[10px] text-[#7D6E85]">
                      {point.orders} boxes
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Fulfillment Pipeline */}
        <div className="rounded-3xl bg-white border border-[#F7D4E3] p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="font-display text-lg font-bold text-[#2A1621]">
                  Fulfillment Pipeline
                </h3>
                <p className="text-xs text-[#7D6E85]">
                  Live kitchen-to-doorstep status
                </p>
              </div>
              <Package className="w-5 h-5 text-[#E8457A]" />
            </div>

            <div className="space-y-3.5">
              {pipelineCounts.map((row) => {
                const pct = orders.length
                  ? Math.round((row.count / orders.length) * 100)
                  : 0;
                return (
                  <div key={row.status}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-medium text-[#5B4756]">
                        {row.label}
                      </span>
                      <span className="font-semibold text-[#2A1621]">
                        {row.count}{" "}
                        <span className="text-[#7D6E85] font-normal">
                          ({pct}%)
                        </span>
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[#FFF0F5] overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.45, ease: "easeOut" }}
                        className="h-full rounded-full bg-gradient-to-r from-[#E8457A] to-[#FF8FB1]"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-[#F7D4E3] flex items-center justify-between text-xs">
            <span className="text-[#7D6E85]">Total tracked orders</span>
            <Link
              href="/orders"
              className="font-semibold text-[#E8457A] hover:underline"
            >
              View all {orders.length} →
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom Row: Recent Orders + Moderation */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 rounded-3xl bg-white border border-[#F7D4E3] overflow-hidden">
          <div className="flex items-center justify-between px-6 py-5 border-b border-[#F7D4E3]">
            <div>
              <h3 className="font-display text-lg font-bold text-[#2A1621]">
                Recent Orders
              </h3>
              <p className="text-xs text-[#7D6E85]">
                Latest boxes scheduled for chilled delivery
              </p>
            </div>
            <Link
              href="/orders"
              className="text-xs font-semibold text-[#E8457A] hover:underline"
            >
              Manage orders →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#F7D4E3] bg-[#FFF8FB] text-[11px] uppercase tracking-wider text-[#7D6E85]">
                  <th className="px-6 py-3 font-semibold">Order</th>
                  <th className="px-4 py-3 font-semibold">Pet Parent</th>
                  <th className="px-4 py-3 font-semibold">Temp</th>
                  <th className="px-4 py-3 font-semibold">Total</th>
                  <th className="px-6 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#FCE8F1]">
                {orders.slice(0, 5).map((order) => {
                  const statusMeta =
                    ORDER_STATUS_META[order.status] || ORDER_STATUS_META.packed;
                  return (
                    <tr
                      key={order.id}
                      className="hover:bg-[#FFF8FB] transition-colors"
                    >
                      <td className="px-6 py-3.5">
                        <p className="font-semibold text-[#2A1621] text-xs">
                          {order.order_number}
                        </p>
                        <p className="text-[11px] text-[#7D6E85]">
                          {formatDateTime(order.created_at)}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-xs text-[#2A1621]">
                          {order.parent_name}
                        </p>
                        <p className="text-[11px] text-[#7D6E85] inline-flex items-center gap-1 mt-0.5">
                          {order.pet_type === "cat" ? (
                            <CatIcon className="w-3 h-3 text-[#E8457A]" />
                          ) : (
                            <DogIcon className="w-3 h-3 text-[#E8457A]" />
                          )}
                          {order.pet_name}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-sky-700 bg-sky-50 px-2 py-0.5 rounded-full">
                          <ThermometerSnowflake className="w-3 h-3" />
                          {order.chilled_temp}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-xs text-[#2A1621]">
                        {formatCurrency(order.total_amount)}
                      </td>
                      <td className="px-6 py-3.5">
                        <Badge variant={statusMeta.variant}>
                          {statusMeta.label}
                        </Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Action Queue */}
        <div className="space-y-6">
          <div className="rounded-3xl bg-white border border-[#F7D4E3] p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-base font-bold flex items-center gap-2 text-[#2A1621]">
                <Star className="w-4 h-4 text-[#E8457A]" />
                Reviews to Moderate
              </h3>
              <Badge variant="coral">{stats.pendingReviews.length}</Badge>
            </div>
            {stats.pendingReviews.length === 0 ? (
              <div className="rounded-2xl bg-[#FFF8FB] p-4 text-center text-xs text-[#7D6E85]">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 mx-auto mb-1" />
                All customer reviews are moderated!
              </div>
            ) : (
              <div className="space-y-3">
                {stats.pendingReviews.slice(0, 2).map((rev) => (
                  <div
                    key={rev.id}
                    className="rounded-2xl bg-[#FFF8FB] border border-[#F7D4E3] p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-[#2A1621]">
                        {rev.author_name}
                      </p>
                      <span className="text-xs font-semibold text-amber-500">
                        {"★".repeat(rev.rating)}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#7D6E85] mt-1 line-clamp-2">
                      “{rev.quote}”
                    </p>
                    <div className="mt-2.5 flex items-center justify-between">
                      <span className="text-[10px] text-[#7D6E85]">
                        {rev.pet_label}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleReviewApproval(rev.id)}
                        className="text-[11px] font-bold text-[#E8457A] hover:underline cursor-pointer"
                      >
                        Approve
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-3xl bg-white border border-[#F7D4E3] p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-base font-bold flex items-center gap-2 text-[#2A1621]">
                <MessageSquareText className="w-4 h-4 text-[#E8457A]" />
                Open Inquiries
              </h3>
              <Link
                href="/inquiries"
                className="text-xs font-semibold text-[#E8457A] hover:underline"
              >
                Open inbox →
              </Link>
            </div>
            <div className="space-y-2.5">
              {stats.openInquiries.slice(0, 3).map((inq) => (
                <Link
                  key={inq.id}
                  href="/inquiries"
                  className="block rounded-2xl bg-[#FFF8FB] hover:bg-[#FFE8F1] border border-[#F7D4E3] p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#2A1621]">
                      {inq.name}
                    </span>
                    <Badge
                      variant={inq.status === "received" ? "coral" : "amber"}
                    >
                      {inq.status === "received" ? "New" : "In Progress"}
                    </Badge>
                  </div>
                  <p className="text-[11px] font-medium text-[#E8457A] mt-0.5">
                    {inq.topic} • {inq.pet_name || "Pet"}
                  </p>
                  <p className="text-[11px] text-[#7D6E85] mt-1 line-clamp-1">
                    {inq.message}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
