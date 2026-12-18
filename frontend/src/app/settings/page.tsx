"use client";

import React, { useState } from "react";
import { CheckCircle2, RotateCcw, Save, Server, ThermometerSnowflake } from "lucide-react";
import { useAdminData } from "@/context/AdminDataContext";
import { API_BASE_URL } from "@/lib/api";

export default function SettingsPage() {
  const { settings, updateSettings, resetDemoData } = useAdminData();
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  return (
    <div className="max-w-3xl space-y-6">
      <form
        onSubmit={handleSave}
        className="rounded-3xl bg-white border border-[#E5E0D8] p-6 sm:p-8 space-y-6"
      >
        <div>
          <h2 className="font-display text-xl font-bold">
            Kitchen & Storefront Configuration
          </h2>
          <p className="text-xs text-[#6B625B] mt-1">
            Control cold-chain thresholds, subscription perks, and backend API
            connection mode.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#524B45] mb-1.5">
              Storefront Brand Name
            </label>
            <input
              value={settings.storeName}
              onChange={(e) => updateSettings({ storeName: e.target.value })}
              className="w-full rounded-xl border border-[#DFDBD2] bg-[#FAF8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#E76F51] focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#524B45] mb-1.5">
              Pet Care Support Email
            </label>
            <input
              type="email"
              value={settings.supportEmail}
              onChange={(e) => updateSettings({ supportEmail: e.target.value })}
              className="w-full rounded-xl border border-[#DFDBD2] bg-[#FAF8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#E76F51] focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#524B45] mb-1.5">
              Target Cold-Chain Temp
            </label>
            <div className="relative">
              <ThermometerSnowflake className="w-4 h-4 text-sky-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                value={settings.targetColdChainTemp}
                onChange={(e) =>
                  updateSettings({ targetColdChainTemp: e.target.value })
                }
                className="w-full rounded-xl border border-[#DFDBD2] bg-[#FAF8F5] pl-10 pr-3.5 py-2.5 text-sm outline-none focus:border-[#E76F51] focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#524B45] mb-1.5">
              Max Safe Delivery Temp
            </label>
            <input
              value={settings.maxSafeTemp}
              onChange={(e) => updateSettings({ maxSafeTemp: e.target.value })}
              className="w-full rounded-xl border border-[#DFDBD2] bg-[#FAF8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#E76F51] focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#524B45] mb-1.5">
              Free Shipping Threshold (USD)
            </label>
            <input
              type="number"
              value={settings.freeShippingThreshold}
              onChange={(e) =>
                updateSettings({
                  freeShippingThreshold: Number(e.target.value) || 0,
                })
              }
              className="w-full rounded-xl border border-[#DFDBD2] bg-[#FAF8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#E76F51] focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#524B45] mb-1.5">
              Subscription Discount (%)
            </label>
            <input
              type="number"
              value={settings.subscriptionDiscountPct}
              onChange={(e) =>
                updateSettings({
                  subscriptionDiscountPct: Number(e.target.value) || 0,
                })
              }
              className="w-full rounded-xl border border-[#DFDBD2] bg-[#FAF8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#E76F51] focus:bg-white"
            />
          </div>
        </div>

        {/* API Connection Card */}
        <div className="rounded-2xl bg-[#FAF8F5] border border-[#E5E0D8] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-xs font-bold text-[#1A1A1A]">
              <Server className="w-4 h-4 text-[#E76F51]" />
              Laravel Backend API Mode
            </span>
            <select
              value={settings.apiMode}
              onChange={(e) =>
                updateSettings({
                  apiMode: e.target.value as "demo" | "live",
                })
              }
              className="rounded-xl border border-[#DFDBD2] bg-white px-3 py-1.5 text-xs font-semibold outline-none focus:border-[#E76F51]"
            >
              <option value="demo">Demo Workspace Data</option>
              <option value="live">Live Laravel API</option>
            </select>
          </div>
          <p className="text-xs text-[#6B625B]">
            Configured endpoint:{" "}
            <code className="rounded bg-white px-1.5 py-0.5 border border-[#E5E0D8] font-mono text-[11px]">
              {API_BASE_URL}
            </code>
          </p>
        </div>

        <label className="flex items-center gap-3 text-xs font-semibold text-[#1A1A1A] cursor-pointer">
          <input
            type="checkbox"
            checked={settings.autoApproveFiveStarReviews}
            onChange={(e) =>
              updateSettings({
                autoApproveFiveStarReviews: e.target.checked,
              })
            }
            className="h-4 w-4 accent-[#E76F51]"
          />
          Auto-approve verified 5-star reviews on storefront
        </label>

        {savedNotice && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs font-semibold text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            Settings saved to current admin workspace.
          </div>
        )}

        <div className="pt-4 border-t border-[#ECE9E2] flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={resetDemoData}
            className="inline-flex items-center gap-2 rounded-xl border border-[#DFDBD2] bg-white hover:bg-[#FAF8F5] px-4 py-2.5 text-xs font-semibold text-[#524B45] transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Demo Data
          </button>

          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-[#1A1A1A] hover:bg-[#E76F51] text-white px-5 py-2.5 text-xs font-semibold transition cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            Save Configuration
          </button>
        </div>
      </form>
    </div>
  );
}
