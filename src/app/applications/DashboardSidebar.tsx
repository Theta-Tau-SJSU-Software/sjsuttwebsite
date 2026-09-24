"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState } from "react";
import logo from "../../../public/images/logo.png";
import { logoutAction } from "@/app/auth/actions";

export interface SidebarItem {
  href: string;
  label: string;
  /** When true, only highlight on an exact path match (not sub-paths). */
  exact?: boolean;
}

export default function DashboardSidebar({
  items,
  email,
  roleLabel,
}: {
  items: SidebarItem[];
  email: string | null;
  roleLabel: string;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const nav = (
    <nav className="flex flex-col gap-1">
      {items.map((item) => {
        const active = item.exact
          ? pathname === item.href
          : pathname === item.href || pathname.startsWith(item.href + "/");
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setOpen(false)}
            className={`rounded-md px-3 py-2 text-sm transition-colors ${
              active
                ? "bg-[#fecb33] text-[#141416] font-medium"
                : "text-[#d4d4d8] hover:bg-[#1f1f22] hover:text-white"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <>
      {/* Mobile top bar */}
      <div className="md:hidden flex items-center justify-between border-b border-[#2a2a2e] px-4 py-3">
        <Link href="/" className="text-sm text-[#a1a1aa] hover:text-white">
          ← Theta Tau
        </Link>
        <button
          onClick={() => setOpen((v) => !v)}
          className="text-[#fecb33] text-sm"
          aria-expanded={open}
        >
          {open ? "Close" : "Menu"}
        </button>
      </div>

      {/* Mobile collapsible panel */}
      {open && (
        <div className="md:hidden border-b border-[#2a2a2e] px-4 py-4 space-y-4">
          {nav}
          <div className="pt-2 border-t border-[#2a2a2e]">
            <p className="text-xs text-[#71717a] mb-1 truncate">{email}</p>
            <p className="text-xs text-[#71717a] mb-3">{roleLabel}</p>
            <form action={logoutAction}>
              <button
                type="submit"
                className="text-sm text-[#fecb33] hover:text-white"
              >
                Logout
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Desktop sidebar */}
      <aside className="hidden md:flex md:flex-col md:w-60 md:shrink-0 border-r border-[#2a2a2e] p-4 min-h-screen">
        <Link
          href="/"
          className="flex items-center gap-2 mb-6 text-[#a1a1aa] hover:text-white transition-colors"
        >
          <Image src={logo} alt="Theta Tau" width={22} height={22} />
          <span className="text-sm">← Back to site</span>
        </Link>
        <p className="text-[#fecb33] text-xs uppercase tracking-wide mb-4">
          Command Center
        </p>
        {nav}
        <div className="mt-auto pt-4 border-t border-[#2a2a2e]">
          <p className="text-xs text-[#71717a] mb-1 truncate" title={email ?? ""}>
            {email}
          </p>
          <p className="text-xs text-[#71717a] mb-3">{roleLabel}</p>
          <form action={logoutAction}>
            <button
              type="submit"
              className="text-sm text-[#fecb33] hover:text-white"
            >
              Logout
            </button>
          </form>
        </div>
      </aside>
    </>
  );
}
