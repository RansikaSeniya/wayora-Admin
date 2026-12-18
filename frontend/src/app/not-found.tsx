import Link from "next/link";
import { ArrowLeft, PawPrint } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-[65vh] flex items-center justify-center p-6">
      <div className="max-w-md w-full rounded-3xl bg-white border border-[#F7D4E3] p-8 text-center shadow-sm">
        <div className="mx-auto h-12 w-12 rounded-2xl bg-[#FFE4EE] text-[#E8457A] flex items-center justify-center mb-4">
          <PawPrint className="w-6 h-6" />
        </div>
        <h2 className="font-display text-2xl font-bold text-[#2A1621]">
          Page Not Found
        </h2>
        <p className="mt-2 text-sm text-[#7D6E85]">
          The admin route you requested does not exist.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#E8457A] to-[#D43F73] text-white px-5 py-2.5 text-xs font-semibold shadow-sm"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Overview
        </Link>
      </div>
    </div>
  );
}
