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
      {/* Mini Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-white border border-[#E5E0D8] p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#6B625B]">
            Active Subscriptions MRR
          </p>
          <p className="font-display text-2xl font-bold mt-2">
            {formatCurrency(activeMrr)}
          </p>
        </div>
        <div className="rounded-2xl bg-white border border-[#E5E0D8] p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#6B625B]">
            Active / Paused Plans
          </p>
          <p className="font-display text-2xl font-bold mt-2">
            {mealPlans.filter((p) => !p.is_paused).length}{" "}
            <span className="text-sm font-normal text-[#8C8279]">
              active • {mealPlans.filter((p) => p.is_paused).length} paused
            </span>
          </p>
        </div>
        <div className="rounded-2xl bg-white border border-[#E5E0D8] p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#6B625B]">
            Monthly Pouches Scheduled
          </p>
          <p className="font-display text-2xl font-bold mt-2">
            {totalMonthlyPouches}{" "}
            <span className="text-sm font-normal text-[#8C8279]">pouches</span>
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-3xl bg-white border border-[#E5E0D8] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#8C8279] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by pet name, parent, or recipe..."
            className="w-full rounded-xl border border-[#DFDBD2] bg-[#FAF8F5] pl-10 pr-4 py-2 text-sm outline-none focus:border-[#E76F51] focus:bg-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(["all", "active", "paused"] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition cursor-pointer",
                statusFilter === st
                  ? "bg-[#1A1A1A] text-white"
                  : "bg-[#F5F3EE] text-[#524B45] hover:bg-[#EAE6DD]"
              )}
            >
              {st}
            </button>
          ))}
          <span className="h-4 w-px bg-[#DFDBD2] mx-1" />
          {(["all", "cat", "dog"] as const).map((pt) => (
            <button
              key={pt}
              type="button"
              onClick={() => setPetFilter(pt)}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition cursor-pointer",
                petFilter === pt
                  ? "bg-[#E76F51] text-white"
                  : "bg-[#F5F3EE] text-[#524B45] hover:bg-[#EAE6DD]"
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
            className="rounded-3xl bg-white border border-[#E5E0D8] p-6 flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="h-11 w-11 rounded-2xl bg-[#FFF1EC] text-[#E76F51] flex items-center justify-center shrink-0">
                    {plan.pet_type === "cat" ? (
                      <CatIcon className="w-5 h-5" />
                    ) : (
                      <DogIcon className="w-5 h-5" />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-display text-lg font-bold">
                        {plan.pet_name}
                      </h3>
                      <Badge variant={plan.is_paused ? "amber" : "emerald"}>
                        {plan.is_paused ? "Paused" : "Active"}
                      </Badge>
                    </div>
                    <p className="text-xs text-[#6B625B]">
                      {plan.customer_name} • {plan.weight_kg} kg •{" "}
                      {plan.age_bracket.replace("_", "/")} •{" "}
                      {plan.activity_level}
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <p className="font-display text-lg font-bold text-[#1A1A1A]">
                    {formatCurrency(plan.monthly_price)}
                  </p>
                  <p className="text-[11px] text-[#8C8279]">/ month</p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2.5">
                <div className="rounded-2xl bg-[#FAF8F5] border border-[#ECE9E2] p-3">
                  <p className="text-[10px] uppercase text-[#8C8279] font-semibold flex items-center gap-1">
                    <Flame className="w-3 h-3 text-[#E76F51]" />
                    Calories
                  </p>
                  <p className="text-xs font-bold mt-1">
                    {plan.daily_calories} kcal/d
                  </p>
                </div>
                <div className="rounded-2xl bg-[#FAF8F5] border border-[#ECE9E2] p-3">
                  <p className="text-[10px] uppercase text-[#8C8279] font-semibold flex items-center gap-1">
                    <Utensils className="w-3 h-3 text-[#E76F51]" />
                    Daily Pouches
                  </p>
                  <p className="text-xs font-bold mt-1">
                    {plan.daily_pouches} / day
                  </p>
                </div>
                <div className="rounded-2xl bg-[#FAF8F5] border border-[#ECE9E2] p-3">
                  <p className="text-[10px] uppercase text-[#8C8279] font-semibold flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-[#E76F51]" />
                    Monthly Box
                  </p>
                  <p className="text-xs font-bold mt-1">
                    {plan.monthly_pouches} pouches
                  </p>
                </div>
              </div>

              <div className="mt-4 space-y-1.5 text-xs">
                <p>
                  <span className="text-[#8C8279]">Primary Recipe: </span>
                  <span className="font-semibold text-[#1A1A1A]">
                    {plan.primary_recipe}
                  </span>
                </p>
                {plan.secondary_recipe && (
                  <p>
                    <span className="text-[#8C8279]">Rotation Recipe: </span>
                    <span className="font-medium text-[#3F3A36]">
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

            <div className="pt-4 border-t border-[#ECE9E2] flex items-center justify-between">
              <span className="text-[11px] text-[#8C8279]">
                Started {formatDate(plan.created_at)}
              </span>
              <button
                type="button"
                onClick={() => toggleMealPlanPause(plan.id)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition cursor-pointer",
                  plan.is_paused
                    ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                    : "bg-[#F5F3EE] hover:bg-amber-100 text-[#1A1A1A]"
                )}
              >
                {plan.is_paused ? (
                  <>
                    <PlayCircle className="w-4 h-4" />
                    Resume Plan
                  </>
                ) : (
                  <>
                    <PauseCircle className="w-4 h-4" />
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
