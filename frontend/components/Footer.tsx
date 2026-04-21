"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Footer() {
  const pathname = usePathname();

  if (pathname === "/chat") {
    return null;
  }

  return (
    <footer className="py-8 md:py-10">
      <div className="surface-card grid gap-8 rounded-2xl p-5 text-sm text-slate-700 md:grid-cols-3 md:p-7">
        <section className="space-y-2">
          <h3 className="text-base font-semibold text-slate-900">Shastho Bondhu | স্বাস্থ্য বন্ধু</h3>
          <p>Copyright {new Date().getFullYear()} Shastho Bondhu. All rights reserved.</p>
          <p className="font-bangla">স্বাস্থ্য বন্ধু বাংলাদেশের সাধারণ মানুষের জন্য একটি স্বাস্থ্য সহায়ক প্ল্যাটফর্ম।</p>
        </section>

        <section className="space-y-2">
          <h3 className="text-base font-semibold text-slate-900">Quick Links</h3>
          <div className="grid grid-cols-2 gap-2">
            <Link href="/" className="rounded-lg px-2 py-1.5 hover:bg-slate-100">
              Home
            </Link>
            <Link href="/services" className="rounded-lg px-2 py-1.5 hover:bg-slate-100">
              Services
            </Link>
            <Link href="/about" className="rounded-lg px-2 py-1.5 hover:bg-slate-100">
              About
            </Link>
            <Link href="/chat" className="rounded-lg px-2 py-1.5 hover:bg-slate-100">
              Chat
            </Link>
          </div>
        </section>

        <section className="space-y-2 rounded-xl border border-amber-200 bg-amber-50 p-3">
          <h3 className="text-base font-semibold text-slate-900">Emergency & Medical Notice</h3>
          <p>
            Emergency number: <span className="font-semibold text-error">999</span>
          </p>
          <p className="font-bangla">জরুরি অবস্থায় দ্রুত ৯৯৯ নম্বরে কল করুন।</p>
          <p className="text-xs text-slate-600">
            DGDA-aligned medicine information only. This AI does not replace licensed physician advice.
          </p>
        </section>
      </div>
    </footer>
  );
}
