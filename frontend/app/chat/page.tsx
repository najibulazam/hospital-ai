import Link from "next/link";

import ChatWidget from "@/components/ChatWidget";

export default function ChatPage() {
  return (
    <section className="-mx-4 flex min-h-[calc(100vh-3rem)] flex-col bg-base-200 px-4 py-2 md:-mx-0 md:rounded-2xl md:border md:border-base-300 md:bg-base-100 md:p-4">
      <Link href="/" className="mb-3 inline-flex w-fit items-center text-sm font-medium text-primary hover:underline">
        ← Home
      </Link>
      <div className="flex-1">
        <ChatWidget />
      </div>
    </section>
  );
}
