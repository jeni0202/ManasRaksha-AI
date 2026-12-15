"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  UserRound,
  Stethoscope,
  Building2,
  ArrowRight,
  ShieldAlert,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { SegmentedTabs } from "@/components/ui/tabs";
import { StatusBanner } from "@/components/ui/feedback";
import { VictimRegistrationForm } from "@/components/forms/VictimRegistrationForm";
import { cn } from "@/lib/utils";
import { loginDemoAccount } from "@/lib/api-client";
import { DEMO_ROLE_PRESETS, saveDemoSession } from "@/lib/demo-auth";
import { useI18n } from "@/lib/i18n";
import type { UserRole } from "@/types";

const demoLoginSchema = z.object({
  role: z.enum(["victim", "counsellor", "district"]),
  displayName: z
    .string()
    .trim()
    .min(3, "Enter the username for this account.")
    .max(80, "Username must be under 80 characters."),
  passcode: z
    .string()
    .min(12, "Password must contain at least 12 characters.")
    .max(128),
});

type DemoLoginValues = z.infer<typeof demoLoginSchema>;

const ROLE_CARDS: {
  role: UserRole;
  icon: React.ComponentType<{ className?: string }>;
  audience: string;
}[] = [
  {
    role: "victim",
    icon: UserRound,
    audience: "Self-paced & Anonymous",
  },
  {
    role: "counsellor",
    icon: Stethoscope,
    audience: "Care Coordination Team",
  },
  {
    role: "district",
    icon: Building2,
    audience: "Aggregate Oversight",
  },
];

export function DemoLoginForm() {
  const router = useRouter();
  const { t } = useI18n();
  const [authTab, setAuthTab] = React.useState<"signin" | "register">("signin");
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm<DemoLoginValues>({
    resolver: zodResolver(demoLoginSchema),
    defaultValues: {
      role: "victim",
      displayName: DEMO_ROLE_PRESETS.victim.badgeCode,
      passcode: "",
    },
  });

  const selectedRole = useWatch({ control, name: "role" });

  const handleSelectRole = (role: UserRole) => {
    setValue("role", role, { shouldValidate: true });
    setValue("displayName", DEMO_ROLE_PRESETS[role].badgeCode, {
      shouldValidate: true,
    });
  };

  const onSubmit = async (values: DemoLoginValues) => {
    setErrorMsg(null);
    try {
      const session = await loginDemoAccount(
        values.displayName,
        values.passcode,
        values.role
      );
      saveDemoSession(session.role, session.username);
      router.push(DEMO_ROLE_PRESETS[values.role].route);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? t(err.message)
          : t("Unable to authenticate this account.")
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#DCE7DF] bg-[#E5F0E7]/65 p-4 flex items-start gap-3">
        <ShieldAlert className="h-5 w-5 text-[#174B35] shrink-0 mt-0.5" />
        <div className="text-xs sm:text-sm text-[#26332B] leading-relaxed">
          <span className="font-semibold text-[#174B35]">
            {t("Protected Demo Sign-In:")}
          </span>{" "}
          {t("Sign in with an account configured for the selected role. All records are synthetic; this prototype does not verify clinical credentials.")}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedTabs
          value={authTab}
          onChange={setAuthTab}
          options={[
            { value: "signin", label: t("Role Demo Sign-In") },
            { value: "register", label: t("Register Fictional Beneficiary") },
          ]}
        />
      </div>

      {authTab === "register" ? (
        <VictimRegistrationForm redirectOnSuccess />
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {errorMsg && (
            <StatusBanner
              variant="error"
              message={errorMsg}
              onDismiss={() => setErrorMsg(null)}
            />
          )}

          <div className="space-y-2.5">
            <Label className="text-sm font-semibold text-[#174B35]">
              {t("1. Select a Demo Portal Role")}
            </Label>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              {ROLE_CARDS.map(({ role, icon: Icon, audience }) => {
                const preset = DEMO_ROLE_PRESETS[role];
                const active = selectedRole === role;
                return (
                  <button
                    key={role}
                    type="button"
                    onClick={() => handleSelectRole(role)}
                    className={cn(
                      "rounded-2xl border p-4 text-left transition-all cursor-pointer flex flex-col justify-between gap-3",
                      active
                        ? "border-[#174B35] bg-white shadow-[0_6px_20px_-6px_rgba(23,75,53,0.16)] ring-2 ring-[#174B35]/20"
                        : "border-[#DCE7DF] bg-[#F5F8F5]/70 hover:bg-white hover:border-[#8BAF96]"
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div
                        className={cn(
                          "flex h-10 w-10 items-center justify-center rounded-xl",
                          active
                            ? "bg-[#174B35] text-white"
                            : "bg-[#E5F0E7] text-[#174B35]"
                        )}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <Badge variant={active ? "default" : "outline"}>
                        {t(audience)}
                      </Badge>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#26332B]">
                        {t(preset.title)}
                      </p>
                      <p className="mt-1 text-xs text-[#55665C] leading-relaxed">
                        {t(preset.subtitle)}
                      </p>
                    </div>
                    <span className="font-mono text-[11px] text-[#174B35]">
                      {t("Account:")} {preset.badgeCode}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <Card>
            <CardContent className="p-5 sm:p-6 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="demo-display-name">{t("Account Username")}</Label>
                  <Input
                    id="demo-display-name"
                    autoComplete="username"
                    {...register("displayName")}
                  />
                  {errors.displayName && (
                    <p className="text-xs text-[#8E2A32]">
                      {t(errors.displayName.message ?? "")}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="demo-passcode">{t("Account Password")}</Label>
                  <Input
                    id="demo-passcode"
                    type="password"
                    autoComplete="current-password"
                    {...register("passcode")}
                  />
                  {errors.passcode && (
                    <p className="text-xs text-[#8E2A32]">
                      {t(errors.passcode.message ?? "")}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[#E6EEE8]">
                <p className="text-xs text-[#55665C]">
                  {t("Continuing as")}{" "}
                  <span className="font-semibold text-[#174B35]">
                    {t(DEMO_ROLE_PRESETS[selectedRole].title)}
                  </span>{" "}
                  &rarr;{" "}
                  <span className="font-mono">
                    {DEMO_ROLE_PRESETS[selectedRole].route}
                  </span>
                </p>

                <Button type="submit" size="lg" disabled={isSubmitting} className="gap-2">
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>{t("Opening Workspace...")}</span>
                    </>
                  ) : (
                    <>
                      <span>{t("Enter Demo Workspace")}</span>
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </form>
      )}
    </div>
  );
}
