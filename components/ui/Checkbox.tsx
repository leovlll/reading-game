"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

export function Checkbox({
  className,
  label,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label?: string }) {
  return (
    <label className={cn("inline-flex items-center gap-2 select-none", className)}>
      <input type="checkbox" className="h-5 w-5 accent-zinc-900" {...props} />
      {label ? <span className="text-base">{label}</span> : null}
    </label>
  );
}


