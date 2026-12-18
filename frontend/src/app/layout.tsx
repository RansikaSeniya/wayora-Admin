import type { Metadata } from "next";
import { Outfit, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { AdminDataProvider } from "@/context/AdminDataContext";
import { AdminShell } from "@/components/AdminShell";

const outfit = Outfit({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Wayora Admin — Pet Nutrition Operations Dashboard",
  description:
    "Manage Wayora orders, cold-chain deliveries, recipes, meal plans, pet parents, reviews, and customer inquiries.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${outfit.variable} ${jakarta.variable}`}>
      <body className="min-h-screen bg-[#F5F3EE] text-[#1A1A1A] font-sans antialiased selection:bg-[#E76F51] selection:text-white">
        <AdminDataProvider>
          <AdminShell>{children}</AdminShell>
        </AdminDataProvider>
      </body>
    </html>
  );
}
