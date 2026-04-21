const steps = [
  {
    icon: "💬",
    title: "Share Your Concern",
    titleBn: "সমস্যা লিখুন",
    description: "Type your symptoms or question in Bangla or English.",
  },
  {
    icon: "🤖",
    title: "AI Guidance",
    titleBn: "এআই নির্দেশনা",
    description: "Shastho Bondhu provides simple and culturally relevant guidance.",
  },
  {
    icon: "🏥",
    title: "Take Next Step",
    titleBn: "পরবর্তী পদক্ষেপ",
    description: "For serious issues, contact a qualified doctor or nearby hospital.",
  },
];

export default function AboutPage() {
  return (
    <section className="space-y-8 pb-8">
      <header className="rounded-3xl border border-base-300 bg-base-100 p-8">
        <h1 className="text-3xl font-bold text-slate-900">Our Mission</h1>
        <p className="mt-3 max-w-3xl text-slate-700">
          Shastho Bondhu aims to make reliable health information accessible to every Bangladeshi family through
          friendly, bilingual AI support.
        </p>
        <p className="mt-2 max-w-3xl font-bangla text-slate-700">
          স্বাস্থ্য বন্ধু বাংলাদেশের প্রতিটি পরিবারের কাছে সহজ, নির্ভরযোগ্য এবং বোধগম্য স্বাস্থ্য তথ্য পৌঁছে দিতে কাজ করে।
        </p>
      </header>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">How It Works</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {steps.map((step) => (
            <article key={step.title} className="rounded-2xl border border-base-300 bg-base-100 p-5 shadow-sm">
              <span className="text-3xl" aria-hidden="true">
                {step.icon}
              </span>
              <h3 className="mt-2 text-lg font-semibold text-slate-900">{step.title}</h3>
              <p className="font-bangla text-sm font-medium text-slate-700">{step.titleBn}</p>
              <p className="mt-2 text-sm text-slate-700">{step.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-warning/40 bg-warning/10 p-6">
        <h2 className="text-xl font-bold text-slate-900">AI Medical Disclaimer</h2>
        <p className="mt-2 text-slate-700">
          This platform provides AI-generated general information and does not replace professional medical diagnosis or
          treatment. Always consult a licensed doctor for serious symptoms.
        </p>
        <p className="mt-2 font-bangla text-slate-700">
          এটি একটি এআই-ভিত্তিক সহায়তা প্ল্যাটফর্ম, প্রকৃত ডাক্তারের বিকল্প নয়। গুরুতর উপসর্গে অবশ্যই নিবন্ধিত চিকিৎসকের
          পরামর্শ নিন।
        </p>
      </section>
    </section>
  );
}
