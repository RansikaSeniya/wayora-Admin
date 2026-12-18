"use client";

import React, { useMemo, useState } from "react";
import { CheckCircle2, Clock, Mail, Search, X } from "lucide-react";
import { useAdminData } from "@/context/AdminDataContext";
import { Badge } from "@/components/ui/Badge";
import { CatIcon, DogIcon } from "@/components/ui/BrandIcons";
import { cn, formatCurrency, formatDate } from "@/lib/utils";
import type { Customer } from "@/types/admin";

export default function CustomersPage() {
  const { customers, orders, mealPlans } = useAdminData();
  const [search, setSearch] = useState("");
  const [petFilter, setPetFilter] = useState<"all" | "cat" | "dog">("all");
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(
    null
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return customers.filter((c) => {
      if (petFilter !== "all" && c.pet_type !== petFilter) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        (c.pet_name || "").toLowerCase().includes(q)
      );
    });
  }, [customers, search, petFilter]);

  const customerOrders = useMemo(() => {
    if (!selectedCustomer) return [];
    return orders.filter(
      (o) =>
        o.user_id === selectedCustomer.id || o.email === selectedCustomer.email
    );
  }, [orders, selectedCustomer]);

  const customerPlans = useMemo(() => {
    if (!selectedCustomer) return [];
    return mealPlans.filter((p) => p.user_id === selectedCustomer.id);
  }, [mealPlans, selectedCustomer]);

  return (
    <div className="space-y-6">
      {/* Filter Bar */}
      <div className="rounded-3xl bg-white border border-[#E5E0D8] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#8C8279] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search pet parent, email, or pet name..."
            className="w-full rounded-xl border border-[#DFDBD2] bg-[#FAF8F5] pl-10 pr-4 py-2 text-sm outline-none focus:border-[#E76F51] focus:bg-white"
          />
        </div>

        <div className="flex items-center gap-2">
          {(["all", "cat", "dog"] as const).map((pt) => (
            <button
              key={pt}
              type="button"
              onClick={() => setPetFilter(pt)}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition cursor-pointer",
                petFilter === pt
                  ? "bg-[#1A1A1A] text-white"
                  : "bg-[#F5F3EE] text-[#524B45] hover:bg-[#EAE6DD]"
              )}
            >
              {pt === "all" ? `All (${customers.length})` : `${pt} Parents`}
            </button>
          ))}
        </div>
      </div>

      {/* Customers Table */}
      <div className="rounded-3xl bg-white border border-[#E5E0D8] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#ECE9E2] bg-[#FAF8F5] text-[11px] uppercase tracking-wider text-[#6B625B]">
                <th className="px-6 py-3.5 font-semibold">Pet Parent</th>
                <th className="px-4 py-3.5 font-semibold">Pet Profile</th>
                <th className="px-4 py-3.5 font-semibold">Account Status</th>
                <th className="px-4 py-3.5 font-semibold">Orders</th>
                <th className="px-4 py-3.5 font-semibold">Lifetime Spend</th>
                <th className="px-4 py-3.5 font-semibold">Joined</th>
                <th className="px-6 py-3.5 font-semibold text-right">Profile</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0EDE6]">
              {filtered.map((customer) => (
                <tr
                  key={customer.id}
                  className="hover:bg-[#FAF8F5]/80 transition"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-full bg-[#1A1A1A] text-[#F7F4EE] text-xs font-bold flex items-center justify-center shrink-0">
                        {customer.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")
                          .slice(0, 2)}
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-[#1A1A1A]">
                          {customer.name}
                        </p>
                        <p className="text-[11px] text-[#6B625B]">
                          {customer.email}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1A1A1A]">
                      {customer.pet_type === "cat" ? (
                        <CatIcon className="w-4 h-4 text-[#E76F51]" />
                      ) : (
                        <DogIcon className="w-4 h-4 text-[#E76F51]" />
                      )}
                      {customer.pet_name || "Not set"}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    {customer.email_verified_at ? (
                      <Badge variant="emerald">
                        <CheckCircle2 className="w-3 h-3" />
                        Verified
                      </Badge>
                    ) : (
                      <Badge variant="amber">
                        <Clock className="w-3 h-3" />
                        Unverified
                      </Badge>
                    )}
                  </td>
                  <td className="px-4 py-4 text-xs font-semibold">
                    {customer.orders_count}{" "}
                    <span className="font-normal text-[#8C8279]">
                      ({customer.active_plans_count} active plan
                      {customer.active_plans_count === 1 ? "" : "s"})
                    </span>
                  </td>
                  <td className="px-4 py-4 text-xs font-bold text-[#1A1A1A]">
                    {formatCurrency(customer.total_spent)}
                  </td>
                  <td className="px-4 py-4 text-xs text-[#6B625B]">
                    {formatDate(customer.created_at)}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      type="button"
                      onClick={() => setSelectedCustomer(customer)}
                      className="rounded-xl bg-[#F5F3EE] hover:bg-[#1A1A1A] hover:text-white px-3 py-1.5 text-xs font-semibold transition cursor-pointer"
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Customer Detail Drawer */}
      {selectedCustomer && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs"
            onClick={() => setSelectedCustomer(null)}
          />
          <div className="relative z-10 w-full max-w-md bg-white h-full overflow-y-auto shadow-2xl border-l border-[#E5E0D8] p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-[#ECE9E2] pb-4">
              <div>
                <h3 className="font-display text-xl font-bold">
                  {selectedCustomer.name}
                </h3>
                <p className="text-xs text-[#6B625B] flex items-center gap-1.5 mt-0.5">
                  <Mail className="w-3.5 h-3.5" />
                  {selectedCustomer.email}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCustomer(null)}
                className="rounded-xl p-2 hover:bg-[#F5F3EE] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-[#FAF8F5] border border-[#ECE9E2] p-4">
                <p className="text-[11px] uppercase text-[#8C8279] font-semibold">
                  Lifetime Spend
                </p>
                <p className="font-display text-lg font-bold mt-1">
                  {formatCurrency(selectedCustomer.total_spent)}
                </p>
              </div>
              <div className="rounded-2xl bg-[#FAF8F5] border border-[#ECE9E2] p-4">
                <p className="text-[11px] uppercase text-[#8C8279] font-semibold">
                  Pet Companion
                </p>
                <p className="font-display text-lg font-bold mt-1">
                  {selectedCustomer.pet_name || "—"}{" "}
                  <span className="text-xs font-normal text-[#6B625B] capitalize">
                    ({selectedCustomer.pet_type})
                  </span>
                </p>
              </div>
            </div>

            <div>
              <h4 className="font-display text-sm font-bold mb-2.5">
                Active Meal Plans ({customerPlans.length})
              </h4>
              {customerPlans.length === 0 ? (
                <p className="text-xs text-[#8C8279]">No meal plans on file.</p>
              ) : (
                <div className="space-y-2">
                  {customerPlans.map((plan) => (
                    <div
                      key={plan.id}
                      className="rounded-2xl border border-[#ECE9E2] p-3.5 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold">
                          {plan.primary_recipe}
                        </span>
                        <Badge variant={plan.is_paused ? "amber" : "emerald"}>
                          {plan.is_paused ? "Paused" : "Active"}
                        </Badge>
                      </div>
                      <p className="text-[#6B625B] mt-1">
                        {plan.monthly_pouches} pouches/mo •{" "}
                        {formatCurrency(plan.monthly_price)}/mo
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <h4 className="font-display text-sm font-bold mb-2.5">
                Recent Orders ({customerOrders.length})
              </h4>
              {customerOrders.length === 0 ? (
                <p className="text-xs text-[#8C8279]">No orders placed yet.</p>
              ) : (
                <div className="space-y-2">
                  {customerOrders.map((ord) => (
                    <div
                      key={ord.id}
                      className="rounded-2xl border border-[#ECE9E2] p-3.5 text-xs flex items-center justify-between"
                    >
                      <div>
                        <p className="font-semibold">{ord.order_number}</p>
                        <p className="text-[11px] text-[#6B625B]">
                          {ord.delivery_day}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold">
                          {formatCurrency(ord.total_amount)}
                        </p>
                        <p className="text-[10px] uppercase text-[#8C8279]">
                          {ord.status.replace("_", " ")}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
