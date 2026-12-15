import * as React from "react";
import {
  AlertCircle,
  CheckCircle2,
  Inbox,
  Loader2,
  RefreshCw,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useI18n } from "@/lib/i18n";

interface LoadingPanelProps {
  label?: string;
}

/**
 * Calm healthcare skeleton loader used during async workspace hydration.
 */
export function LoadingPanel({
  label = "Loading synthetic demo workspace...",
}: LoadingPanelProps) {
  const { t } = useI18n();
  return (
    <div className="space-y-5" role="status" aria-live="polite">
      <div className="flex items-center gap-2.5 text-sm font-medium text-[#174B35]">
        <Loader2 className="h-4 w-4 animate-spin" />
        <span>{t(label)}</span>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[1, 2, 3].map((idx) => (
          <Card key={idx}>
            <CardContent className="p-5 space-y-3">
              <div className="h-3 w-24 rounded-full bg-[#E5F0E7] animate-pulse" />
              <div className="h-7 w-16 rounded-lg bg-[#E5F0E7] animate-pulse" />
              <div className="h-3 w-full rounded-full bg-[#F5F8F5] animate-pulse" />
            </CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardContent className="p-6 space-y-3">
          <div className="h-4 w-48 rounded-full bg-[#E5F0E7] animate-pulse" />
          <div className="h-40 w-full rounded-xl bg-[#F5F8F5] animate-pulse" />
        </CardContent>
      </Card>
    </div>
  );
}

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  actionLabel,
  onAction,
  className,
}: EmptyStateProps) {
  const { t } = useI18n();
  return (
    <div
      className={cn(
        "rounded-2xl border border-dashed border-[#CFE0D4] bg-[#F5F8F5]/65 p-8 text-center flex flex-col items-center justify-center gap-3",
        className
      )}
    >
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E5F0E7] text-[#174B35]">
        <Icon className="h-5 w-5" />
      </div>
      <div className="space-y-1 max-w-md">
        <p className="text-sm font-semibold text-[#26332B]">{t(title)}</p>
        <p className="text-xs text-[#55665C] leading-relaxed">{t(description)}</p>
      </div>
      {actionLabel && onAction && (
        <Button variant="outline" size="sm" onClick={onAction} className="mt-1">
          {t(actionLabel)}
        </Button>
      )}
    </div>
  );
}

interface StatusBannerProps {
  variant: "success" | "error";
  message: string;
  onRetry?: () => void;
  onDismiss?: () => void;
}

export function StatusBanner({
  variant,
  message,
  onRetry,
  onDismiss,
}: StatusBannerProps) {
  const { t } = useI18n();
  const isError = variant === "error";
  return (
    <div
      role={isError ? "alert" : "status"}
      className={cn(
        "rounded-xl border px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm",
        isError
          ? "border-[#ECC8CA] bg-[#FBEBEC] text-[#8E2A32]"
          : "border-[#C6DEC9] bg-[#E5F0E7] text-[#174B35]"
      )}
    >
      <div className="flex items-center gap-2.5">
        {isError ? (
          <AlertCircle className="h-4 w-4 shrink-0" />
        ) : (
          <CheckCircle2 className="h-4 w-4 shrink-0" />
        )}
        <span className="font-medium">{t(message)}</span>
      </div>
      <div className="flex items-center gap-2">
        {onRetry && (
          <Button variant="outline" size="sm" onClick={onRetry}>
            <RefreshCw className="h-3.5 w-3.5" />
            <span>{t("Retry")}</span>
          </Button>
        )}
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            className="text-xs underline underline-offset-2 opacity-80 hover:opacity-100 cursor-pointer"
          >
            {t("Dismiss")}
          </button>
        )}
      </div>
    </div>
  );
}
