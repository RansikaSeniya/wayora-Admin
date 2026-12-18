"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, Loader2, Lock, Mail, PawPrint } from "lucide-react";
import { useAdminData } from "@/context/AdminDataContext";

export default function AdminLoginPage() {
  const router = useRouter();
  const { login } = useAdminData();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const result = await login(email, password);
    setSubmitting(false);
    if (!result.ok) {
      setError(result.error || "Unable to sign in.");
      return;
    }
    router.push("/");
  };

  return (
    <main
      className="min-h-screen w-full flex items-center justify-center p-5 relative overflow-hidden text-[#2A1621]"
      style={{
        background:
          "radial-gradient(70% 80% at 50% 45%, #FFB3C8 0%, #FF8FB1 45%, #FF6F9C 100%)",
      }}
    >
      <div className="font-display absolute top-[14%] inset-x-0 text-center text-[17vw] font-bold text-white/10 leading-none select-none pointer-events-none">
        WAYORA
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 24 }}
        className="relative z-10 w-full max-w-md rounded-[34px] bg-white/95 backdrop-blur-xl border border-white/80 p-8 sm:p-10 shadow-[0_30px_70px_-15px_rgba(140,20,70,0.38)]"
      >
        <div className="flex items-center gap-3 mb-7">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FF6F9C] to-[#E8457A] text-white shadow-md shadow-[#E8457A]/30">
            <PawPrint className="w-5 h-5 fill-current" />
          </div>
          <div>
            <p className="font-display text-2xl font-bold tracking-wide text-[#2A1621] leading-none">
              WAYORA
            </p>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#E8457A] font-semibold mt-1">
              Admin Console
            </p>
          </div>
        </div>

        <h1 className="font-display text-2xl font-bold text-[#2A1621]">
          Welcome back
        </h1>
        <p className="mt-1 text-sm text-[#7D6E85]">
          Sign in to manage Wayora orders, recipes, meal plans, and pet parents.
        </p>

        {error && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-5 rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-medium text-rose-700"
          >
            {error}
          </motion.div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#5B4756] mb-1.5">
              Admin Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#E8457A] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@wayorapets.com"
                autoComplete="email"
                className="w-full rounded-2xl border border-[#F7D4E3] bg-[#FFF4F8] pl-10 pr-4 py-3 text-sm text-[#2A1621] outline-none focus:border-[#E8457A] focus:bg-white transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#5B4756] mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#E8457A] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
                className="w-full rounded-2xl border border-[#F7D4E3] bg-[#FFF4F8] pl-10 pr-4 py-3 text-sm text-[#2A1621] outline-none focus:border-[#E8457A] focus:bg-white transition"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full mt-2 inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#E8457A] to-[#D43F73] hover:brightness-105 text-white font-semibold text-sm py-3.5 shadow-lg shadow-[#E8457A]/30 disabled:opacity-60 cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Signing in...
              </>
            ) : (
              <>
                Sign In to Dashboard
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      </motion.div>
    </main>
  );
}
