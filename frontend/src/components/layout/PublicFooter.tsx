import Link from "next/link";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { Lock, HeartHandshake } from "lucide-react";
import { useI18n } from "@/lib/i18n";

export function PublicFooter() {
  const { t } = useI18n();
  return (
    <footer className="border-t border-[#DCE7DF] bg-[#F5F8F5] text-[#26332B]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="md:col-span-2 space-y-4">
            <BrandLogo href="/" />
            <p className="max-w-md text-sm leading-relaxed text-[#55665C]">
              {t("ManasRaksha AI is a trauma-informed digital well-being and early distress monitoring prototype designed to connect survivors with dignified, human-led care without invasive questioning.")}
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D4E2D7] bg-white px-3.5 py-1.5 text-xs font-medium text-[#174B35]">
              <Lock className="h-3.5 w-3.5" />
              <span>{t("Prototype Environment • Synthetic Demonstration Data Only")}</span>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#174B35]">
              {t("Platform Portals")}
            </h4>
            <ul className="space-y-2 text-sm text-[#55665C]">
              <li>
                <Link href="/login" className="hover:text-[#174B35] transition-colors">
                  {t("Role Selection & Demo Login")}
                </Link>
              </li>
              <li>
                <Link href="/victim" className="hover:text-[#174B35] transition-colors">
                  {t("Victim Support Portal")}
                </Link>
              </li>
              <li>
                <Link href="/counsellor" className="hover:text-[#174B35] transition-colors">
                  {t("Counsellor Dashboard")}
                </Link>
              </li>
              <li>
                <Link href="/district" className="hover:text-[#174B35] transition-colors">
                  {t("District Officer Dashboard")}
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#174B35]">
              {t("Care Principles")}
            </h4>
            <ul className="space-y-2 text-sm text-[#55665C]">
              <li>
                <Link href="/#how-it-works" className="hover:text-[#174B35] transition-colors">
                  {t("How Well-being Check-ins Work")}
                </Link>
              </li>
              <li>
                <Link href="/#human-support" className="hover:text-[#174B35] transition-colors">
                  {t("Human-in-the-Loop Intervention")}
                </Link>
              </li>
              <li>
                <Link href="/#privacy" className="hover:text-[#174B35] transition-colors">
                  {t("Privacy & Anonymity Architecture")}
                </Link>
              </li>
            </ul>
            <div className="pt-2 flex items-center gap-2 text-xs text-[#55665C]">
              <HeartHandshake className="h-4 w-4 text-[#174B35] shrink-0" />
              <span>{t("AI assists human judgement; it never replaces care teams.")}</span>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-[#DCE7DF] pt-6 text-xs text-[#55665C] sm:flex-row sm:items-center">
          <p>
            {t("ManasRaksha AI — Intelligent Victim Well-being and Early Distress Monitoring System.")}
          </p>
          <p>{t("Demo UI only. No active AI diagnostics or external notifications are connected.")}</p>
        </div>
      </div>
    </footer>
  );
}
