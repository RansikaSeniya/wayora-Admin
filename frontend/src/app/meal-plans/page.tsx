"use client";

import React, { useMemo, useState } from "react";
import {
  Flame,
  PauseCircle,
  PlayCircle,
  Search,
  Sparkles,
  Utensils,
} from "lucide-react";
import { useAdminData } from "@/context/AdminDataContext";
import { Badge } from "@/components/ui/Badge";
import { CatIcon, DogIcon } from "@/components/ui/BrandIcons";
import { cn, formatCurrency, formatDate } from "@/lib/utils";

export default function MealPlansPage() {
  const { mealPlans, toggleMealPlanPause } = useAdminData();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "paused">(
    "all"
  );
  const [petFilter, setPetFilter] = useState<"all" | "cat" | "dog">("all");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return mealPlans.filter((plan) => {
      if (statusFilter === "active" && plan.is_paused) return false;
      if (statusFilter === "paused" && !plan.is_paused) return false;
      if (petFilter !== "all" && plan.pet_type !== petFilter) return false;
      if (!q) return true;
      return (
        plan.pet_name.toLowerCase().includes(q) ||
        plan.customer_name.toLowerCase().includes(q) ||
        plan.primary_recipe.toLowerCase().includes(q)
      );
    });
  }, [mealPlans, search, statusFilter, petFilter]);

  const activeMrr = mealPlans
    .filter((p) => !p.is_paused)
    .reduce((sum, p) => sum + p.monthly_price, 0);
  const totalMonthlyPouches = mealPlans
    .filter((p) => !p.is_paused)
    .reduce((sum, p) => sum + p.monthly_pouches, 0);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-white border border-[#F7D4E3] p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#7D6E85]">
            Active Subscriptions MRR
          </p>
          <p className="font-display text-2xl font-bold mt-2 text-[#2A1621]">
            {formatCurrency(activeMrr)}
          </p>
        </div>
        <div className="rounded-2xl bg-white border border-[#F7D4E3] p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#7D6E85]">
            Active / Paused Plans
          </p>
          <p className="font-display text-2xl font-bold mt-2 text-[#2A1621]">
            {mealPlans.filter((p) => !p.is_paused).length}{" "}
            <span className="text-sm font-normal text-[#7D6E85]">
              active • {mealPlans.filter((p) => p.is_paused).length} paused
            </span>
          </p>
        </div>
        <div className="rounded-2xl bg-white border border-[#F7D4E3] p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#7D6E85]">
            Monthly Pouches Scheduled
          </p>
          <p className="font-display text-2xl font-bold mt-2 text-[#2A1621]">
            {totalMonthlyPouches}{" "}
            <span className="text-sm font-normal text-[#7D6E85]">pouches</span>
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-3xl bg-white border border-[#F7D4E3] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#E8457A] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by pet name, parent, or recipe..."
            className="w-full rounded-2xl border border-[#F7D4E3] bg-[#FFF8FB] pl-10 pr-4 py-2 text-sm outline-none focus:border-[#E8457A] focus:bg-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(["all", "active", "paused"] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize cursor-pointer",
                statusFilter === st
                  ? "bg-[#2A1621] text-white"
                  : "bg-[#FFF0F5] text-[#5B4756] hover:bg-[#FFE0EC]"
              )}
            >
              {st}
            </button>
          ))}
          <span className="h-4 w-px bg-[#F7D4E3] mx-1" />
          {(["all", "cat", "dog"] as const).map((pt) => (
            <button
              key={pt}
              type="button"
              onClick={() => setPetFilter(pt)}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize cursor-pointer",
                petFilter === pt
                  ? "bg-[#E8457A] text-white"
                  : "bg-[#FFF0F5] text-[#5B4756] hover:bg-[#FFE0EC]"
              )}
            >
              {pt === "all" ? "All Pets" : `${pt}s`}
            </button>
          ))}
        </div>
      </div>

      {/* Plans List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {filtered.map((plan) => (
          <div
            key={plan.id}
            className="rounded-3xl bg-white border border-[#F7D4E3] p-6 flex flex-col justify-between gap-4 hover:shadow-md hover:shadow-[#E8457A]/8 transition-shadow"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="h-11 w-11 rounded-2xl bg-[#FFE4EE] text-[#E8457A] flex items-center justify-center shrink-0">
                    {plan.pet_type === "cat" ? (
                      <CatIcon className="w-5 h-5" />
                    ) : (
                      <DogIcon className="w-5 h-5" />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-display text-lg font-bold text-[#2A1621]">
                        {plan.pet_name}
                      </h3>
                      <Badge variant={plan.is_paused ? "amber" : "emerald"}>
                        {plan.is_paused ? "Paused" : "Active"}
                      </Badge>
                    </div>
                    <p className="text-xs text-[#7D6E85]">
                      {plan.customer_name} • {plan.weight_kg} kg •{" "}
                      {plan.age_bracket.replace("_", "/")} •{" "}
                      {plan.activity_level}
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <p className="font-display text-lg font-bold text-[#2A1621]">
                    {formatCurrency(plan.monthly_price)}
                  </p>
                  <p className="text-[11px] text-[#7D6E85]">/ month</p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2.5">
                <div className="rounded-2xl bg-[#FFF8FB] border border-[#F7D4E3] p-3">
                  <p className="text-[10px] uppercase text-[#7D6E85] font-semibold flex items-center gap-1">
                    <Flame className="w-3 h-3 text-[#E8457A]" />
                    Calories
                  </p>
                  <p className="text-xs font-bold mt-1 text-[#2A1621]">
                    {plan.daily_calories} kcal/d
                  </p>
                </div>
                <div className="rounded-2xl bg-[#FFF8FB] border border-[#F7D4E3] p-3">
                  <p className="text-[10px] uppercase text-[#7D6E85] font-semibold flex items-center gap-1">
                    <Utensils className="w-3 h-3 text-[#E8457A]" />
                    Daily Pouches
                  </p>
                  <p className="text-xs font-bold mt-1 text-[#2A1621]">
                    {plan.daily_pouches} / day
                  </p>
                </div>
                <div className="rounded-2xl bg-[#FFF8FB] border border-[#F7D4E3] p-3">
                  <p className="text-[10px] uppercase text-[#7D6E85] font-semibold flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-[#E8457A]" />
                    Monthly Box
                  </p>
                  <p className="text-xs font-bold mt-1 text-[#2A1621]">
                    {plan.monthly_pouches} pouches
                  </p>
                </div>
              </div>

              <div className="mt-4 space-y-1.5 text-xs">
                <p>
                  <span className="text-[#7D6E85]">Primary Recipe: </span>
                  <span className="font-semibold text-[#2A1621]">
                    {plan.primary_recipe}
                  </span>
                </p>
                {plan.secondary_recipe && (
                  <p>
                    <span className="text-[#7D6E85]">Rotation Recipe: </span>
                    <span className="font-medium text-[#5B4756]">
                      {plan.secondary_recipe}
                    </span>
                  </p>
                )}
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {plan.health_goals.map((goal) => (
                  <Badge key={goal} variant="coral">
                    {goal}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-[#F7D4E3] flex items-center justify-between">
              <span className="text-[11px] text-[#7D6E85]">
                Started {formatDate(plan.created_at)}
              </span>
              <button
                type="button"
                onClick={() => toggleMealPlanPause(plan.id)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer",
                  plan.is_paused
                    ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                    : "bg-[#FFF0F5] hover:bg-[#FFE0EC] text-[#2A1621]"
                )}
              >
                {plan.is_paused ? (
                  <>
                    <PlayCircle className="w-4 h-4" />
                    Resume Plan
                  </>
                ) : (
                  <>
                    <PauseCircle className="w-4 h-4 text-[#E8457A]" />
                    Pause Plan
                  </>
                )}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
