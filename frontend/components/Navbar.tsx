"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { buttonVariants } from "@/components/ui/button";

const links = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Services" },
  { href: "/about", label: "About" },
  { href: "/chat", label: "Chat with Doctor" },
];

export default function Navbar() {
  const pathname = usePathname();

  if (pathname === "/chat") {
    return null;
  }

  return (
    <header className="sticky top-0 z-50 py-3">
      <div className="surface-card navbar rounded-2xl px-3 md:px-5">
        <div className="navbar-start gap-2">
          <div className="dropdown lg:hidden">
            <label tabIndex={0} className={buttonVariants({ variant: "ghost", size: "sm", className: "btn-square" })} aria-label="Open menu">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </label>
            <ul tabIndex={0} className="menu menu-sm dropdown-content z-50 mt-3 w-64 rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
              {links.slice(0, 3).map((link) => (
                <li key={link.href}>
                  <Link href={link.href}>{link.label}</Link>
                </li>
              ))}
              <li className="mt-2 px-2 pb-2">
                <Link href="/chat" className={buttonVariants({ className: "w-full" })}>
                  Chat with Doctor
                </Link>
              </li>
            </ul>
          </div>

          <Link href="/" className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-6 w-6">
                <path d="M10 4a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v6h6a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1h-6v6a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1v-6H4a1 1 0 0 1-1-1v-2a1 1 0 0 1 1-1h6V4Z" />
              </svg>
            </span>
            <span>
              <span className="block text-[17px] font-semibold leading-tight text-slate-900">Shastho Bondhu</span>
              <span className="block font-bangla text-sm leading-tight text-slate-500">স্বাস্থ্য বন্ধু</span>
            </span>
          </Link>
        </div>

        <div className="navbar-center hidden lg:flex">
          <nav className="flex items-center gap-1 rounded-xl bg-slate-50 p-1">
            {links.slice(0, 3).map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                    active ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="navbar-end hidden lg:flex">
          <Link href="/chat" className={buttonVariants({ size: "sm" })}>
            Chat with Doctor
          </Link>
        </div>
      </div>
    </header>
  );
}
