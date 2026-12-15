"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, ShieldCheck, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { StatusBanner } from "@/components/ui/feedback";
import { DISTRICT_ZONES, LANGUAGE_OPTIONS } from "@/lib/mock-data";
import { registerFictionalVictim, type VictimWorkspaceData } from "@/lib/api-client";
import { languageLabel, useI18n } from "@/lib/i18n";

const registrationSchema = z.object({
  alias: z
    .string()
    .trim()
    .min(3, "Choose a fictional alias of at least 3 characters (e.g., Willow-204).")
    .max(32, "Keep the alias under 32 characters."),
  ageBand: z.enum(["18-24", "25-34", "35-44", "45+"]),
  districtZone: z.string().min(1, "Select a demonstration district zone."),
  preferredLanguage: z.enum([
    "English",
    "Hindi",
    "Marathi",
    "Tamil",
    "Bengali",
    "Telugu",
  ]),
  contactPreference: z.enum([
    "Confidential Chat",
    "Voice Callback",
    "Support Centre Visit",
  ]),
  password: z
    .string()
    .min(12, "Choose a password with at least 12 characters.")
    .max(128, "Password must be 128 characters or fewer."),
});

type RegistrationFormValues = z.infer<typeof registrationSchema>;

interface VictimRegistrationFormProps {
  /** Optional callback used when embedding registration directly inside /victim */
  onRegistered?: (workspace: VictimWorkspaceData) => void;
  redirectOnSuccess?: boolean;
}

export function VictimRegistrationForm({
  onRegistered,
  redirectOnSuccess = true,
}: VictimRegistrationFormProps) {
  const router = useRouter();
  const { t } = useI18n();
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [successMsg, setSuccessMsg] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegistrationFormValues>({
    resolver: zodResolver(registrationSchema),
    defaultValues: {
      alias: "Willow-204",
      ageBand: "25-34",
      districtZone: DISTRICT_ZONES[0].zoneName,
      preferredLanguage: "English",
      contactPreference: "Confidential Chat",
      password: "",
    },
  });

  const onSubmit = async (values: RegistrationFormValues) => {
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const workspace = await registerFictionalVictim(values);
      setSuccessMsg(
        `${t("Anonymous profile created for")} ${workspace.profile.alias} (${workspace.profile.anonymousId}).`
      );
      if (onRegistered) {
        onRegistered(workspace);
      }
      if (redirectOnSuccess) {
        router.push("/victim");
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? t(err.message)
          : t("Unable to create fictional demo profile right now.")
      );
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle>{t("Anonymous Beneficiary Registration (Fictional Data)")}</CardTitle>
            <CardDescription>
              {t("Create a pseudonymous demonstration profile without providing any legal name, address, or phone number.")}
            </CardDescription>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E5F0E7] px-3 py-1 text-xs font-medium text-[#174B35]">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>{t("Zero PII Required")}</span>
          </span>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {errorMsg && (
            <StatusBanner
              variant="error"
              message={errorMsg}
              onDismiss={() => setErrorMsg(null)}
            />
          )}
          {successMsg && (
            <StatusBanner variant="success" message={successMsg} />
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="reg-alias">{t("Fictional Alias / Pseudonym")}</Label>
              <Input
                id="reg-alias"
                placeholder={t("e.g., Willow-204 or Starling-11")}
                {...register("alias")}
              />
              {errors.alias && (
                <p className="text-xs text-[#8E2A32]">{errors.alias.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="reg-age">{t("Age Group")}</Label>
              <Select id="reg-age" {...register("ageBand")}>
                <option value="18-24">18 &ndash; 24</option>
                <option value="25-34">25 &ndash; 34</option>
                <option value="35-44">35 &ndash; 44</option>
                <option value="45+">45+</option>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="reg-password">{t("Account Password")}</Label>
              <Input
                id="reg-password"
                type="password"
                autoComplete="new-password"
                {...register("password")}
              />
              {errors.password && (
                <p className="text-xs text-[#8E2A32]">
                  {errors.password.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="reg-zone">{t("District Zone (Demo)")}</Label>
              <Select id="reg-zone" {...register("districtZone")}>
                {DISTRICT_ZONES.map((z) => (
                  <option key={z.zoneId} value={z.zoneName}>
                    {z.zoneName}
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="reg-lang">{t("Preferred Language")}</Label>
              <Select id="reg-lang" {...register("preferredLanguage")}>
                {LANGUAGE_OPTIONS.map((lang) => (
                  <option key={lang} value={lang}>
                    {languageLabel(lang)}
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="reg-contact">{t("Preferred Support Mode")}</Label>
              <Select id="reg-contact" {...register("contactPreference")}>
                <option value="Confidential Chat">{t("Confidential Chat")}</option>
                <option value="Voice Callback">{t("Voice Callback")}</option>
                <option value="Support Centre Visit">{t("Support Centre Visit")}</option>
              </Select>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-[#E6EEE8]">
            <p className="text-xs text-[#55665C]">
              {t("Generates a fresh anonymous account code and initializes an empty check-in history. Save the code and password to sign in again.")}
            </p>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>{t("Creating Profile...")}</span>
                </>
              ) : (
                <>
                  <UserPlus className="h-4 w-4" />
                  <span>{t("Register & Open Portal")}</span>
                </>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
