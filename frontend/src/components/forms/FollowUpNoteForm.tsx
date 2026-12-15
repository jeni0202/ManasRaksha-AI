"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { FilePlus2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { StatusBanner } from "@/components/ui/feedback";
import { nextDemoId } from "@/lib/utils";
import type { FollowUpNote } from "@/types";
import { useI18n } from "@/lib/i18n";

const followUpSchema = z.object({
  contactMode: z.enum([
    "Phone Check-in",
    "In-Person Session",
    "Secure Message",
    "Care Plan Review",
  ]),
  summary: z
    .string()
    .trim()
    .min(10, "Please write at least 10 characters summarizing the human follow-up.")
    .max(500, "Keep summary under 500 characters."),
  nextAction: z
    .string()
    .trim()
    .min(5, "Please specify a brief next step.")
    .max(200, "Keep next step under 200 characters."),
});

type FollowUpFormValues = z.infer<typeof followUpSchema>;

interface FollowUpNoteFormProps {
  caseCode: string;
  onAddNote: (note: FollowUpNote) => Promise<void>;
}

export function FollowUpNoteForm({ caseCode, onAddNote }: FollowUpNoteFormProps) {
  const { t } = useI18n();
  const [savedMsg, setSavedMsg] = React.useState<string | null>(null);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FollowUpFormValues>({
    resolver: zodResolver(followUpSchema),
    defaultValues: {
      contactMode: "Phone Check-in",
      summary: "",
      nextAction: "",
    },
  });

  const onSubmit = async (values: FollowUpFormValues) => {
    setErrorMsg(null);
    setSavedMsg(null);
    try {
      const newNote: FollowUpNote = {
        id: nextDemoId("fn"),
        date: new Date().toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }),
        author: "Dr. Ananya Deshmukh (Demo)",
        contactMode: values.contactMode,
        summary: values.summary,
        nextAction: values.nextAction,
      };

      await onAddNote(newNote);
      setSavedMsg(`Follow-up note saved for ${caseCode}.`);
      reset({
        contactMode: values.contactMode,
        summary: "",
        nextAction: "",
      });
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to save follow-up note."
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
      {savedMsg && (
        <StatusBanner
          variant="success"
          message={savedMsg}
          onDismiss={() => setSavedMsg(null)}
        />
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="followup-mode">{t("Outreach Mode")} ({caseCode})</Label>
          <Select id="followup-mode" {...register("contactMode")}>
            <option value="Phone Check-in">{t("Phone Check-in")}</option>
            <option value="In-Person Session">{t("In-Person Session")}</option>
            <option value="Secure Message">{t("Secure Message")}</option>
            <option value="Care Plan Review">{t("Care Plan Review")}</option>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="followup-next">{t("Planned Next Step")}</Label>
          <Input
            id="followup-next"
            placeholder={t("e.g., Schedule legal aid orientation on Dec 15")}
            {...register("nextAction")}
          />
          {errors.nextAction && (
            <p className="text-xs text-[#8E2A32]">{errors.nextAction.message}</p>
          )}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="followup-summary">{t("Human Follow-up Observation")}</Label>
        <Textarea
          id="followup-summary"
          className="min-h-[84px]"
          placeholder={t("Document empathetic outreach outcomes, beneficiary preferences, and support coordination...")}
          {...register("summary")}
        />
        {errors.summary && (
          <p className="text-xs text-[#8E2A32]">{errors.summary.message}</p>
        )}
      </div>

      <div className="flex items-center justify-between gap-3 flex-wrap">
        <span className="text-xs text-[#55665C]">
          {t("Saved in the demo workspace for")} {caseCode}.
        </span>
        <Button type="submit" size="sm" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>{t("Saving Note...")}</span>
            </>
          ) : (
            <>
              <FilePlus2 className="h-4 w-4" />
              <span>{t("Add Follow-up Note")}</span>
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
