"use client";

import { useI18n } from "@/lib/i18n";
import { PublicNavbar } from "@/components/layout/PublicNavbar";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { DemoLoginForm } from "@/components/forms/DemoLoginForm";
import { Badge } from "@/components/ui/badge";

export default function LoginPage() {
  const { t } = useI18n();
  return (
    <div className="min-h-screen flex flex-col bg-[#F5F8F5] text-[#26332B]">
      <PublicNavbar />

      <main className="flex-1 mx-auto w-full max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 space-y-2.5 text-center sm:text-left">
          <Badge variant="default">{t("Demo Access Portal")}</Badge>
          <h1 className="font-serif text-3xl font-semibold text-[#174B35]">
            {t("Role Selection & Demo Sign-In")}
          </h1>
          <p className="max-w-2xl text-sm sm:text-base text-[#55665C]">
            {t("Choose a stakeholder perspective to explore ManasRaksha AI. All records, charts, and notifications in this environment are synthetic demonstration data.")}
          </p>
        </div>

        <DemoLoginForm />
      </main>

      <PublicFooter />
    </div>
  );
}
