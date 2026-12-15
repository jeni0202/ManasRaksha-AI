import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "outline" | "muted" | "warning" | "alert";
}

export function Badge({
  className,
  variant = "default",
  ...props
}: BadgeProps) {
  const styles: Record<NonNullable<BadgeProps["variant"]>, string> = {
    default: "bg-[#E5F0E7] text-[#174B35] border-[#C6DEC9]",
    outline: "bg-white text-[#26332B] border-[#DCE7DF]",
    muted: "bg-[#F5F8F5] text-[#55665C] border-[#E2EAE4]",
    warning: "bg-[#FDF6E9] text-[#7D5315] border-[#EFE0BC]",
    alert: "bg-[#FBEBEC] text-[#8E2A32] border-[#ECC8CA]",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        styles[variant],
        className
      )}
      {...props}
    />
  );
}
