import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";

const previewServices = [
  {
    title: "General Consultation",
    subtitle: "সাধারণ স্বাস্থ্য পরামর্শ",
    description: "Get easy-to-understand guidance for common health concerns.",
    icon: "🩺",
  },
  {
    title: "Symptom Checker",
    subtitle: "লক্ষণ বিশ্লেষণ",
    description: "Share your symptoms and receive clear, non-alarming suggestions.",
    icon: "🧾",
  },
  {
    title: "Medicine Info",
    subtitle: "ওষুধের তথ্য",
    description: "Understand dosage basics, precautions, and safe medicine usage.",
    icon: "💊",
  },
  {
    title: "Health Tips",
    subtitle: "স্বাস্থ্য টিপস",
    description: "Daily lifestyle recommendations for families in Bangladesh.",
    icon: "🥗",
  },
];

export default function HomePage() {
  return (
    <div className="space-y-10 pb-8 md:space-y-12">
      <section className="surface-card relative overflow-hidden rounded-3xl border border-emerald-200 bg-[linear-gradient(130deg,#ecfdf5_0%,#d1fae5_48%,#bbf7d0_100%)] p-8 shadow-xl md:p-12">
        <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-emerald-300/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 left-6 h-40 w-40 rounded-full bg-lime-300/15 blur-3xl" />

        <div className="relative z-10 max-w-3xl space-y-5">
          <span className="inline-block rounded-full border border-emerald-300 bg-white px-4 py-1 text-sm font-semibold tracking-wide text-emerald-900">
            Trusted AI Medical Assistant for Bangladesh
          </span>
          <h1 className="font-bangla text-4xl font-bold leading-tight text-gray-900 md:text-5xl">
            আপনার স্বাস্থ্য সঙ্গী
          </h1>
          <p className="font-bangla text-lg font-medium text-gray-800">
            স্বাস্থ্য বিষয়ক সাধারণ প্রশ্নের উত্তর, সহজ ভাষায় নির্দেশনা এবং পরিবারকেন্দ্রিক সহায়তা।
          </p>
          <p className="text-base text-gray-700">
            Your Health Companion for everyday medical guidance, symptom understanding, and trusted information.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/chat"
              className={buttonVariants({ size: "lg", className: "bg-emerald-700 text-white hover:bg-emerald-800" })}
            >
              চ্যাট শুরু করুন
            </Link>
            <Link
              href="/services"
              className={buttonVariants({
                size: "lg",
                variant: "outline",
                className: "border-emerald-700 bg-white text-emerald-900 hover:bg-emerald-50",
              })}
            >
              আমাদের সেবা
            </Link>
          </div>
        </div>
      </section>

      <section className="space-y-5">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold text-slate-900">Popular Services</h2>
          <p className="font-bangla text-slate-600">জনপ্রিয় স্বাস্থ্য সহায়তা সেবা</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {previewServices.map((service, index) => (
            <article key={service.title} className="surface-card rounded-2xl p-5 transition hover:-translate-y-0.5 hover:shadow-md">
              <div className="flex h-full flex-col gap-2">
                <span className="text-2xl" aria-hidden="true">
                  {service.icon}
                </span>
                <h3 className="text-lg font-semibold text-slate-900">
                  {index + 1}. {service.title}
                </h3>
                <p className="font-bangla text-sm text-slate-500">{service.subtitle}</p>
                <p className="text-sm text-slate-600">{service.description}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-error/30 bg-error/10 p-4 text-sm text-error">
        <p className="font-bangla font-semibold">এটি একটি AI সহায়তা পরিষেবা। জরুরি অবস্থায় ৯৯৯ কল করুন।</p>
      </section>

      <section className="muted-card rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-center gap-3 text-sm font-semibold text-emerald-700">
          <span className="rounded-full bg-emerald-100 px-4 py-2">AI powered</span>
          <span className="rounded-full bg-emerald-100 px-4 py-2">DGDA guidelines</span>
          <span className="rounded-full bg-emerald-100 px-4 py-2">Free to use</span>
        </div>
      </section>
    </div>
  );
}
