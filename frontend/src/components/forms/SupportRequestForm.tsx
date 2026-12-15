"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, PhoneCall } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { StatusBanner } from "@/components/ui/feedback";
import { nextDemoId } from "@/lib/utils";
import type { SupportRequest } from "@/types";
import { useI18n } from "@/lib/i18n";

const supportSchema = z.object({
  channel: z.enum(["Confidential Chat", "Voice Callback", "Support Centre Visit"]),
  preferredWindow: z.enum([
    "Morning (9 AM - 12 PM)",
    "Afternoon (12 PM - 4 PM)",
    "Evening (4 PM - 8 PM)",
    "As soon as possible",
  ]),
  comfortNote: z
    .string()
    .max(300, "Please keep this note under 300 characters.")
    .optional(),
});

type SupportFormValues = z.infer<typeof supportSchema>;

interface SupportRequestFormProps {
  onCreateRequest: (request: SupportRequest) => Promise<void>;
}

export function SupportRequestForm({ onCreateRequest }: SupportRequestFormProps) {
  const { t } = useI18n();
  const [confirmation, setConfirmation] = React.useState<string | null>(null);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<SupportFormValues>({
    resolver: zodResolver(supportSchema),
    defaultValues: {
      channel: "Confidential Chat",
      preferredWindow: "Afternoon (12 PM - 4 PM)",
      comfortNote: "",
    },
  });

  const onSubmit = async (values: SupportFormValues) => {
    setErrorMsg(null);
    setConfirmation(null);
    try {
      const now = new Date();
      const request: SupportRequest = {
        id: nextDemoId("sup"),
        createdAt: now.toLocaleString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }),
        channel: values.channel,
        preferredWindow: values.preferredWindow,
        comfortNote:
          values.comfortNote?.trim() || "General supportive check-in requested.",
        status: "Queued (Demo)",
      };

      await onCreateRequest(request);
      setConfirmation(
        "Support request recorded in demo queue. Note: real outreach notifications are not active in this prototype."
      );
      reset();
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Unable to queue support request right now."
      );
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {errorMsg && (
        <StatusBanner
          variant="error"
          message={errorMsg}
          onDismiss={() => setErrorMsg(null)}
        />
      )}
      {confirmation && (
        <StatusBanner
          variant="success"
          message={confirmation}
          onDismiss={() => setConfirmation(null)}
        />
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="support-channel">{t("Preferred way to connect")}</Label>
          <Select id="support-channel" {...register("channel")}>
            <option value="Confidential Chat">{t("Confidential Chat")}</option>
            <option value="Voice Callback">{t("Voice Callback")}</option>
            <option value="Support Centre Visit">{t("Support Centre Visit")}</option>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="support-window">{t("Comfortable time window")}</Label>
          <Select id="support-window" {...register("preferredWindow")}>
            <option value="Morning (9 AM - 12 PM)">{t("Morning (9 AM - 12 PM)")}</option>
            <option value="Afternoon (12 PM - 4 PM)">{t("Afternoon (12 PM - 4 PM)")}</option>
            <option value="Evening (4 PM - 8 PM)">{t("Evening (4 PM - 8 PM)")}</option>
            <option value="As soon as possible">{t("As soon as possible")}</option>
          </Select>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="comfort-note">
          {t("Anything you would like the care coordinator to know (optional)")}
        </Label>
        <Textarea
          id="comfort-note"
          className="min-h-[82px]"
          placeholder={t("e.g., Prefer female counsellor, or would like help with shelter/welfare paperwork.")}
          {...register("comfortNote")}
        />
        {errors.comfortNote && (
          <p className="text-xs text-[#8E2A32]">{errors.comfortNote.message}</p>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-[#55665C]">
          {t("Demo mode: records this request in the synthetic queue without sending external alerts.")}
        </p>
        <Button type="submit" variant="secondary" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>{t("Saving Request...")}</span>
            </>
          ) : (
            <>
              <PhoneCall className="h-4 w-4" />
              <span>{t("Request Human Support")}</span>
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
