"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Lock, Mail, PawPrint, ShieldCheck } from "lucide-react";
import { useAdminData } from "@/context/AdminDataContext";

export default function AdminLoginPage() {
  const router = useRouter();
  const { login } = useAdminData();
  const [email, setEmail] = useState("admin@wayorapets.com");
  const [password, setPassword] = useState("wayora2026");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const result = await login(email, password);
    setSubmitting(false);
    if (!result.ok) {
      setError(result.error || "Sign in failed.");
      return;
    }
    router.push("/");
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-[#F5F3EE]">
      {/* Left Brand Showcase */}
      <div className="hidden lg:flex flex-col justify-between bg-[#1A1A1A] text-[#F7F4EE] p-12 relative overflow-hidden">
        <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#E76F51]/20 blur-3xl pointer-events-none" />
        <div className="absolute -left-24 -bottom-24 h-80 w-80 rounded-full bg-[#FAB294]/15 blur-3xl pointer-events-none" />

        <div className="relative flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#F98055] to-[#E76F51] text-white">
            <PawPrint className="w-6 h-6" />
          </div>
          <div>
            <p className="font-display text-2xl font-bold tracking-tight">Wayora</p>
            <p className="text-xs uppercase tracking-[0.2em] text-[#FAB294]">
              Admin Operations
            </p>
          </div>
        </div>

        <div className="relative max-w-md space-y-5">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1 text-xs font-medium text-[#FAB294]">
            <ShieldCheck className="w-4 h-4" />
            Internal Kitchen & Fulfillment Console
          </span>
          <h2 className="font-display text-4xl font-bold leading-tight">
            Fresh pet nutrition, orchestrated with precision.
          </h2>
          <p className="text-sm text-white/65 leading-relaxed">
            Monitor cold-chain delivery temperatures, manage custom meal plan
            subscriptions, update vet-formulated recipes, and support pet parents
            from one unified dashboard.
          </p>
        </div>

        <div className="relative flex items-center justify-between text-xs text-white/45 border-t border-white/10 pt-6">
          <span>Wayora Pet Nutrition • Admin v1.0</span>
          <span>Connected to wayora_db schema</span>
        </div>
      </div>

      {/* Right Sign-In Form */}
      <div className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md rounded-3xl bg-white border border-[#E5E0D8] p-8 sm:p-10 shadow-sm">
          <div className="flex items-center gap-3 lg:hidden mb-8">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#F98055] to-[#E76F51] text-white">
              <PawPrint className="w-5 h-5" />
            </div>
            <div>
              <p className="font-display text-xl font-bold">Wayora Admin</p>
              <p className="text-xs text-[#6B625B]">Operations Console</p>
            </div>
          </div>

          <h1 className="font-display text-2xl font-bold text-[#1A1A1A]">
            Sign in to Admin Studio
          </h1>
          <p className="mt-1.5 text-sm text-[#6B625B]">
            Use your Wayora staff credentials or continue with the prefilled demo
            admin account.
          </p>

          {error && (
            <div className="mt-5 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#524B45] mb-1.5">
                Staff Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#8C8279] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@wayorapets.com"
                  className="w-full rounded-xl border border-[#DFDBD2] bg-[#FAF8F5] pl-10 pr-4 py-2.5 text-sm text-[#1A1A1A] outline-none focus:border-[#E76F51] focus:bg-white transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#524B45] mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#8C8279] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-[#DFDBD2] bg-[#FAF8F5] pl-10 pr-4 py-2.5 text-sm text-[#1A1A1A] outline-none focus:border-[#E76F51] focus:bg-white transition"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-[#1A1A1A] hover:bg-[#E76F51] text-white font-semibold text-sm py-3 transition-colors disabled:opacity-60 cursor-pointer"
            >
              {submitting ? "Signing in..." : "Enter Admin Dashboard"}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-6 rounded-2xl bg-[#F7F4EE] border border-[#E5E0D8] p-4 text-xs text-[#524B45]">
            <p className="font-semibold text-[#1A1A1A]">Demo Credentials</p>
            <p className="mt-1">
              Email: <code className="font-mono">admin@wayorapets.com</code>
            </p>
            <p>
              Password: <code className="font-mono">wayora2026</code>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
