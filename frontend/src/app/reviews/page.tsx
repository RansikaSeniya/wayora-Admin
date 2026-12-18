"use client";

import React, { useMemo, useState } from "react";
import { CheckCircle2, EyeOff, Search, Star, Trash2 } from "lucide-react";
import { useAdminData } from "@/context/AdminDataContext";
import { Badge } from "@/components/ui/Badge";
import { cn, formatDate } from "@/lib/utils";

export default function ReviewsPage() {
  const { reviews, toggleReviewApproval, deleteReview } = useAdminData();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "approved" | "pending">("all");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reviews.filter((rev) => {
      if (filter === "approved" && !rev.is_approved) return false;
      if (filter === "pending" && rev.is_approved) return false;
      if (!q) return true;
      return (
        rev.author_name.toLowerCase().includes(q) ||
        rev.pet_label.toLowerCase().includes(q) ||
        rev.quote.toLowerCase().includes(q) ||
        (rev.recipe_name || "").toLowerCase().includes(q)
      );
    });
  }, [reviews, search, filter]);

  const avgRating = reviews.length
    ? (
        reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      ).toFixed(2)
    : "5.00";

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-white border border-[#F7D4E3] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {(["all", "pending", "approved"] as const).map((tab) => {
            const count =
              tab === "all"
                ? reviews.length
                : tab === "approved"
                ? reviews.filter((r) => r.is_approved).length
                : reviews.filter((r) => !r.is_approved).length;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={cn(
                  "rounded-full px-4 py-1.5 text-xs font-semibold capitalize cursor-pointer",
                  filter === tab
                    ? "bg-[#E8457A] text-white"
                    : "bg-[#FFF0F5] text-[#5B4756] hover:bg-[#FFE0EC]"
                )}
              >
                {tab} ({count})
              </button>
            );
          })}
          <span className="ml-2 inline-flex items-center gap-1 text-xs font-semibold text-[#2A1621]">
            <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
            {avgRating} avg
          </span>
        </div>

        <div className="relative md:w-72">
          <Search className="w-4 h-4 text-[#E8457A] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search reviews, pets, recipes..."
            className="w-full rounded-2xl border border-[#F7D4E3] bg-[#FFF8FB] pl-10 pr-4 py-2 text-sm outline-none focus:border-[#E8457A] focus:bg-white"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {filtered.map((rev) => (
          <div
            key={rev.id}
            className="rounded-3xl bg-white border border-[#F7D4E3] p-6 flex flex-col justify-between gap-4 hover:shadow-md hover:shadow-[#E8457A]/8 transition-shadow"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  {rev.avatar ? (
                    <img
                      src={rev.avatar}
                      alt={rev.author_name}
                      className="h-11 w-11 rounded-2xl object-cover shrink-0"
                    />
                  ) : (
                    <div className="h-11 w-11 rounded-2xl bg-[#FFF0F5] text-[#E8457A] flex items-center justify-center font-bold text-xs">
                      {rev.author_name.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div>
                    <p className="text-sm font-bold text-[#2A1621]">
                      {rev.author_name}
                    </p>
                    <p className="text-xs text-[#7D6E85]">{rev.pet_label}</p>
                  </div>
                </div>
                <Badge variant={rev.is_approved ? "emerald" : "amber"}>
                  {rev.is_approved ? "Published" : "Pending"}
                </Badge>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="text-sm text-amber-500 tracking-tight">
                  {"★".repeat(rev.rating)}
                  {"☆".repeat(5 - rev.rating)}
                </span>
                {rev.highlight && <Badge variant="coral">{rev.highlight}</Badge>}
                {rev.recipe_name && (
                  <span className="text-[11px] text-[#7D6E85]">
                    on {rev.recipe_name}
                  </span>
                )}
              </div>

              <p className="mt-3 text-sm text-[#4A3844] leading-relaxed">
                “{rev.quote}”
              </p>
            </div>

            <div className="pt-4 border-t border-[#F7D4E3] flex items-center justify-between gap-2">
              <span className="text-[11px] text-[#7D6E85]">
                Submitted {formatDate(rev.created_at)}
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleReviewApproval(rev.id)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold cursor-pointer",
                    rev.is_approved
                      ? "bg-[#FFF0F5] text-[#5B4756] hover:bg-[#FFE0EC]"
                      : "bg-gradient-to-r from-[#E8457A] to-[#D43F73] text-white shadow-xs"
                  )}
                >
                  {rev.is_approved ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5" />
                      Unpublish
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Approve
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => deleteReview(rev.id)}
                  className="rounded-xl p-2 bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white cursor-pointer"
                  title="Delete review"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
