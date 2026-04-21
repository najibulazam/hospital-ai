import type { Metadata } from "next";
import { Anek_Bangla } from "next/font/google";
import type { ReactNode } from "react";

import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";

import "./globals.css";

const anekBangla = Anek_Bangla({
  subsets: ["bengali", "latin"],
  variable: "--font-anek-bangla",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Shastho Bondhu | স্বাস্থ্য বন্ধু",
  description:
    "A trusted AI health companion for Bangladeshi families. বাংলাদেশের মানুষের জন্য বিশ্বস্ত এআই স্বাস্থ্য সহায়ক।",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="bn" data-theme="shastho" className={anekBangla.variable}>
      <body className="min-h-screen bg-base-200 font-sans text-slate-800 antialiased">
        <div className="mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 md:px-6">
          <Navbar />
          <main className="flex-1 py-5 md:py-8">{children}</main>
          <Footer />
        </div>
      </body>
    </html>
  );
}
