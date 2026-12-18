"use client";

import React, { useMemo, useState } from "react";
import { Mail, Search, Send } from "lucide-react";
import { useAdminData } from "@/context/AdminDataContext";
import { Badge } from "@/components/ui/Badge";
import { CatIcon, DogIcon } from "@/components/ui/BrandIcons";
import { cn, formatDateTime } from "@/lib/utils";
import type { InquiryStatus } from "@/types/admin";

const STATUS_META: Record<
  InquiryStatus,
  { label: string; variant: "coral" | "amber" | "emerald" }
> = {
  received: { label: "New", variant: "coral" },
  in_progress: { label: "In Progress", variant: "amber" },
  resolved: { label: "Resolved", variant: "emerald" },
};

export default function InquiriesPage() {
  const { inquiries, updateInquiryStatus } = useAdminData();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | InquiryStatus>("all");
  const [selectedId, setSelectedId] = useState<number>(inquiries[0]?.id ?? 0);
  const [replyDraft, setReplyDraft] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return inquiries.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.reference_code.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q) ||
        item.topic.toLowerCase().includes(q) ||
        item.message.toLowerCase().includes(q)
      );
    });
  }, [inquiries, search, statusFilter]);

  const activeInquiry =
    inquiries.find((i) => i.id === selectedId) || filtered[0] || null;

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeInquiry || !replyDraft.trim()) return;
    await updateInquiryStatus(activeInquiry.id, "resolved");
    setReplyDraft("");
  };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-white border border-[#F7D4E3] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {(["all", "received", "in_progress", "resolved"] as const).map(
            (st) => {
              const count =
                st === "all"
                  ? inquiries.length
                  : inquiries.filter((i) => i.status === st).length;
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={cn(
                    "rounded-full px-4 py-1.5 text-xs font-semibold cursor-pointer",
                    statusFilter === st
                      ? "bg-[#E8457A] text-white"
                      : "bg-[#FFF0F5] text-[#5B4756] hover:bg-[#FFE0EC]"
                  )}
                >
                  {st === "all" ? "All" : STATUS_META[st].label} ({count})
                </button>
              );
            }
          )}
        </div>

        <div className="relative md:w-72">
          <Search className="w-4 h-4 text-[#E8457A] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ticket #, parent, topic..."
            className="w-full rounded-2xl border border-[#F7D4E3] bg-[#FFF8FB] pl-10 pr-4 py-2 text-sm outline-none focus:border-[#E8457A] focus:bg-white"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-3">
          {filtered.map((item) => {
            const meta = STATUS_META[item.status] || STATUS_META.received;
            const isSelected = activeInquiry?.id === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                className={cn(
                  "w-full text-left rounded-3xl border p-4 cursor-pointer",
                  isSelected
                    ? "bg-[#2A1621] text-white border-[#2A1621] shadow-md shadow-[#2A1621]/15"
                    : "bg-white text-[#2A1621] border-[#F7D4E3] hover:border-[#E8457A]/60"
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={cn(
                      "text-[11px] font-mono font-semibold",
                      isSelected ? "text-[#FFF6C5]" : "text-[#7D6E85]"
                    )}
                  >
                    {item.reference_code}
                  </span>
                  <Badge variant={meta.variant}>{meta.label}</Badge>
                </div>
                <p className="font-display text-sm font-bold mt-1.5">
                  {item.name}
                </p>
                <p
                  className={cn(
                    "text-xs font-medium mt-0.5",
                    isSelected ? "text-[#FFB3C8]" : "text-[#E8457A]"
                  )}
                >
                  {item.topic}
                </p>
                <p
                  className={cn(
                    "text-xs mt-1.5 line-clamp-2",
                    isSelected ? "text-white/75" : "text-[#7D6E85]"
                  )}
                >
                  {item.message}
                </p>
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-7">
          {activeInquiry ? (
            <div className="rounded-3xl bg-white border border-[#F7D4E3] p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#F7D4E3] pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-semibold text-[#7D6E85]">
                      {activeInquiry.reference_code}
                    </span>
                    <Badge
                      variant={
                        (STATUS_META[activeInquiry.status] || STATUS_META.received)
                          .variant
                      }
                    >
                      {(STATUS_META[activeInquiry.status] || STATUS_META.received).label}
                    </Badge>
                  </div>
                  <h3 className="font-display text-xl font-bold mt-1 text-[#2A1621]">
                    {activeInquiry.topic}
                  </h3>
                  <p className="text-xs text-[#7D6E85] mt-1 flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-[#2A1621]">
                      {activeInquiry.name}
                    </span>
                    <span>•</span>
                    <span className="inline-flex items-center gap-1">
                      <Mail className="w-3.5 h-3.5 text-[#E8457A]" />
                      {activeInquiry.email}
                    </span>
                    <span>•</span>
                    <span className="inline-flex items-center gap-1">
                      {activeInquiry.pet_type === "cat" ? (
                        <CatIcon className="w-3.5 h-3.5 text-[#E8457A]" />
                      ) : (
                        <DogIcon className="w-3.5 h-3.5 text-[#E8457A]" />
                      )}
                      {activeInquiry.pet_name || "Pet"}
                    </span>
                  </p>
                </div>

                <select
                  value={activeInquiry.status}
                  onChange={(e) =>
                    updateInquiryStatus(
                      activeInquiry.id,
                      e.target.value as InquiryStatus
                    )
                  }
                  className="rounded-xl border border-[#F7D4E3] bg-[#FFF8FB] px-3 py-2 text-xs font-semibold outline-none focus:border-[#E8457A] cursor-pointer"
                >
                  <option value="received">New (Received)</option>
                  <option value="in_progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                </select>
              </div>

              <div className="rounded-2xl bg-[#FFF8FB] border border-[#F7D4E3] p-5">
                <p className="text-sm text-[#2A1621] leading-relaxed">
                  {activeInquiry.message}
                </p>
                <p className="text-[11px] text-[#7D6E85] mt-3">
                  Received {formatDateTime(activeInquiry.created_at)}
                </p>
              </div>

              <form onSubmit={handleSendReply} className="space-y-3">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#5B4756]">
                  Quick Reply
                </label>
                <textarea
                  rows={4}
                  value={replyDraft}
                  onChange={(e) => setReplyDraft(e.target.value)}
                  placeholder={`Reply to ${activeInquiry.name}...`}
                  className="w-full rounded-2xl border border-[#F7D4E3] bg-[#FFF8FB] p-4 text-sm outline-none focus:border-[#E8457A] focus:bg-white transition"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#E8457A] to-[#D43F73] hover:brightness-105 text-white px-5 py-2.5 text-xs font-semibold shadow-sm cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Send Reply & Mark Resolved
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div className="rounded-3xl bg-white border border-[#F7D4E3] p-12 text-center text-sm text-[#7D6E85]">
              Select an inquiry to inspect its details.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
