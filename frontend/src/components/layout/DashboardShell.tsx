"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Menu,
  X,
  LogOut,
  ShieldAlert,
  Home,
  ArrowLeftRight,
  type LucideIcon,
} from "lucide-react";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { LanguageSelector } from "@/components/layout/LanguageSelector";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { clearDemoSession, DEMO_ROLE_PRESETS, getDemoSession } from "@/lib/demo-auth";
import { clearApiSession } from "@/lib/api-client";
import { useI18n } from "@/lib/i18n";
import type { DemoSession, PreferredLanguage, UserRole } from "@/types";

export interface SidebarNavItem {
  id: string;
  label: string;
  icon: LucideIcon;
  badge?: string | number;
}

interface DashboardShellProps {
  role: UserRole;
  portalTitle: string;
  portalSubtitle: string;
  navItems: SidebarNavItem[];
  activeSection: string;
  onSelectSection: (sectionId: string) => void;
  onLanguageChange?: (language: PreferredLanguage) => void;
  headerActions?: React.ReactNode;
  children: React.ReactNode;
}

const emptySubscribe = () => () => {};

export function DashboardShell({
  role,
  portalTitle,
  portalSubtitle,
  navItems,
  activeSection,
  onSelectSection,
  onLanguageChange,
  headerActions,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { t } = useI18n();
  const [sidebarOpen, setSidebarOpen] = React.useState(false);
  const isClient = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const session: DemoSession = React.useMemo(() => {
    const preset = DEMO_ROLE_PRESETS[role];
    if (isClient) {
      const existing = getDemoSession();
      if (existing && existing.role === role) {
        return existing;
      }
    }
    return {
      role,
      displayName: preset.displayName,
      badgeCode: preset.badgeCode,
      signedInAt: "Demo Active",
    };
  }, [isClient, role]);

  const handleSignOut = () => {
    clearApiSession();
    clearDemoSession();
    router.push("/login");
  };

  const portalSwitchLinks = [
    { href: "/victim", label: t("Victim Portal") },
    { href: "/counsellor", label: t("Counsellor") },
    { href: "/district", label: t("District Officer") },
  ];

  const renderSidebarBody = () => (
    <div className="flex h-full flex-col justify-between bg-[#F5F8F5] border-r border-[#DCE7DF] px-4 py-5">
      <div className="space-y-6">
        <div className="flex items-center justify-between px-1">
          <BrandLogo href="/" />
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="lg:hidden rounded-lg p-1.5 text-[#55665C] hover:bg-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="rounded-2xl border border-[#DCE7DF] bg-white p-3.5 shadow-2xs">
          <div className="flex items-center justify-between gap-2">
            <Badge variant="default" className="text-[11px]">
              {t("Demo Session")}
            </Badge>
            <span className="font-mono text-[11px] text-[#55665C]">
              {session?.badgeCode ?? DEMO_ROLE_PRESETS[role].badgeCode}
            </span>
          </div>
          <p className="mt-2 text-sm font-semibold text-[#26332B] truncate">
            {session?.displayName ?? DEMO_ROLE_PRESETS[role].displayName}
          </p>
          <p className="text-xs text-[#55665C]">{portalTitle}</p>
        </div>

        <nav className="space-y-1" aria-label="Portal sections">
          <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[#6A7C71]">
            Workspace
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectSection(item.id);
                  setSidebarOpen(false);
                }}
                className={cn(
                  "flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-all cursor-pointer",
                  isActive
                    ? "bg-[#174B35] text-white shadow-xs"
                    : "text-[#38493F] hover:bg-[#E5F0E7]/70 hover:text-[#174B35]"
                )}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {item.badge !== undefined && (
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[11px] font-semibold",
                      isActive
                        ? "bg-white/20 text-white"
                        : "bg-[#E5F0E7] text-[#174B35]"
                    )}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="space-y-1.5 border-t border-[#DCE7DF] pt-4">
          <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[#6A7C71] flex items-center gap-1.5">
            <ArrowLeftRight className="h-3 w-3" />
            <span>{t("Switch Demo Portal")}</span>
          </p>
          {portalSwitchLinks.map((link) => {
            const isCurrent = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  "block rounded-xl px-3 py-2 text-xs font-medium transition-colors",
                  isCurrent
                    ? "bg-[#E5F0E7] text-[#174B35] font-semibold"
                    : "text-[#55665C] hover:bg-white hover:text-[#174B35]"
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </div>
      </div>

      <div className="space-y-2 border-t border-[#DCE7DF] pt-4">
        <Link href="/" className="block">
          <Button variant="outline" size="sm" className="w-full justify-start">
            <Home className="h-4 w-4" />
            <span>{t("Public Overview")}</span>
          </Button>
        </Link>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleSignOut}
          className="w-full justify-start text-[#55665C] hover:text-[#174B35]"
        >
          <LogOut className="h-4 w-4" />
          <span>{t("Switch Role / Exit Demo")}</span>
        </Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-white text-[#26332B] flex">
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:block lg:w-72 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen">
        {renderSidebarBody()}
      </aside>

      {/* Mobile slide-over drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#174B35]/20 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full shadow-xl">
            {renderSidebarBody()}
          </aside>
        </div>
      )}

      {/* Main content area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="sticky top-0 z-30 border-b border-[#DCE7DF] bg-white/95 backdrop-blur-md px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open navigation sidebar"
                className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#DCE7DF] text-[#26332B] hover:bg-[#F5F8F5] cursor-pointer"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h1 className="font-serif text-lg sm:text-xl font-semibold text-[#174B35] truncate">
                    {portalTitle}
                  </h1>
                  <Badge variant="muted" className="hidden sm:inline-flex gap-1">
                    <ShieldAlert className="h-3 w-3 text-[#174B35]" />
                    <span>Synthetic Demo Data</span>
                  </Badge>
                </div>
                <p className="text-xs sm:text-sm text-[#55665C] truncate">
                  {portalSubtitle}
                </p>
              </div>
            </div>

            {headerActions && (
              <div className="flex items-center gap-2.5">{headerActions}</div>
            )}
            <LanguageSelector onLanguageChange={onLanguageChange} />
          </div>
        </header>

        <main className="flex-1 bg-[#F5F8F5]/55 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-6xl space-y-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
