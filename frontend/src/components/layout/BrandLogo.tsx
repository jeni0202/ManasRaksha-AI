import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  href?: string;
  compact?: boolean;
  className?: string;
}

export function BrandLogo({
  href = "/",
  compact = false,
  className,
}: BrandLogoProps) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex items-center gap-2.5 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174B35]/40 rounded-lg",
        className
      )}
    >
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#174B35] text-white shadow-xs transition-transform duration-200 group-hover:scale-[1.03]">
        <ShieldCheck className="h-5 w-5 text-[#E5F0E7]" strokeWidth={1.8} />
      </span>
      {!compact && (
        <span className="flex flex-col leading-tight">
          <span className="font-serif text-lg font-semibold tracking-tight text-[#174B35]">
            ManasRaksha AI
          </span>
          <span className="text-[11px] font-medium tracking-wide text-[#55665C]">
            Well-being &amp; Early Care
          </span>
        </span>
      )}
    </Link>
  );
}
