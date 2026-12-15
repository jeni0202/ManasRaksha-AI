"use client";

import * as React from "react";
import {
  HeartHandshake,
  CalendarHeart,
  TrendingUp,
  History,
  PhoneCall,
  Languages,
  ShieldCheck,
  Search,
  Sparkles,
  UserPlus,
  RotateCcw,
} from "lucide-react";
import { DashboardShell, type SidebarNavItem } from "@/components/layout/DashboardShell";
import { StatCard } from "@/components/dashboard/StatCard";
import { WellbeingTrendChart } from "@/components/charts/WellbeingTrendChart";
import { DailyCheckInForm } from "@/components/forms/DailyCheckInForm";
import { SupportRequestForm } from "@/components/forms/SupportRequestForm";
import { VictimRegistrationForm } from "@/components/forms/VictimRegistrationForm";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EmptyState, LoadingPanel, StatusBanner } from "@/components/ui/feedback";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useI18n } from "@/lib/i18n";
import { languageLabel } from "@/lib/i18n";
import {
  fetchVictimWorkspace,
  resetSyntheticDemoData,
  submitCheckIn,
  submitSupportRequest,
  updateVictimLanguage,
  type VictimWorkspaceData,
} from "@/lib/api-client";
import {
  DEMO_VICTIM_PROFILE,
  LANGUAGE_OPTIONS,
  LANGUAGE_SUPPORT_COPY,
} from "@/lib/mock-data";
import { getMoodMeta, MOOD_OPTIONS } from "@/lib/utils";
import type {
  CheckInEntry,
  MoodOption,
  PreferredLanguage,
  SupportRequest,
  VictimProfile,
} from "@/types";

export function VictimPortalView() {
  const { language: uiLanguage, setLanguage, t } = useI18n();
  const [activeSection, setActiveSection] = React.useState("overview");
  const [loading, setLoading] = React.useState(true);
  const [languageSaving, setLanguageSaving] = React.useState(false);
  const [resetting, setResetting] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [statusMsg, setStatusMsg] = React.useState<string | null>(null);
  const [showRegistrationModal, setShowRegistrationModal] = React.useState(false);

  const [profile, setProfile] = React.useState<VictimProfile>(DEMO_VICTIM_PROFILE);
  const [checkIns, setCheckIns] = React.useState<CheckInEntry[]>([]);
  const [supportRequests, setSupportRequests] = React.useState<SupportRequest[]>([]);
  const [historySearch, setHistorySearch] = React.useState("");
  const [moodFilter, setMoodFilter] = React.useState<"all" | MoodOption>("all");

  const loadWorkspace = React.useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const data = await fetchVictimWorkspace();
      setProfile(data.profile);
      setCheckIns(data.checkIns);
      setSupportRequests(data.supportRequests);
      return true;
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Unable to load your synthetic demo workspace."
      );
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    let active = true;
    fetchVictimWorkspace()
      .then((data) => {
        if (!active) return;
        setProfile(data.profile);
        setCheckIns(data.checkIns);
        setSupportRequests(data.supportRequests);
      })
      .catch((err) => {
        if (!active) return;
        setErrorMsg(
          err instanceof Error
            ? err.message
            : "Unable to load your synthetic demo workspace."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const preferredLanguage = profile.preferredLanguage;
  const localizedCopy = LANGUAGE_SUPPORT_COPY[uiLanguage];

  const latestCheckIn = checkIns[checkIns.length - 1];
  const averageScore = React.useMemo(() => {
    if (checkIns.length === 0) return "0.0";
    const sum = checkIns.reduce((acc, item) => acc + item.wellbeingScore, 0);
    return (sum / checkIns.length).toFixed(1);
  }, [checkIns]);

  const filteredHistory = React.useMemo(() => {
    const query = historySearch.trim().toLowerCase();
    return [...checkIns]
      .reverse()
      .filter((entry) => {
        const matchesMood = moodFilter === "all" || entry.mood === moodFilter;
        const matchesQuery =
          !query ||
          entry.note.toLowerCase().includes(query) ||
          entry.timestamp.toLowerCase().includes(query) ||
          getMoodMeta(entry.mood).label.toLowerCase().includes(query);
        return matchesMood && matchesQuery;
      });
  }, [checkIns, historySearch, moodFilter]);

  const handleLanguageChange = async (lang: PreferredLanguage) => {
    setLanguage(lang);
    setErrorMsg(null);
    setLanguageSaving(true);
    try {
      const updated = await updateVictimLanguage(lang);
      setProfile(updated);
      setStatusMsg(t("Preferred language updated."));
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : t("Could not update language preference.")
      );
    } finally {
      setLanguageSaving(false);
    }
  };

  const handleAddCheckIn = async (entry: CheckInEntry) => {
    const updated = await submitCheckIn(entry);
    setProfile(updated.profile);
    setCheckIns(updated.checkIns);
    setSupportRequests(updated.supportRequests);
  };

  const handleAddSupportRequest = async (req: SupportRequest) => {
    const updatedRequests = await submitSupportRequest(req);
    setSupportRequests(updatedRequests);
  };

  const handleRegisteredProfile = (workspace: VictimWorkspaceData) => {
    setProfile(workspace.profile);
    setCheckIns(workspace.checkIns);
    setSupportRequests(workspace.supportRequests);
    setShowRegistrationModal(false);
    setStatusMsg(
      `Welcome, ${workspace.profile.alias} (${workspace.profile.anonymousId}). Your fictional profile is active—submit your first check-in below.`
    );
  };

  const handleResetDemo = async () => {
    setErrorMsg(null);
    setStatusMsg(null);
    setResetting(true);
    try {
      await resetSyntheticDemoData();
      const loaded = await loadWorkspace();
      if (!loaded) return;
      setStatusMsg("Your check-ins and support requests were cleared.");
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Unable to reset synthetic demo data."
      );
    } finally {
      setResetting(false);
    }
  };

  const navItems: SidebarNavItem[] = [
    { id: "overview", label: t("Welcome & Overview"), icon: Sparkles },
    { id: "checkin", label: t("Daily Check-in"), icon: CalendarHeart },
    { id: "trends", label: t("Well-being Trends"), icon: TrendingUp },
    {
      id: "history",
      label: t("Check-in History"),
      icon: History,
      badge: checkIns.length,
    },
    {
      id: "support",
      label: t("Human Support"),
      icon: PhoneCall,
      badge: supportRequests.length,
    },
    { id: "settings", label: t("Language & Profile"), icon: Languages },
  ];

  const showSection = (id: string) =>
    activeSection === "overview" || activeSection === id;

  return (
    <DashboardShell
      role="victim"
      portalTitle={t("Victim Support Portal")}
      portalSubtitle={t("Private, gentle daily well-being check-ins & support access")}
      navItems={navItems}
      activeSection={activeSection}
      onSelectSection={setActiveSection}
      onLanguageChange={handleLanguageChange}
      headerActions={
        <div className="flex items-center gap-2 flex-wrap">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowRegistrationModal((prev) => !prev)}
          >
            <UserPlus className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">
              {showRegistrationModal ? t("Close Registration") : t("New Fictional Profile")}
            </span>
          </Button>
        </div>
      }
    >
      {errorMsg && (
        <StatusBanner
          variant="error"
          message={errorMsg}
          onRetry={() => void loadWorkspace()}
          onDismiss={() => setErrorMsg(null)}
        />
      )}

      {statusMsg && (
        <StatusBanner
          variant="success"
          message={statusMsg}
          onDismiss={() => setStatusMsg(null)}
        />
      )}

      {showRegistrationModal && (
        <VictimRegistrationForm
          redirectOnSuccess={false}
          onRegistered={handleRegisteredProfile}
        />
      )}

      {loading ? (
        <LoadingPanel label={t("Loading your anonymous well-being workspace...")} />
      ) : (
        <>
          {/* Welcome & Anonymous Profile Banner */}
          <Card className="border-[#CFE0D4] bg-gradient-to-br from-[#F5F8F5] via-white to-[#E5F0E7]/45">
            <CardContent className="p-6">
              <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                <div className="space-y-2 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="default">
                      <ShieldCheck className="h-3 w-3" />
                      <span>{t("Anonymous Profile Active")}</span>
                    </Badge>
                    <span className="font-mono text-xs text-[#55665C]">
                      {profile.anonymousId}
                    </span>
                  </div>
                  <h2 className="font-serif text-2xl font-semibold text-[#174B35]">
                    {localizedCopy.greeting}, {profile.alias}
                  </h2>
                  <p className="text-sm text-[#47584E] leading-relaxed">
                    {localizedCopy.reassurance}
                  </p>
                </div>

                <div className="rounded-2xl border border-[#DCE7DF] bg-white p-4 sm:min-w-[270px] space-y-2 shadow-2xs">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#55665C]">{t("Anonymous Code")}</span>
                    <span className="font-mono font-semibold text-[#174B35]">
                      {profile.anonymousId}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#55665C]">{t("Region Tag")}</span>
                    <span className="font-medium text-[#26332B]">
                      {profile.districtCode}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#55665C]">{t("Assigned Team")}</span>
                    <span className="font-medium text-[#26332B]">
                      {profile.supportTeamLabel}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#55665C]">{t("Preferred Language")}</span>
                    <span className="font-semibold text-[#174B35]">
                      {languageLabel(preferredLanguage)}
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Summary KPI Row */}
          {activeSection === "overview" && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <StatCard
                title={t("Recorded Check-ins")}
                value={checkIns.length}
                helperText={t("Every small check-in helps track your comfort over time.")}
                icon={CalendarHeart}
                tone="primary"
              />
              <StatCard
                title={t("Average Comfort Index")}
                value={checkIns.length > 0 ? `${averageScore} / 10` : "—"}
                helperText={`Latest mood: ${
                  latestCheckIn
                    ? t(getMoodMeta(latestCheckIn.mood).label)
                    : t("No check-ins yet")
                }`}
                icon={TrendingUp}
                tone="sage"
              />
              <StatCard
                title={t("Human Support Requests")}
                value={supportRequests.length}
                helperText={t("Connect with a trained coordinator whenever you wish.")}
                icon={HeartHandshake}
                tone="neutral"
              />
            </div>
          )}

          {/* Daily Check-in Section */}
          {showSection("checkin") && (
            <Card>
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <CardTitle>{t("Daily & Text-Based Well-being Check-in")}</CardTitle>
                    <CardDescription>
                      {t("Select how you feel today or submit a text-based reflection in")} {languageLabel(preferredLanguage)}.
                    </CardDescription>
                  </div>
                  <Badge variant="muted">{t("Gentle & Optional")}</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <DailyCheckInForm
                  language={preferredLanguage}
                  promptHeadline={localizedCopy.checkInPrompt}
                  onSubmitCheckIn={handleAddCheckIn}
                />
              </CardContent>
            </Card>
          )}

          {/* Wellbeing Trend Chart */}
          {showSection("trends") && (
            <Card>
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <CardTitle>{t("Personal Well-being Trend")}</CardTitle>
                    <CardDescription>
                      {t("Automatically updates as you submit daily or text-based check-ins.")}
                    </CardDescription>
                  </div>
                  <Badge variant="outline">{t("Scale 1 – 10 (Self-Reported)")}</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <WellbeingTrendChart entries={checkIns} height={260} />
              </CardContent>
            </Card>
          )}

          {/* Previous Check-in History */}
          {showSection("history") && (
            <Card>
              <CardHeader>
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <CardTitle>{t("Previous Check-in History")}</CardTitle>
                    <CardDescription>
                      {t("Review or filter your past entries at your own pace.")}
                    </CardDescription>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2.5 sm:items-center">
                    <div className="relative">
                      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7D72]" />
                      <Input
                        value={historySearch}
                        onChange={(e) => setHistorySearch(e.target.value)}
                        placeholder={t("Search reflections...")}
                        className="pl-9 w-full sm:w-52 h-9"
                      />
                    </div>
                    <Select
                      aria-label={t("Filter check-ins by mood")}
                      value={moodFilter}
                      onChange={(e) =>
                        setMoodFilter(e.target.value as "all" | MoodOption)
                      }
                      className="h-9 w-full sm:w-44"
                    >
                      <option value="all">{t("All Moods")}</option>
                      {MOOD_OPTIONS.map((m) => (
                        <option key={m.value} value={m.value}>
                          {m.label}
                        </option>
                      ))}
                    </Select>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {checkIns.length === 0 ? (
                  <EmptyState
                    icon={CalendarHeart}
                    title={t("No check-ins recorded yet")}
                    description={t("Your check-in timeline will appear here as soon as you save your first mood or text-based check-in.")}
                    actionLabel={t("Go to Check-in Form")}
                    onAction={() => setActiveSection("checkin")}
                  />
                ) : filteredHistory.length === 0 ? (
                  <EmptyState
                    icon={Search}
                    title={t("No matching check-in entries")}
                    description={t("No check-ins matched your search phrase or mood filter.")}
                    actionLabel={t("Clear Filters")}
                    onAction={() => {
                      setHistorySearch("");
                      setMoodFilter("all");
                    }}
                  />
                ) : (
                  filteredHistory.map((entry) => {
                    const moodMeta = getMoodMeta(entry.mood);
                    return (
                      <div
                        key={entry.id}
                        className="rounded-xl border border-[#DCE7DF] bg-white p-4 transition-colors hover:bg-[#F5F8F5]/60"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span
                              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${moodMeta.badgeClass}`}
                            >
                              {t(moodMeta.label)}
                            </span>
                            {entry.entryMode === "text" && (
                              <Badge variant="outline">{t("Text Check-in")}</Badge>
                            )}
                            <span className="text-xs font-medium text-[#55665C]">
                              {entry.timestamp}
                            </span>
                            {entry.supportRequested && (
                              <Badge variant="warning">{t("Support Flagged")}</Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-3 text-xs text-[#55665C]">
                            <span>{t("Rest")}: {entry.sleepRested}/5</span>
                            <span>{t("Calm")}: {entry.safetyComfort}/5</span>
                            <span className="font-semibold text-[#174B35]">
                              Index {entry.wellbeingScore}
                            </span>
                          </div>
                        </div>
                        <p className="mt-2.5 text-sm text-[#26332B] leading-relaxed">
                          {entry.note}
                        </p>
                      </div>
                    );
                  })
                )}
              </CardContent>
            </Card>
          )}

          {/* Request Human Support */}
          {showSection("support") && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
              <Card className="lg:col-span-3">
                <CardHeader>
                  <CardTitle>{t("Request Human Support")}</CardTitle>
                  <CardDescription>
                    {t("Reach out to a compassionate care coordinator on your preferred terms.")}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <SupportRequestForm onCreateRequest={handleAddSupportRequest} />
                </CardContent>
              </Card>

              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle>{t("Your Support Requests")}</CardTitle>
                  <CardDescription>
                    {t("Simulated callback & chat queue status.")}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {supportRequests.length === 0 ? (
                    <EmptyState
                      icon={PhoneCall}
                      title={t("No support requests queued")}
                      description={t("Use the form beside this card anytime you would like to request a confidential chat or callback.")}
                    />
                  ) : (
                    supportRequests.map((req) => (
                      <div
                        key={req.id}
                        className="rounded-xl border border-[#DCE7DF] bg-[#F5F8F5]/80 p-3.5 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#174B35]">
                            {t(req.channel)}
                          </span>
                          <Badge variant="default" className="text-[11px]">
                            {t(req.status)}
                          </Badge>
                        </div>
                        <p className="text-xs text-[#55665C]">
                          {t("Window")}: {t(req.preferredWindow)}
                        </p>
                        <p className="text-xs text-[#26332B] leading-relaxed">
                          {req.comfortNote}
                        </p>
                        <p className="text-[11px] text-[#6B7D72]">
                          {req.createdAt}
                        </p>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          {/* Language, Profile & Demo Controls */}
          {showSection("settings") && (
            <Card>
              <CardHeader>
                <CardTitle>{t("Preferred Language, Privacy & Demo Controls")}</CardTitle>
                <CardDescription>
                  {t("Adjust your display prompts, register a fictional profile, or reset demo data.")}
                </CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div className="space-y-3 rounded-xl border border-[#DCE7DF] bg-[#F5F8F5]/70 p-4">
                  <p className="text-sm font-semibold text-[#174B35]">
                    {t("Portal Language Preference")}
                  </p>
                  <p className="text-xs text-[#55665C] leading-relaxed">
                    {t("Choose the language you are most comfortable reading and writing in.")}
                  </p>
                  <Select
                    aria-label={t("Select portal language")}
                    value={preferredLanguage}
                    disabled={languageSaving}
                    onChange={(e) =>
                      void handleLanguageChange(
                        e.target.value as PreferredLanguage
                      )
                    }
                  >
                    {LANGUAGE_OPTIONS.map((lang) => (
                      <option key={lang} value={lang}>
                        {languageLabel(lang)}
                      </option>
                    ))}
                  </Select>
                  <div className="pt-2 flex flex-wrap gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowRegistrationModal(true)}
                    >
                      <UserPlus className="h-3.5 w-3.5" />
                      <span>{t("Register New Fictional Profile")}</span>
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={resetting}
                      onClick={() => void handleResetDemo()}
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>{resetting ? t("Resetting...") : t("Reset Demo Baseline")}</span>
                    </Button>
                  </div>
                </div>

                <div className="space-y-2 rounded-xl border border-[#DCE7DF] bg-white p-4">
                  <p className="text-sm font-semibold text-[#174B35]">
                    {t("Trauma-Informed Privacy Guarantees")}
                  </p>
                  <ul className="space-y-1.5 text-xs text-[#55665C] list-disc pl-4 leading-relaxed">
                    <li>
                      {t("Your profile uses an anonymous token, never your legal name in analytics.")}
                    </li>
                    <li>
                      {t("District officer dashboards only view aggregated counts across zones.")}
                    </li>
                    <li>
                      {t("You are never required to recount traumatic events to receive support.")}
                    </li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </DashboardShell>
  );
}
