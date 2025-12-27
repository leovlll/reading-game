"use client";

import * as React from "react";
import { NavBar } from "./NavBar";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900">
      <NavBar />
      <main className="mx-auto w-full max-w-6xl px-4 py-6">{children}</main>
      <footer className="mx-auto w-full max-w-6xl px-4 py-8 text-sm text-zinc-500">
        Data: localStorage（無後端） · 匯入/匯出：JSON
      </footer>
    </div>
  );
}


