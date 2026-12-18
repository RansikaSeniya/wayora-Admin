import React from "react";
import { cn } from "@/lib/utils";

type BadgeVariant =
  | "neutral"
  | "coral"
  | "emerald"
  | "amber"
  | "sky"
  | "rose"
  | "dark";

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  neutral: "bg-[#ECE9E2] text-[#3F3A36] border-[#DFDBD2]",
  coral: "bg-[#FFF1EC] text-[#C85334] border-[#F9D0C2]",
  emerald: "bg-emerald-50 text-emerald-700 border-emerald-200",
  amber: "bg-amber-50 text-amber-800 border-amber-200",
  sky: "bg-sky-50 text-sky-700 border-sky-200",
  rose: "bg-rose-50 text-rose-700 border-rose-200",
  dark: "bg-[#1A1A1A] text-[#F7F4EE] border-[#1A1A1A]",
};

export function Badge({
  children,
  variant = "neutral",
  className,
}: {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium tracking-tight",
        VARIANT_CLASSES[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
