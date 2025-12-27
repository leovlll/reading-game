"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

const nav = [
  { href: "/", label: "首頁" },
  { href: "/dashboard", label: "選題" },
  { href: "/person-quiz", label: "人物問答" },
  { href: "/music-quiz", label: "音樂問答" },
  { href: "/bank", label: "題庫管理" },
  { href: "/settings", label: "設定" },
];

export function NavBar() {
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-10 border-b-2 border-violet-200/80 bg-gradient-to-r from-violet-50/90 via-purple-50/90 to-fuchsia-50/90 shadow-lg backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-3">
        <div className="font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 text-lg sm:text-xl truncate max-w-xs sm:max-w-none drop-shadow-sm">
          第三屆雷丁小學雞問題大賽
        </div>
        <nav className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
          {nav.map((n) => {
            const active = pathname === n.href;
            return (
              <Link
                key={n.href}
                href={n.href}
                className={cn(
                  "rounded-xl px-2 sm:px-3 py-2 text-sm sm:text-base font-semibold transition-colors whitespace-nowrap",
                  active ? "bg-gradient-to-r from-violet-600 to-purple-600 text-white shadow-md" : "text-slate-700 hover:bg-violet-100/50 hover:text-violet-700",
                )}
              >
                {n.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}


