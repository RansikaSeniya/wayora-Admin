"use client";

import React, { useMemo, useState } from "react";
import { CheckCircle2, Mail, Search, Send } from "lucide-react";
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
  const [selectedId, setSelectedId] = useState<number>(
    inquiries[0]?.id ?? 0
  );
  const [replyDraft, setReplyDraft] = useState("");
  const [replySentBanner, setReplySentBanner] = useState<string | null>(null);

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

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeInquiry || !replyDraft.trim()) return;
    updateInquiryStatus(activeInquiry.id, "resolved");
    setReplySentBanner(
      `Reply queued for ${activeInquiry.email} and ticket ${activeInquiry.reference_code} marked Resolved.`
    );
    setReplyDraft("");
    setTimeout(() => setReplySentBanner(null), 4000);
  };

  return (
    <div className="space-y-6">
      {/* Filter Bar */}
      <div className="rounded-3xl bg-white border border-[#E5E0D8] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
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
                    "rounded-full px-4 py-1.5 text-xs font-semibold transition cursor-pointer",
                    statusFilter === st
                      ? "bg-[#1A1A1A] text-white"
                      : "bg-[#F5F3EE] text-[#524B45] hover:bg-[#EAE6DD]"
                  )}
                >
                  {st === "all"
                    ? "All"
                    : STATUS_META[st].label}{" "}
                  ({count})
                </button>
              );
            }
          )}
        </div>

        <div className="relative md:w-72">
          <Search className="w-4 h-4 text-[#8C8279] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ticket #, parent, topic..."
            className="w-full rounded-xl border border-[#DFDBD2] bg-[#FAF8F5] pl-10 pr-4 py-2 text-sm outline-none focus:border-[#E76F51] focus:bg-white"
          />
        </div>
      </div>

      {/* Split Inbox */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left List */}
        <div className="lg:col-span-5 space-y-3">
          {filtered.map((item) => {
            const meta = STATUS_META[item.status];
            const isSelected = activeInquiry?.id === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                className={cn(
                  "w-full text-left rounded-3xl border p-4 transition cursor-pointer",
                  isSelected
                    ? "bg-[#1A1A1A] text-[#F7F4EE] border-[#1A1A1A] shadow-sm"
                    : "bg-white text-[#1A1A1A] border-[#E5E0D8] hover:border-[#E76F51]/50"
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={cn(
                      "text-[11px] font-mono font-semibold",
                      isSelected ? "text-[#FAB294]" : "text-[#8C8279]"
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
                    isSelected ? "text-[#FAB294]" : "text-[#E76F51]"
                  )}
                >
                  {item.topic}
                </p>
                <p
                  className={cn(
                    "text-xs mt-1.5 line-clamp-2",
                    isSelected ? "text-white/70" : "text-[#6B625B]"
                  )}
                >
                  {item.message}
                </p>
              </button>
            );
          })}
        </div>

        {/* Right Detail Panel */}
        <div className="lg:col-span-7">
          {activeInquiry ? (
            <div className="rounded-3xl bg-white border border-[#E5E0D8] p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#ECE9E2] pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-semibold text-[#8C8279]">
                      {activeInquiry.reference_code}
                    </span>
                    <Badge variant={STATUS_META[activeInquiry.status].variant}>
                      {STATUS_META[activeInquiry.status].label}
                    </Badge>
                  </div>
                  <h3 className="font-display text-xl font-bold mt-1">
                    {activeInquiry.topic}
                  </h3>
                  <p className="text-xs text-[#6B625B] mt-1 flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-[#1A1A1A]">
                      {activeInquiry.name}
                    </span>
                    <span>•</span>
                    <span className="inline-flex items-center gap-1">
                      <Mail className="w-3.5 h-3.5" />
                      {activeInquiry.email}
                    </span>
                    <span>•</span>
                    <span className="inline-flex items-center gap-1">
                      {activeInquiry.pet_type === "cat" ? (
                        <CatIcon className="w-3.5 h-3.5 text-[#E76F51]" />
                      ) : (
                        <DogIcon className="w-3.5 h-3.5 text-[#E76F51]" />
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
                  className="rounded-xl border border-[#DFDBD2] bg-[#FAF8F5] px-3 py-2 text-xs font-semibold outline-none focus:border-[#E76F51] cursor-pointer"
                >
                  <option value="received">New (Received)</option>
                  <option value="in_progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                </select>
              </div>

              <div className="rounded-2xl bg-[#FAF8F5] border border-[#ECE9E2] p-5">
                <p className="text-sm text-[#1A1A1A] leading-relaxed">
                  {activeInquiry.message}
                </p>
                <p className="text-[11px] text-[#8C8279] mt-3">
                  Received {formatDateTime(activeInquiry.created_at)}
                </p>
              </div>

              {replySentBanner && (
                <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs font-semibold text-emerald-800 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  {replySentBanner}
                </div>
              )}

              <form onSubmit={handleSendReply} className="space-y-3">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#524B45]">
                  Nutritionist Reply
                </label>
                <textarea
                  rows={4}
                  value={replyDraft}
                  onChange={(e) => setReplyDraft(e.target.value)}
                  placeholder={`Write a helpful response to ${activeInquiry.name} regarding ${activeInquiry.pet_name || "their pet"}...`}
                  className="w-full rounded-2xl border border-[#DFDBD2] bg-[#FAF8F5] p-4 text-sm outline-none focus:border-[#E76F51] focus:bg-white transition"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#1A1A1A] hover:bg-[#E76F51] text-white px-5 py-2.5 text-xs font-semibold transition cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Send Reply & Mark Resolved
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div className="rounded-3xl bg-white border border-[#E5E0D8] p-12 text-center text-sm text-[#6B625B]">
              Select an inquiry to inspect its details.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
