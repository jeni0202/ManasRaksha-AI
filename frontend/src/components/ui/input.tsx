import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      "flex h-10 w-full rounded-xl border border-[#D4E0D7] bg-white px-3.5 py-2 text-sm text-[#26332B] placeholder:text-[#7E8F84] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174B35]/30 focus-visible:border-[#174B35] disabled:cursor-not-allowed disabled:opacity-50 transition-colors",
      className
    )}
    {...props}
  />
));
Input.displayName = "Input";
