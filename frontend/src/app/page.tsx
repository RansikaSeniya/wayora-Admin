"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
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
      {/* Welcome Banner */}
      <div className="rounded-3xl bg-[#1A1A1A] text-[#F7F4EE] p-6 sm:p-7 flex flex-col md:flex-row md:items-center md:justify-between gap-4 relative overflow-hidden">
        <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-[#E76F51]/25 blur-3xl pointer-events-none" />
        <div className="relative">
          <p className="text-xs uppercase tracking-[0.2em] text-[#FAB294] font-semibold">
            Wayora Operations Pulse
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold mt-1">
            Kitchen & Cold-Chain Overview
          </h2>
          <p className="text-sm text-white/65 mt-1">
            {stats.inFlight} chilled boxes currently in fulfillment •{" "}
            {stats.openInquiries.length} open pet parent inquiries •{" "}
            {stats.pendingReviews.length} reviews awaiting approval
          </p>
        </div>
        <div className="relative flex flex-wrap gap-2.5">
          <Link
            href="/recipes"
            className="rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 px-4 py-2.5 text-xs font-semibold transition"
          >
            Manage Recipes
          </Link>
          <Link
            href="/orders"
            className="rounded-xl bg-[#E76F51] hover:bg-[#d96144] text-white px-4 py-2.5 text-xs font-semibold inline-flex items-center gap-1.5 transition"
          >
            Inspect Live Orders
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white border border-[#E5E0D8] p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#6B625B]">
              Order Revenue
            </span>
            <span className="h-9 w-9 rounded-xl bg-[#FFF1EC] text-[#E76F51] flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </span>
          </div>
          <p className="font-display text-2xl font-bold mt-3">
            {formatCurrency(stats.totalRevenue)}
          </p>
          <p className="mt-1 text-xs text-emerald-700 font-medium inline-flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" />
            +18.4% vs last week
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-[#E5E0D8] p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#6B625B]">
              Meal Plan MRR
            </span>
            <span className="h-9 w-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <CalendarClock className="w-4 h-4" />
            </span>
          </div>
          <p className="font-display text-2xl font-bold mt-3">
            {formatCurrency(stats.monthlyRecurring)}
          </p>
          <p className="mt-1 text-xs text-[#6B625B]">
            {stats.activePlansCount} active of {mealPlans.length} total plans
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-[#E5E0D8] p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#6B625B]">
              Cold-Chain Boxes
            </span>
            <span className="h-9 w-9 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center">
              <ThermometerSnowflake className="w-4 h-4" />
            </span>
          </div>
          <p className="font-display text-2xl font-bold mt-3">
            {stats.inFlight}{" "}
            <span className="text-sm font-normal text-[#6B625B]">in flight</span>
          </p>
          <p className="mt-1 text-xs text-sky-700 font-medium">
            Avg box temp: 3.1°C (Optimal)
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-[#E5E0D8] p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#6B625B]">
              Pet Parents
            </span>
            <span className="h-9 w-9 rounded-xl bg-[#F7F4EE] text-[#1A1A1A] flex items-center justify-center">
              <Users className="w-4 h-4" />
            </span>
          </div>
          <p className="font-display text-2xl font-bold mt-3">
            {customers.length}
          </p>
          <p className="mt-1 text-xs text-[#6B625B]">
            {recipes.filter((r) => r.is_active).length} active signature recipes
          </p>
        </div>
      </div>

      {/* Main Analytics + Pipeline Row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Revenue Bar Chart */}
        <div className="xl:col-span-2 rounded-3xl bg-white border border-[#E5E0D8] p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div>
              <h3 className="font-display text-lg font-bold">
                Revenue & Dispatch Trend
              </h3>
              <p className="text-xs text-[#6B625B]">
                Daily fresh-food orders and subscription renewals
              </p>
            </div>
            <div className="inline-flex rounded-xl bg-[#F5F3EE] p-1 border border-[#E5E0D8]">
              <button
                type="button"
                onClick={() => setRange("7d")}
                className={cn(
                  "px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer",
                  range === "7d"
                    ? "bg-[#1A1A1A] text-white"
                    : "text-[#6B625B] hover:text-[#1A1A1A]"
                )}
              >
                7 Days
              </button>
              <button
                type="button"
                onClick={() => setRange("30d")}
                className={cn(
                  "px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer",
                  range === "30d"
                    ? "bg-[#1A1A1A] text-white"
                    : "text-[#6B625B] hover:text-[#1A1A1A]"
                )}
              >
                30 Days
              </button>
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
                  <span className="text-[11px] font-semibold text-[#524B45] opacity-80 group-hover:opacity-100">
                    ${point.revenue}
                  </span>
                  <div className="w-full max-w-[54px] h-40 bg-[#F5F3EE] rounded-2xl flex items-end p-1 overflow-hidden">
                    <div
                      style={{ height: `${heightPct}%` }}
                      className="w-full rounded-xl bg-gradient-to-t from-[#E76F51] to-[#F98055] transition-all duration-500 group-hover:brightness-95"
                    />
                  </div>
                  <div className="text-center">
                    <p className="text-xs font-medium text-[#1A1A1A]">
                      {point.label}
                    </p>
                    <p className="text-[10px] text-[#8C8279]">
                      {point.orders} boxes
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Fulfillment Pipeline */}
        <div className="rounded-3xl bg-white border border-[#E5E0D8] p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="font-display text-lg font-bold">
                  Fulfillment Pipeline
                </h3>
                <p className="text-xs text-[#6B625B]">
                  Live kitchen-to-doorstep status
                </p>
              </div>
              <Package className="w-5 h-5 text-[#E76F51]" />
            </div>

            <div className="space-y-3.5">
              {pipelineCounts.map((row) => {
                const pct = orders.length
                  ? Math.round((row.count / orders.length) * 100)
                  : 0;
                return (
                  <div key={row.status}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-medium text-[#3F3A36]">
                        {row.label}
                      </span>
                      <span className="font-semibold text-[#1A1A1A]">
                        {row.count}{" "}
                        <span className="text-[#8C8279] font-normal">
                          ({pct}%)
                        </span>
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[#F5F3EE] overflow-hidden">
                      <div
                        style={{ width: `${pct}%` }}
                        className="h-full rounded-full bg-[#1A1A1A]"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-[#ECE9E2] flex items-center justify-between text-xs">
            <span className="text-[#6B625B]">Total tracked orders</span>
            <Link
              href="/orders"
              className="font-semibold text-[#E76F51] hover:underline"
            >
              View all {orders.length} →
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom Row: Recent Orders + Moderation & Inquiries */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Recent Orders Table */}
        <div className="xl:col-span-2 rounded-3xl bg-white border border-[#E5E0D8] overflow-hidden">
          <div className="flex items-center justify-between px-6 py-5 border-b border-[#ECE9E2]">
            <div>
              <h3 className="font-display text-lg font-bold">Recent Orders</h3>
              <p className="text-xs text-[#6B625B]">
                Latest boxes scheduled for chilled delivery
              </p>
            </div>
            <Link
              href="/orders"
              className="text-xs font-semibold text-[#E76F51] hover:underline"
            >
              Manage orders →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#ECE9E2] bg-[#FAF8F5] text-[11px] uppercase tracking-wider text-[#6B625B]">
                  <th className="px-6 py-3 font-semibold">Order</th>
                  <th className="px-4 py-3 font-semibold">Pet Parent</th>
                  <th className="px-4 py-3 font-semibold">Temp</th>
                  <th className="px-4 py-3 font-semibold">Total</th>
                  <th className="px-6 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0EDE6]">
                {orders.slice(0, 5).map((order) => {
                  const statusMeta = ORDER_STATUS_META[order.status];
                  return (
                    <tr
                      key={order.id}
                      className="hover:bg-[#FAF8F5]/80 transition"
                    >
                      <td className="px-6 py-3.5">
                        <p className="font-semibold text-[#1A1A1A] text-xs">
                          {order.order_number}
                        </p>
                        <p className="text-[11px] text-[#8C8279]">
                          {formatDateTime(order.created_at)}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-xs text-[#1A1A1A]">
                          {order.parent_name}
                        </p>
                        <p className="text-[11px] text-[#6B625B] inline-flex items-center gap-1 mt-0.5">
                          {order.pet_type === "cat" ? (
                            <CatIcon className="w-3 h-3 text-[#E76F51]" />
                          ) : (
                            <DogIcon className="w-3 h-3 text-[#E76F51]" />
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
                      <td className="px-4 py-3.5 font-semibold text-xs">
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

        {/* Action Queue: Reviews & Inquiries */}
        <div className="space-y-6">
          {/* Pending Reviews */}
          <div className="rounded-3xl bg-white border border-[#E5E0D8] p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-base font-bold flex items-center gap-2">
                <Star className="w-4 h-4 text-[#E76F51]" />
                Reviews to Moderate
              </h3>
              <Badge variant="coral">{stats.pendingReviews.length}</Badge>
            </div>
            {stats.pendingReviews.length === 0 ? (
              <div className="rounded-2xl bg-[#FAF8F5] p-4 text-center text-xs text-[#6B625B]">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 mx-auto mb-1" />
                All customer reviews are moderated!
              </div>
            ) : (
              <div className="space-y-3">
                {stats.pendingReviews.slice(0, 2).map((rev) => (
                  <div
                    key={rev.id}
                    className="rounded-2xl bg-[#FAF8F5] border border-[#ECE9E2] p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-[#1A1A1A]">
                        {rev.author_name}
                      </p>
                      <span className="text-xs font-semibold text-amber-600">
                        {"★".repeat(rev.rating)}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#6B625B] mt-1 line-clamp-2">
                      “{rev.quote}”
                    </p>
                    <div className="mt-2.5 flex items-center justify-between">
                      <span className="text-[10px] text-[#8C8279]">
                        {rev.pet_label}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleReviewApproval(rev.id)}
                        className="text-[11px] font-semibold text-emerald-700 hover:underline cursor-pointer"
                      >
                        Approve
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Open Inquiries */}
          <div className="rounded-3xl bg-white border border-[#E5E0D8] p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-base font-bold flex items-center gap-2">
                <MessageSquareText className="w-4 h-4 text-[#E76F51]" />
                Open Inquiries
              </h3>
              <Link
                href="/inquiries"
                className="text-xs font-semibold text-[#E76F51] hover:underline"
              >
                Open inbox →
              </Link>
            </div>
            <div className="space-y-2.5">
              {stats.openInquiries.slice(0, 3).map((inq) => (
                <Link
                  key={inq.id}
                  href="/inquiries"
                  className="block rounded-2xl bg-[#FAF8F5] hover:bg-[#F2EFE9] border border-[#ECE9E2] p-3 transition"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#1A1A1A]">
                      {inq.name}
                    </span>
                    <Badge
                      variant={inq.status === "received" ? "coral" : "amber"}
                    >
                      {inq.status === "received" ? "New" : "In Progress"}
                    </Badge>
                  </div>
                  <p className="text-[11px] font-medium text-[#E76F51] mt-0.5">
                    {inq.topic} • {inq.pet_name || "Pet"}
                  </p>
                  <p className="text-[11px] text-[#6B625B] mt-1 line-clamp-1">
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
