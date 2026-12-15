import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useI18n } from "@/lib/i18n";

interface StatCardProps {
  title: string;
  value: string | number;
  helperText: string;
  icon: LucideIcon;
  tone?: "primary" | "sage" | "warm" | "neutral";
}

export function StatCard({
  title,
  value,
  helperText,
  icon: Icon,
  tone = "primary",
}: StatCardProps) {
  const { t } = useI18n();
  const iconTone: Record<NonNullable<StatCardProps["tone"]>, string> = {
    primary: "bg-[#E5F0E7] text-[#174B35]",
    sage: "bg-[#EEF4EF] text-[#32634A]",
    warm: "bg-[#FDF6E9] text-[#8B5E17]",
    neutral: "bg-[#F3F5F2] text-[#45564C]",
  };

  return (
    <Card className="hover:shadow-[0_6px_20px_-6px_rgba(23,75,53,0.1)]">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <p className="text-xs font-medium uppercase tracking-wider text-[#55665C]">
              {t(title)}
            </p>
            <p className="font-serif text-2xl sm:text-3xl font-semibold text-[#174B35]">
              {value}
            </p>
          </div>
          <div
            className={cn(
              "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
              iconTone[tone]
            )}
          >
            <Icon className="h-5 w-5" />
          </div>
        </div>
        <p className="mt-3 text-xs text-[#55665C] leading-relaxed">{t(helperText)}</p>
      </CardContent>
    </Card>
  );
}
