"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CreditCard,
  Eye,
  MapPin,
  Phone,
  Search,
  ThermometerSnowflake,
  Truck,
  X,
} from "lucide-react";
import { useAdminData } from "@/context/AdminDataContext";
import { Badge } from "@/components/ui/Badge";
import { CatIcon, DogIcon } from "@/components/ui/BrandIcons";
import { cn, formatCurrency, formatDateTime } from "@/lib/utils";
import type { Order, OrderStatus } from "@/types/admin";

const STATUS_OPTIONS: { value: OrderStatus; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "packed", label: "Packed" },
  { value: "chilled_transit", label: "Chilled Transit" },
  { value: "out_for_delivery", label: "Out for Delivery" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

export default function OrdersPage() {
  const { orders, updateOrderStatus, updateOrderTemp } = useAdminData();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | OrderStatus>("all");
  const [freqFilter, setFreqFilter] = useState<"all" | "subscription" | "one_time">("all");
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null);

  const selectedOrder: Order | null = useMemo(
    () => orders.find((o) => o.id === selectedOrderId) || null,
    [orders, selectedOrderId]
  );

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter !== "all" && order.status !== statusFilter) return false;
      if (freqFilter !== "all" && order.frequency !== freqFilter) return false;
      if (!q) return true;
      return (
        order.order_number.toLowerCase().includes(q) ||
        order.parent_name.toLowerCase().includes(q) ||
        order.pet_name.toLowerCase().includes(q) ||
        (order.email || "").toLowerCase().includes(q)
      );
    });
  }, [orders, search, statusFilter, freqFilter]);

  return (
    <div className="space-y-6">
      {/* Filter Bar */}
      <div className="rounded-3xl bg-white border border-[#F7D4E3] p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#E8457A] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search order #, pet parent, email, or pet..."
              className="w-full rounded-2xl border border-[#F7D4E3] bg-[#FFF8FB] pl-10 pr-4 py-2.5 text-sm outline-none focus:border-[#E8457A] focus:bg-white transition"
            />
          </div>

          <div className="flex items-center gap-2">
            {(["all", "subscription", "one_time"] as const).map((freq) => (
              <button
                key={freq}
                type="button"
                onClick={() => setFreqFilter(freq)}
                className={cn(
                  "rounded-xl px-3.5 py-2 text-xs font-semibold border cursor-pointer",
                  freqFilter === freq
                    ? "bg-[#2A1621] text-white border-[#2A1621]"
                    : "bg-[#FFF8FB] text-[#5B4756] border-[#F7D4E3] hover:bg-[#FFE8F1]"
                )}
              >
                {freq === "all"
                  ? "All Types"
                  : freq === "subscription"
                  ? "Subscription"
                  : "One-Time"}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setStatusFilter("all")}
            className={cn(
              "rounded-full px-3.5 py-1.5 text-xs font-semibold cursor-pointer",
              statusFilter === "all"
                ? "bg-[#E8457A] text-white shadow-xs"
                : "bg-[#FFF0F5] text-[#5B4756] hover:bg-[#FFE0EC]"
            )}
          >
            All ({orders.length})
          </button>
          {STATUS_OPTIONS.map((opt) => {
            const count = orders.filter((o) => o.status === opt.value).length;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setStatusFilter(opt.value)}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-xs font-semibold cursor-pointer",
                  statusFilter === opt.value
                    ? "bg-[#E8457A] text-white shadow-xs"
                    : "bg-[#FFF0F5] text-[#5B4756] hover:bg-[#FFE0EC]"
                )}
              >
                {opt.label} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Orders Table */}
      <div className="rounded-3xl bg-white border border-[#F7D4E3] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#F7D4E3] bg-[#FFF8FB] text-[11px] uppercase tracking-wider text-[#7D6E85]">
                <th className="px-6 py-3.5 font-semibold">Order</th>
                <th className="px-4 py-3.5 font-semibold">Pet Parent & Pet</th>
                <th className="px-4 py-3.5 font-semibold">Delivery Window</th>
                <th className="px-4 py-3.5 font-semibold">Cold-Chain</th>
                <th className="px-4 py-3.5 font-semibold">Total</th>
                <th className="px-4 py-3.5 font-semibold">Status</th>
                <th className="px-6 py-3.5 font-semibold text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#FCE8F1]">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-6 py-12 text-center text-sm text-[#7D6E85]"
                  >
                    No orders match your current filters.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr
                    key={order.id}
                    className="hover:bg-[#FFF8FB] transition-colors"
                  >
                    <td className="px-6 py-4">
                      <p className="font-semibold text-xs text-[#2A1621]">
                        {order.order_number}
                      </p>
                      <div className="flex items-center gap-1.5 mt-1">
                        <Badge
                          variant={
                            order.frequency === "subscription"
                              ? "coral"
                              : "neutral"
                          }
                          className="text-[10px] py-0 px-2"
                        >
                          {order.frequency === "subscription"
                            ? "Sub"
                            : "One-time"}
                        </Badge>
                        <span className="text-[11px] text-[#7D6E85]">
                          {order.items.length} item
                          {order.items.length === 1 ? "" : "s"}
                        </span>
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      <p className="font-medium text-xs text-[#2A1621]">
                        {order.parent_name}
                      </p>
                      <p className="text-[11px] text-[#7D6E85] inline-flex items-center gap-1 mt-0.5">
                        {order.pet_type === "cat" ? (
                          <CatIcon className="w-3 h-3 text-[#E8457A]" />
                        ) : (
                          <DogIcon className="w-3 h-3 text-[#E8457A]" />
                        )}
                        {order.pet_name} • {order.phone}
                      </p>
                    </td>

                    <td className="px-4 py-4">
                      <p className="text-xs font-medium text-[#2A1621]">
                        {order.delivery_day}
                      </p>
                      <p className="text-[11px] text-[#7D6E85]">
                        {order.delivery_slot || "Standard chilled window"}
                      </p>
                    </td>

                    <td className="px-4 py-4">
                      <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 border border-sky-200 px-2.5 py-0.5 text-xs font-semibold text-sky-700">
                        <ThermometerSnowflake className="w-3.5 h-3.5" />
                        {order.chilled_temp}
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      <p className="font-semibold text-xs text-[#2A1621]">
                        {formatCurrency(order.total_amount)}
                      </p>
                      <p className="text-[10px] uppercase text-[#7D6E85]">
                        {order.payment_method.replace("_", " ")}
                      </p>
                    </td>

                    <td className="px-4 py-4">
                      <select
                        value={order.status}
                        onChange={(e) =>
                          updateOrderStatus(
                            order.id,
                            e.target.value as OrderStatus
                          )
                        }
                        className="rounded-xl border border-[#F7D4E3] bg-[#FFF8FB] px-2.5 py-1.5 text-xs font-semibold text-[#2A1621] outline-none focus:border-[#E8457A] cursor-pointer"
                      >
                        {STATUS_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </td>

                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedOrderId(order.id)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#FFF0F5] hover:bg-[#E8457A] hover:text-white text-[#2A1621] px-3 py-1.5 text-xs font-semibold cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Animated Slide-Over Order Drawer */}
      <AnimatePresence>
        {selectedOrder && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-[#2A1621]/40 backdrop-blur-xs"
              onClick={() => setSelectedOrderId(null)}
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 360, damping: 34 }}
              className="relative z-10 w-full max-w-lg bg-white h-full overflow-y-auto shadow-2xl border-l border-[#F7D4E3] flex flex-col"
            >
              <div className="sticky top-0 bg-white/95 backdrop-blur-sm border-b border-[#F7D4E3] px-6 py-5 flex items-center justify-between">
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-[#E8457A] font-semibold">
                    Order Manifest
                  </p>
                  <h3 className="font-display text-xl font-bold text-[#2A1621]">
                    {selectedOrder.order_number}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedOrderId(null)}
                  className="rounded-xl p-2 hover:bg-[#FFF0F5] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-6 flex-1">
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-[#FFF8FB] border border-[#F7D4E3] p-3.5">
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#7D6E85] mb-1.5">
                      Fulfillment Status
                    </label>
                    <select
                      value={selectedOrder.status}
                      onChange={(e) =>
                        updateOrderStatus(
                          selectedOrder.id,
                          e.target.value as OrderStatus
                        )
                      }
                      className="w-full rounded-xl border border-[#F7D4E3] bg-white px-2.5 py-2 text-xs font-semibold outline-none focus:border-[#E8457A]"
                    >
                      {STATUS_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="rounded-2xl bg-sky-50/70 border border-sky-200 p-3.5">
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-sky-800 mb-1.5">
                      Chilled Box Temp
                    </label>
                    <input
                      type="text"
                      value={selectedOrder.chilled_temp}
                      onChange={(e) =>
                        updateOrderTemp(selectedOrder.id, e.target.value)
                      }
                      className="w-full rounded-xl border border-sky-200 bg-white px-3 py-2 text-xs font-semibold text-sky-900 outline-none focus:border-sky-500"
                    />
                  </div>
                </div>

                <div className="rounded-2xl bg-[#FFF8FB] border border-[#F7D4E3] p-4 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-[#2A1621]">
                      {selectedOrder.parent_name}
                    </span>
                    <Badge variant="coral">
                      {selectedOrder.pet_type === "cat" ? "Cat" : "Dog"}:{" "}
                      {selectedOrder.pet_name}
                    </Badge>
                  </div>
                  <p className="text-[#5B4756] flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-[#E8457A]" />
                    {selectedOrder.phone} • {selectedOrder.email || "No email"}
                  </p>
                  <p className="text-[#5B4756] flex items-start gap-2">
                    <MapPin className="w-3.5 h-3.5 text-[#E8457A] shrink-0 mt-0.5" />
                    {selectedOrder.address}
                  </p>
                  <p className="text-[#5B4756] flex items-center gap-2">
                    <Truck className="w-3.5 h-3.5 text-[#E8457A]" />
                    {selectedOrder.delivery_day} ({selectedOrder.delivery_slot})
                  </p>
                  {selectedOrder.instructions && (
                    <div className="mt-2 rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-amber-900">
                      <span className="font-semibold">Courier Note: </span>
                      {selectedOrder.instructions}
                    </div>
                  )}
                </div>

                <div>
                  <h4 className="font-display text-sm font-bold mb-3 text-[#2A1621]">
                    Box Contents ({selectedOrder.items.length} recipes)
                  </h4>
                  <div className="space-y-2.5">
                    {selectedOrder.items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-3 rounded-2xl border border-[#F7D4E3] p-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {item.image && (
                            <img
                              src={item.image}
                              alt={item.recipe_name}
                              className="h-12 w-12 rounded-xl object-cover shrink-0"
                            />
                          )}
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-[#2A1621] truncate">
                              {item.recipe_name}
                            </p>
                            <p className="text-[11px] text-[#7D6E85]">
                              {formatCurrency(item.unit_price)} × {item.quantity}
                            </p>
                          </div>
                        </div>
                        <span className="text-xs font-bold text-[#2A1621] shrink-0">
                          {formatCurrency(item.line_total)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl bg-[#2A1621] text-white p-5 space-y-2 text-xs">
                  <div className="flex items-center justify-between text-white/75">
                    <span>Subtotal</span>
                    <span>{formatCurrency(selectedOrder.subtotal)}</span>
                  </div>
                  <div className="flex items-center justify-between text-[#D9F27A]">
                    <span>Subscription Discount</span>
                    <span>-{formatCurrency(selectedOrder.discount_amount)}</span>
                  </div>
                  <div className="flex items-center justify-between text-white/75">
                    <span>Chilled Shipping</span>
                    <span>
                      {selectedOrder.shipping_fee === 0
                        ? "FREE"
                        : formatCurrency(selectedOrder.shipping_fee)}
                    </span>
                  </div>
                  <div className="border-t border-white/15 pt-2.5 mt-2 flex items-center justify-between text-sm font-bold">
                    <span className="inline-flex items-center gap-1.5">
                      <CreditCard className="w-4 h-4 text-[#FFB3C8]" />
                      Total Paid ({selectedOrder.payment_method.toUpperCase()})
                    </span>
                    <span>{formatCurrency(selectedOrder.total_amount)}</span>
                  </div>
                  <p className="text-[10px] text-white/50 pt-1">
                    Created {formatDateTime(selectedOrder.created_at)}
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
