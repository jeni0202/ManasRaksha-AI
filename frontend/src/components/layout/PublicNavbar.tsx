"use client";

import * as React from "react";
import Link from "next/link";
import { Menu, X, ArrowRight } from "lucide-react";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { Button } from "@/components/ui/button";
import { LanguageSelector } from "@/components/layout/LanguageSelector";
import { useI18n } from "@/lib/i18n";

export function PublicNavbar() {
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const { t } = useI18n();
  const navLinks = [
    { href: "/#how-it-works", label: t("How It Works") },
    { href: "/#features", label: t("Capabilities") },
    { href: "/#wellbeing", label: t("Well-being Model") },
    { href: "/#human-support", label: t("Human Care") },
    { href: "/#privacy", label: t("Privacy") },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#DCE7DF]/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <BrandLogo href="/" />

        <nav className="hidden md:flex items-center gap-7">
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-[#47584E] hover:text-[#174B35] transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <LanguageSelector />
          <Link href="/victim">
            <Button variant="ghost" size="sm">
              {t("Victim Portal")}
            </Button>
          </Link>
          <Link href="/login">
            <Button size="sm" className="gap-1.5">
              <span>{t("Demo Login")}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          className="inline-flex md:hidden h-9 w-9 items-center justify-center rounded-xl border border-[#DCE7DF] text-[#26332B] hover:bg-[#F5F8F5] cursor-pointer"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-[#DCE7DF] bg-white px-4 py-4 space-y-3">
          <nav className="flex flex-col space-y-2">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2 text-sm font-medium text-[#26332B] hover:bg-[#F5F8F5]"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="pt-2 border-t border-[#E8EFEA] flex flex-col gap-2">
            <LanguageSelector className="h-10 w-full" />
            <Link href="/victim" onClick={() => setMobileOpen(false)}>
              <Button variant="outline" className="w-full">
                {t("Victim Support Portal")}
              </Button>
            </Link>
            <Link href="/login" onClick={() => setMobileOpen(false)}>
              <Button className="w-full">{t("Open Demo Login")}</Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
