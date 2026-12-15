"use client";

import * as React from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { HeartHandshake, Loader2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { SegmentedTabs } from "@/components/ui/tabs";
import { StatusBanner } from "@/components/ui/feedback";
import { MOOD_OPTIONS, cn, getMoodMeta, nextDemoId } from "@/lib/utils";
import type {
  CheckInEntry,
  CheckInMode,
  MoodOption,
  PreferredLanguage,
} from "@/types";
import { languageLabel, useI18n } from "@/lib/i18n";

const checkInSchema = z
  .object({
    entryMode: z.enum(["mood", "text"]),
    mood: z.enum([
      "calm",
      "hopeful",
      "tired",
      "anxious",
      "overwhelmed",
      "distressed",
    ]),
    sleepRested: z.number().min(1).max(5),
    safetyComfort: z.number().min(1).max(5),
    note: z
      .string()
      .max(500, "Please keep your reflection under 500 characters.")
      .optional(),
    supportRequested: z.boolean(),
  })
  .superRefine((data, ctx) => {
    if (data.entryMode === "text" && (!data.note || data.note.trim().length < 8)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["note"],
        message:
          "For a text-based check-in, please share at least a few words (8+ characters) about how you are feeling today.",
      });
    }
  });

type CheckInFormValues = z.infer<typeof checkInSchema>;

interface DailyCheckInFormProps {
  language: PreferredLanguage;
  promptHeadline: string;
  onSubmitCheckIn: (entry: CheckInEntry) => Promise<void>;
}

export function DailyCheckInForm({
  language,
  promptHeadline,
  onSubmitCheckIn,
}: DailyCheckInFormProps) {
  const { t } = useI18n();
  const [submittedNotice, setSubmittedNotice] = React.useState<string | null>(null);
  const [errorNotice, setErrorNotice] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CheckInFormValues>({
    resolver: zodResolver(checkInSchema),
    defaultValues: {
      entryMode: "mood",
      mood: "calm",
      sleepRested: 4,
      safetyComfort: 4,
      note: "",
      supportRequested: false,
    },
  });

  const entryMode = useWatch({ control, name: "entryMode" });
  const selectedMood = useWatch({ control, name: "mood" });
  const sleepRested = useWatch({ control, name: "sleepRested" });
  const safetyComfort = useWatch({ control, name: "safetyComfort" });
  const supportRequested = useWatch({ control, name: "supportRequested" });

  const onSubmit = async (values: CheckInFormValues) => {
    setErrorNotice(null);
    setSubmittedNotice(null);

    try {
      const moodMeta = getMoodMeta(values.mood as MoodOption);
      const computedScore = Number(
        Math.min(
          10,
          Math.max(
            1,
            moodMeta.defaultScore * 0.65 +
              ((values.sleepRested + values.safetyComfort) / 2) * 0.7
          )
        ).toFixed(1)
      );

      const now = new Date();
      const newEntry: CheckInEntry = {
        id: nextDemoId("chk"),
        dateLabel: now.toLocaleDateString("en-US", {
          month: "short",
          day: "2-digit",
        }),
        timestamp: now.toLocaleString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }),
        mood: values.mood,
        wellbeingScore: computedScore,
        sleepRested: values.sleepRested,
        safetyComfort: values.safetyComfort,
        note:
          values.note?.trim() ||
          "Checked in quietly without adding written notes.",
        language,
        supportRequested: values.supportRequested,
        entryMode: values.entryMode,
      };

      await onSubmitCheckIn(newEntry);
      setSubmittedNotice(
        `Check-in saved (${moodMeta.label}, index ${computedScore}/10). Your history and well-being trend chart have been updated.`
      );
      reset({
        entryMode: values.entryMode,
        mood: values.mood,
        sleepRested: 4,
        safetyComfort: 4,
        note: "",
        supportRequested: false,
      });
    } catch (err) {
      setErrorNotice(
        err instanceof Error
          ? err.message
          : "Unable to save your check-in right now. Please try again."
      );
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedTabs<CheckInMode>
          value={entryMode}
          onChange={(mode) => {
            setValue("entryMode", mode, { shouldValidate: false });
            setErrorNotice(null);
          }}
          options={[
            { value: "mood", label: "Quick Mood + Optional Note" },
            { value: "text", label: "Text-Based Check-in" },
          ]}
        />
        <span className="inline-flex items-center gap-1 text-[11px] text-[#174B35] bg-[#E5F0E7] px-2.5 py-1 rounded-full">
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>{t("Never required to describe incidents")}</span>
        </span>
      </div>

      {errorNotice && (
        <StatusBanner
          variant="error"
          message={errorNotice}
          onDismiss={() => setErrorNotice(null)}
        />
      )}

      {submittedNotice && (
        <StatusBanner
          variant="success"
          message={submittedNotice}
          onDismiss={() => setSubmittedNotice(null)}
        />
      )}

      <div className="space-y-2">
        <Label className="text-base font-semibold text-[#174B35]">
          {promptHeadline}
        </Label>
        <p className="text-xs text-[#55665C]">
          {t("Choose the option that best reflects your moment right now. There are no wrong answers.")}
        </p>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3 pt-1">
          {MOOD_OPTIONS.map((option) => {
            const active = selectedMood === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() =>
                  setValue("mood", option.value, { shouldValidate: true })
                }
                className={cn(
                  "rounded-xl border p-3.5 text-left transition-all cursor-pointer",
                  active
                    ? "border-[#174B35] bg-[#E5F0E7]/65 ring-2 ring-[#174B35]/20"
                    : "border-[#DCE7DF] bg-white hover:border-[#8BAF96] hover:bg-[#F5F8F5]"
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-[#26332B]">
                    {t(option.label)}
                  </span>
                  <span
                    className={cn(
                      "h-2.5 w-2.5 rounded-full border",
                      active
                        ? "bg-[#174B35] border-[#174B35]"
                        : "bg-white border-[#B9CBBF]"
                    )}
                  />
                </div>
                <p className="mt-1 text-xs text-[#55665C] leading-snug">
                  {t(option.gentleDescription)}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="rounded-xl border border-[#DCE7DF] bg-[#F5F8F5]/70 p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="sleep-scale">{t("How rested did you feel?")}</Label>
            <span className="text-xs font-semibold text-[#174B35]">
              {sleepRested} / 5
            </span>
          </div>
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => setValue("sleepRested", num)}
                className={cn(
                  "flex-1 h-9 rounded-lg border text-xs font-semibold transition-colors cursor-pointer",
                  sleepRested === num
                    ? "bg-[#174B35] text-white border-[#174B35]"
                    : "bg-white text-[#47584E] border-[#DCE7DF] hover:border-[#8BAF96]"
                )}
              >
                {num}
              </button>
            ))}
          </div>
          <p className="text-[11px] text-[#55665C]">
            {t("1 = Very tired • 5 = Well rested")}
          </p>
        </div>

        <div className="rounded-xl border border-[#DCE7DF] bg-[#F5F8F5]/70 p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="safety-scale">
              {t("Sense of calm & safety today")}
            </Label>
            <span className="text-xs font-semibold text-[#174B35]">
              {safetyComfort} / 5
            </span>
          </div>
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => setValue("safetyComfort", num)}
                className={cn(
                  "flex-1 h-9 rounded-lg border text-xs font-semibold transition-colors cursor-pointer",
                  safetyComfort === num
                    ? "bg-[#174B35] text-white border-[#174B35]"
                    : "bg-white text-[#47584E] border-[#DCE7DF] hover:border-[#8BAF96]"
                )}
              >
                {num}
              </button>
            ))}
          </div>
          <p className="text-[11px] text-[#55665C]">
            {t("1 = Unsettled • 5 = Comfortable")}
          </p>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <Label htmlFor="checkin-note">
            {entryMode === "text"
              ? `${t("Text-based check-in reflection")} (${languageLabel(language)}) *`
              : `${t("Optional text reflection")} (${languageLabel(language)})`}
          </Label>
          <span className="text-[11px] text-[#55665C]">
            {t("Share only what feels comfortable today")}
          </span>
        </div>
        <Textarea
          id="checkin-note"
          placeholder={
            entryMode === "text"
              ? t("Write a few sentences about how your day is going, your energy, or anything supportive you need right now...")
              : t("Write a brief thought if you wish—for example, how your morning went, what helped you rest, or anything on your mind...")
          }
          {...register("note")}
        />
        {errors.note && (
          <p className="text-xs text-[#8E2A32]">
            {t(errors.note.message ?? "")}
          </p>
        )}
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-[#DCE7DF] bg-[#F5F8F5] p-4">
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={supportRequested}
            onChange={(e) => setValue("supportRequested", e.target.checked)}
            className="mt-1 h-4 w-4 rounded border-[#8BAF96] accent-[#174B35]"
          />
          <span className="text-sm text-[#26332B]">
            <span className="font-medium block">
              {t("Flag for a gentle human check-in")}
            </span>
            <span className="text-xs text-[#55665C]">
              {t("Marks this entry for human review in the counsellor demo view without sending external alerts.")}
            </span>
          </span>
        </label>

        <Button type="submit" disabled={isSubmitting} className="shrink-0">
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>{t("Saving Check-in...")}</span>
            </>
          ) : (
            <>
              <HeartHandshake className="h-4 w-4" />
              <span>
                {entryMode === "text"
                  ? t("Submit Text Check-in")
                  : t("Save Daily Check-in")}
              </span>
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
