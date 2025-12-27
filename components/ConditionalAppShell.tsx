"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { NavBar } from "./NavBar";

export function ConditionalAppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isDashboard = pathname === "/dashboard";

  return (
    <div className="flex min-h-screen flex-col text-zinc-900">
      <NavBar />
      <main
        className={[
          "mx-auto flex w-full max-w-6xl flex-1 flex-col min-h-0",
          isDashboard ? "px-0 py-0" : "px-4 py-6",
        ].join(" ")}
      >
        {children}
      </main>
      {!isDashboard && (
        <footer className="mx-auto w-full max-w-6xl flex-shrink-0 px-4 py-8 text-sm text-zinc-500/80 backdrop-blur-sm">
          Data: localStorage（無後端） · 匯入/匯出：JSON
        </footer>
      )}
    </div>
  );
}

