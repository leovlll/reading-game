"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

export function Select({ className, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "h-11 w-full rounded-xl border border-zinc-300 bg-white px-3 text-base outline-none",
        "focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10",
        "disabled:bg-zinc-100",
        className,
      )}
      {...props}
    />
  );
}


