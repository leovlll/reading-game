"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

export function Textarea({ className, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-base outline-none",
        "focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10",
        "disabled:bg-zinc-100",
        className,
      )}
      {...props}
    />
  );
}


