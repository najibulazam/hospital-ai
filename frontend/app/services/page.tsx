const services = [
  {
    icon: "🩺",
    titleEn: "General Health",
    titleBn: "সাধারণ স্বাস্থ্য",
    descriptionEn: "Everyday wellness support for fever, cold, pain, and basic health questions.",
    descriptionBn: "জ্বর, সর্দি, ব্যথা ও সাধারণ স্বাস্থ্য প্রশ্নে সহজ সহায়তা।",
  },
  {
    icon: "🧾",
    titleEn: "Symptoms",
    titleBn: "লক্ষণ বিশ্লেষণ",
    descriptionEn: "Understand what your symptoms may suggest and when to seek urgent care.",
    descriptionBn: "আপনার লক্ষণ কী বোঝাতে পারে এবং কখন জরুরি চিকিৎসা দরকার তা বুঝতে সহায়তা।",
  },
  {
    icon: "💊",
    titleEn: "Medicines",
    titleBn: "ওষুধ তথ্য",
    descriptionEn: "Get guidance on medicine usage, timing, and safety precautions.",
    descriptionBn: "ওষুধ সেবনের নিয়ম, সময় এবং নিরাপত্তা সম্পর্কে সহায়তা।",
  },
  {
    icon: "🧠",
    titleEn: "Mental Health",
    titleBn: "মানসিক স্বাস্থ্য",
    descriptionEn: "Support for stress, anxiety, sleep concerns, and emotional wellbeing.",
    descriptionBn: "স্ট্রেস, উদ্বেগ, ঘুমের সমস্যা ও মানসিক সুস্থতা নিয়ে দিকনির্দেশনা।",
  },
  {
    icon: "🧒",
    titleEn: "Child Health",
    titleBn: "শিশু স্বাস্থ্য",
    descriptionEn: "Child-friendly information for common symptoms and growth concerns.",
    descriptionBn: "শিশুর সাধারণ লক্ষণ, যত্ন ও বৃদ্ধি সংক্রান্ত পরামর্শ।",
  },
  {
    icon: "👩",
    titleEn: "Women's Health",
    titleBn: "নারী স্বাস্থ্য",
    descriptionEn: "Helpful guidance on women's health topics with respectful language.",
    descriptionBn: "নারী স্বাস্থ্যের বিষয়গুলোতে সহজ ও সম্মানজনক ভাষায় সহায়তা।",
  },
];

export default function ServicesPage() {
  return (
    <section className="space-y-6 pb-8 md:space-y-8">
      <header className="surface-card space-y-2 rounded-2xl p-6">
        <h1 className="text-3xl font-bold text-slate-900">Health Services</h1>
        <p className="font-bangla text-lg text-slate-700">আমাদের সেবা</p>
        <p className="max-w-3xl text-slate-700">
          Bilingual AI-assisted services designed for everyday health needs of Bangladeshi families.
        </p>
      </header>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {services.map((service) => (
          <article key={service.titleEn} className="surface-card rounded-2xl p-5 transition hover:-translate-y-0.5 hover:shadow-md">
            <div className="space-y-2">
              <span className="text-3xl" aria-hidden="true">
                {service.icon}
              </span>
              <h2 className="text-xl font-semibold text-slate-900">{service.titleEn}</h2>
              <p className="font-bangla font-medium text-slate-700">{service.titleBn}</p>
              <p className="text-sm text-slate-700">{service.descriptionEn}</p>
              <p className="font-bangla text-sm text-slate-600">{service.descriptionBn}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
