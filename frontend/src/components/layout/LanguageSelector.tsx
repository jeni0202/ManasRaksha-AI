"use client";

import { Languages } from "lucide-react";
import { Select } from "@/components/ui/select";
import { UI_LANGUAGES, languageLabel, useI18n } from "@/lib/i18n";
import type { PreferredLanguage } from "@/types";

interface LanguageSelectorProps {
  className?: string;
  onLanguageChange?: (language: PreferredLanguage) => void;
}

export function LanguageSelector({
  className,
  onLanguageChange,
}: LanguageSelectorProps) {
  const { language, setLanguage, t } = useI18n();

  return (
    <label className="flex items-center gap-1.5">
      <Languages className="h-4 w-4 shrink-0 text-[#174B35]" />
      <Select
        aria-label={t("Select website language")}
        value={language}
        onChange={(event) => {
          const nextLanguage = event.target.value as PreferredLanguage;
          setLanguage(nextLanguage);
          onLanguageChange?.(nextLanguage);
        }}
        className={className ?? "h-9 w-32 sm:w-36 text-xs"}
      >
        {UI_LANGUAGES.map((option) => (
          <option key={option} value={option}>
            {languageLabel(option)}
          </option>
        ))}
      </Select>
    </label>
  );
}
