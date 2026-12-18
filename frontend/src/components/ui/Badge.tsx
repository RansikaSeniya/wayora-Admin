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
  neutral: "bg-[#FFF0F5] text-[#5B4756] border-[#F7D4E3]",
  coral: "bg-[#FFE4EE] text-[#C82A62] border-[#F9BDD3]",
  emerald: "bg-emerald-50 text-emerald-700 border-emerald-200",
  amber: "bg-amber-50 text-amber-800 border-amber-200",
  sky: "bg-sky-50 text-sky-700 border-sky-200",
  rose: "bg-rose-50 text-rose-700 border-rose-200",
  dark: "bg-[#2A1621] text-[#FFF6C5] border-[#2A1621]",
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
