"use client";

import * as React from "react";
import {
  ClipboardList,
  BellRing,
  CheckCircle2,
  Search,
  UserCheck,
  TrendingDown,
  Stethoscope,
  Info,
  Clock,
  FileText,
} from "lucide-react";
import { DashboardShell, type SidebarNavItem } from "@/components/layout/DashboardShell";
import { StatCard } from "@/components/dashboard/StatCard";
import { WellbeingTrendChart } from "@/components/charts/WellbeingTrendChart";
import { FollowUpNoteForm } from "@/components/forms/FollowUpNoteForm";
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
import {
  acknowledgeCounsellorAlert,
  addCaseFollowUpNote,
  cycleCaseInterventionStatus,
  fetchCounsellorWorkspace,
  updateCaseFollowUpStatus,
} from "@/lib/api-client";
import { DISTRICT_ZONES } from "@/lib/mock-data";
import { cn, getAlertMeta, getMoodMeta } from "@/lib/utils";
import type {
  AlertLevel,
  CounsellorAlert,
  FollowUpNote,
  FollowUpStatus,
  SyntheticCase,
} from "@/types";

const FOLLOWUP_STATUS_OPTIONS: FollowUpStatus[] = [
  "Pending Follow-up",
  "Outreach Scheduled",
  "Follow-up Completed",
  "Routine Monitoring",
];

function getFollowUpBadgeVariant(
  status: FollowUpStatus
): "default" | "warning" | "muted" | "outline" {
  switch (status) {
    case "Follow-up Completed":
      return "default";
    case "Pending Follow-up":
      return "warning";
    case "Outreach Scheduled":
      return "outline";
    case "Routine Monitoring":
    default:
      return "muted";
  }
}

export function CounsellorPortalView() {
  const { t } = useI18n();
  const [activeSection, setActiveSection] = React.useState("overview");
  const [loading, setLoading] = React.useState(true);
  const [pendingAlertId, setPendingAlertId] = React.useState<string | null>(null);
  const [updatingFollowUp, setUpdatingFollowUp] = React.useState(false);
  const [pendingInterventionId, setPendingInterventionId] = React.useState<
    string | null
  >(null);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [statusMsg, setStatusMsg] = React.useState<string | null>(null);

  const [cases, setCases] = React.useState<SyntheticCase[]>([]);
  const [alerts, setAlerts] = React.useState<CounsellorAlert[]>([]);
  const [selectedCaseId, setSelectedCaseId] = React.useState<string>("");

  const [searchQuery, setSearchQuery] = React.useState("");
  const [alertFilter, setAlertFilter] = React.useState<"all" | AlertLevel>("all");
  const [followUpFilter, setFollowUpFilter] = React.useState<
    "all" | FollowUpStatus
  >("all");
  const [zoneFilter, setZoneFilter] = React.useState<string>("all");

  const loadWorkspace = React.useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const data = await fetchCounsellorWorkspace();
      setCases(data.cases);
      setAlerts(data.alerts);
      setSelectedCaseId((prev) =>
        prev && data.cases.some((c) => c.id === prev)
          ? prev
          : data.cases[0]?.id ?? ""
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Unable to load counsellor workspace."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    let active = true;
    fetchCounsellorWorkspace()
      .then((data) => {
        if (!active) return;
        setCases(data.cases);
        setAlerts(data.alerts);
        setSelectedCaseId((prev) =>
          prev && data.cases.some((c) => c.id === prev)
            ? prev
            : data.cases[0]?.id ?? ""
        );
      })
      .catch((err) => {
        if (!active) return;
        setErrorMsg(
          err instanceof Error
            ? err.message
            : "Unable to load counsellor workspace."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const selectedCase = React.useMemo(
    () => cases.find((item) => item.id === selectedCaseId) ?? cases[0],
    [cases, selectedCaseId]
  );

  const pendingReviewCount = React.useMemo(
    () => cases.filter((c) => c.followUpStatus === "Pending Follow-up").length,
    [cases]
  );

  const unacknowledgedAlertsCount = React.useMemo(
    () => alerts.filter((a) => !a.acknowledged).length,
    [alerts]
  );

  const totalInterventions = React.useMemo(
    () => cases.reduce((acc, item) => acc + item.interventions.length, 0),
    [cases]
  );

  const filteredCases = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return cases.filter((item) => {
      const matchesLevel =
        alertFilter === "all" || item.alertLevel === alertFilter;
      const matchesFollowUp =
        followUpFilter === "all" || item.followUpStatus === followUpFilter;
      const matchesZone =
        zoneFilter === "all" || item.districtZone === zoneFilter;
      const matchesQuery =
        !q ||
        item.anonymousCode.toLowerCase().includes(q) ||
        item.districtZone.toLowerCase().includes(q) ||
        item.preferredLanguage.toLowerCase().includes(q) ||
        item.decisionSupportSummary.toLowerCase().includes(q);
      return matchesLevel && matchesFollowUp && matchesZone && matchesQuery;
    });
  }, [cases, searchQuery, alertFilter, followUpFilter, zoneFilter]);

  const clearCaseFilters = () => {
    setSearchQuery("");
    setAlertFilter("all");
    setFollowUpFilter("all");
    setZoneFilter("all");
  };

  const handleAcknowledgeAlert = async (alertId: string) => {
    setErrorMsg(null);
    setPendingAlertId(alertId);
    try {
      const updatedAlerts = await acknowledgeCounsellorAlert(alertId);
      setAlerts(updatedAlerts);
      setStatusMsg("Decision-support alert acknowledged.");
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to acknowledge alert."
      );
    } finally {
      setPendingAlertId(null);
    }
  };

  const handleFollowUpStatusChange = async (
    caseId: string,
    nextStatus: FollowUpStatus
  ) => {
    setErrorMsg(null);
    setUpdatingFollowUp(true);
    try {
      const updatedCases = await updateCaseFollowUpStatus(caseId, nextStatus);
      setCases(updatedCases);
      setStatusMsg(`Follow-up status updated to "${nextStatus}".`);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to update follow-up status."
      );
    } finally {
      setUpdatingFollowUp(false);
    }
  };

  const handleAddFollowUpNote = async (note: FollowUpNote) => {
    if (!selectedCase) return;
    const updatedCases = await addCaseFollowUpNote(selectedCase.id, note);
    setCases(updatedCases);
  };

  const handleCycleInterventionStatus = async (
    caseId: string,
    interventionId: string
  ) => {
    setErrorMsg(null);
    setPendingInterventionId(interventionId);
    try {
      const updatedCases = await cycleCaseInterventionStatus(
        caseId,
        interventionId
      );
      setCases(updatedCases);
      setStatusMsg("Intervention coordination status updated.");
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Failed to update intervention status."
      );
    } finally {
      setPendingInterventionId(null);
    }
  };

  const navItems: SidebarNavItem[] = [
    { id: "overview", label: t("Counsellor Overview"), icon: Stethoscope },
    {
      id: "alerts",
      label: t("Alert Review Queue"),
      icon: BellRing,
      badge: unacknowledgedAlertsCount,
    },
    {
      id: "cases",
      label: t("Cases & Follow-ups"),
      icon: ClipboardList,
      badge: pendingReviewCount,
    },
    { id: "detail", label: t("Case Detail View"), icon: FileText },
  ];

  const showSection = (id: string) =>
    activeSection === "overview" || activeSection === id;

  return (
    <DashboardShell
      role="counsellor"
      portalTitle={t("Counsellor Workspace")}
      portalSubtitle={t("Human-led case review, follow-up status updates & intervention tracking")}
      navItems={navItems}
      activeSection={activeSection}
      onSelectSection={setActiveSection}
    >
      {/* Non-Diagnostic Decision Support Notice */}
      <div className="rounded-2xl border border-[#C6DEC9] bg-[#E5F0E7]/70 p-4 flex items-start gap-3">
        <Info className="h-5 w-5 text-[#174B35] shrink-0 mt-0.5" />
        <div className="text-xs sm:text-sm text-[#26332B] leading-relaxed">
          <span className="font-semibold text-[#174B35]">
            {t("AI Decision-Support Notice (Non-Diagnostic):")}
          </span>{" "}
          {t("Trend signals and alert tiers summarize self-reported check-in patterns to assist care prioritization. They are not clinical diagnoses or live automated predictions.")}
        </div>
      </div>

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

      {loading ? (
        <LoadingPanel label={t("Loading synthetic case queue and alerts...")} />
      ) : (
        <>
          {/* Overview KPI Cards */}
          {activeSection === "overview" && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                title="Active Synthetic Cases"
                value={cases.length}
                helperText="Fictional beneficiary cohorts assigned to regional teams."
                icon={UserCheck}
                tone="primary"
              />
              <StatCard
                title="Pending Follow-up"
                value={pendingReviewCount}
                helperText="Cases awaiting human outreach or review."
                icon={Clock}
                tone="warm"
              />
              <StatCard
                title="Alerts to Acknowledge"
                value={unacknowledgedAlertsCount}
                helperText="Decision-support flags awaiting counsellor sign-off."
                icon={BellRing}
                tone="warm"
              />
              <StatCard
                title="Active Interventions"
                value={totalInterventions}
                helperText="Counselling, legal aid, housing, and medical linkages."
                icon={TrendingDown}
                tone="sage"
              />
            </div>
          )}

          {/* Alert Review and Acknowledgement Queue */}
          {showSection("alerts") && (
            <Card>
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <CardTitle>{t("Alert Review & Acknowledgement")}</CardTitle>
                    <CardDescription>
                      {t("Review non-diagnostic well-being signals and acknowledge outreach readiness.")}
                    </CardDescription>
                  </div>
                  <Badge variant="outline">
                    {unacknowledgedAlertsCount} {t("Unacknowledged")}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {alerts.length === 0 ? (
                  <EmptyState
                    icon={BellRing}
                    title={t("No active alerts")}
                    description={t("All decision-support observations have been cleared.")}
                  />
                ) : (
                  alerts.map((alert) => {
                    const meta = getAlertMeta(alert.level);
                    return (
                      <div
                        key={alert.id}
                        className={cn(
                          "rounded-xl border p-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between",
                          alert.acknowledged
                            ? "border-[#E3ECE5] bg-[#F5F8F5]/60"
                            : "border-[#DCE7DF] bg-white shadow-2xs"
                        )}
                      >
                        <div className="space-y-1.5 max-w-3xl">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${meta.badgeClass}`}
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`}
                              />
                              {t(meta.label)}
                            </span>
                            <span className="font-mono text-xs font-semibold text-[#174B35]">
                              {alert.anonymousCode}
                            </span>
                            <span className="text-xs text-[#6B7D72]">
                              {alert.generatedAt}
                            </span>
                          </div>
                          <p className="text-sm font-semibold text-[#26332B]">
                            {alert.headline}
                          </p>
                          <p className="text-xs text-[#55665C] leading-relaxed">
                            {alert.decisionSupportSignal}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setSelectedCaseId(alert.caseId);
                              if (activeSection === "alerts") {
                                setActiveSection("detail");
                              }
                            }}
                          >
                            {t("Inspect Case")}
                          </Button>
                          {alert.acknowledged ? (
                            <Badge variant="default" className="py-1.5 px-3">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              <span>{t("Acknowledged")}</span>
                            </Badge>
                          ) : (
                            <Button
                              size="sm"
                              disabled={pendingAlertId !== null}
                              onClick={() =>
                                void handleAcknowledgeAlert(alert.id)
                              }
                            >
                              {pendingAlertId === alert.id
                                ? t("Saving...")
                                : t("Acknowledge")}
                            </Button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </CardContent>
            </Card>
          )}

          {/* Cases Requiring Follow-up + Individual Case Detail */}
          {(showSection("cases") || showSection("detail")) && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Left: Case Queue with Search & Filters */}
              {showSection("cases") && (
                <Card
                  className={cn(
                    showSection("detail") ? "lg:col-span-5" : "lg:col-span-12"
                  )}
                >
                  <CardHeader>
                    <CardTitle>{t("Synthetic Case Directory")}</CardTitle>
                    <CardDescription>
                      {t("Search, filter by follow-up status or zone, and select a case to update.")}
                    </CardDescription>
                    <div className="pt-2 space-y-2.5">
                      <div className="relative">
                        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7D72]" />
                        <Input
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder={t("Search code, zone, language...")}
                          className="pl-9 h-9"
                        />
                      </div>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
                        <Select
                          aria-label={t("Filter by alert tier")}
                          value={alertFilter}
                          onChange={(e) =>
                            setAlertFilter(e.target.value as "all" | AlertLevel)
                          }
                          className="h-9 text-xs"
                        >
                          <option value="all">{t("All Signal Tiers")}</option>
                          <option value="priority">{t("Priority Follow-up")}</option>
                          <option value="elevated">{t("Elevated Attention")}</option>
                          <option value="watch">{t("Gentle Check-in")}</option>
                          <option value="stable">{t("Steady Progress")}</option>
                        </Select>

                        <Select
                          aria-label={t("Filter by follow-up status")}
                          value={followUpFilter}
                          onChange={(e) =>
                            setFollowUpFilter(
                              e.target.value as "all" | FollowUpStatus
                            )
                          }
                          className="h-9 text-xs"
                        >
                          <option value="all">{t("All Follow-up States")}</option>
                          {FOLLOWUP_STATUS_OPTIONS.map((st) => (
                            <option key={st} value={st}>
                              {t(st)}
                            </option>
                          ))}
                        </Select>

                        <Select
                          aria-label={t("Filter by district zone")}
                          value={zoneFilter}
                          onChange={(e) => setZoneFilter(e.target.value)}
                          className="h-9 text-xs"
                        >
                          <option value="all">{t("All Zones")}</option>
                          {DISTRICT_ZONES.map((z) => (
                            <option key={z.zoneId} value={z.zoneName}>
                              {z.zoneName}
                            </option>
                          ))}
                        </Select>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-2.5">
                    {filteredCases.length === 0 ? (
                      <EmptyState
                        icon={Search}
                        title={t("No matching synthetic cases")}
                        description={t("Try broadening your search text or clearing one of the active filters.")}
                        actionLabel={t("Clear Filters")}
                        onAction={clearCaseFilters}
                      />
                    ) : (
                      filteredCases.map((item) => {
                        const meta = getAlertMeta(item.alertLevel);
                        const isSelected = item.id === selectedCase?.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setSelectedCaseId(item.id)}
                            className={cn(
                              "w-full rounded-xl border p-3.5 text-left transition-all cursor-pointer",
                              isSelected
                                ? "border-[#174B35] bg-[#E5F0E7]/55 ring-2 ring-[#174B35]/15"
                                : "border-[#DCE7DF] bg-white hover:bg-[#F5F8F5]"
                            )}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono text-xs font-semibold text-[#174B35]">
                                {item.anonymousCode}
                              </span>
                              <span
                                className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium ${meta.badgeClass}`}
                              >
                                {t(meta.label)}
                              </span>
                            </div>
                            <div className="mt-2 flex items-center justify-between text-xs text-[#55665C]">
                              <span>
                                {item.districtZone} &bull; {item.preferredLanguage}
                              </span>
                              <span className="font-semibold text-[#26332B]">
                                {t("Index")} {item.wellbeingScore}
                              </span>
                            </div>
                            <div className="mt-2 flex items-center justify-between gap-2 text-[11px]">
                              <span className="text-[#6B7D72]">
                                {t("Last check-in")}: {item.lastCheckInLabel}
                              </span>
                              <Badge
                                variant={getFollowUpBadgeVariant(
                                  item.followUpStatus
                                )}
                                className="text-[10px] py-0 px-2"
                              >
                                {t(item.followUpStatus)}
                              </Badge>
                            </div>
                          </button>
                        );
                      })
                    )}
                  </CardContent>
                </Card>
              )}

              {/* Right: Individual Synthetic Case Detail View */}
              {showSection("detail") && selectedCase && (
                <div
                  className={cn(
                    "space-y-6",
                    showSection("cases") ? "lg:col-span-7" : "lg:col-span-12"
                  )}
                >
                  <Card>
                    <CardHeader>
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-sm font-semibold text-[#174B35]">
                              {selectedCase.anonymousCode}
                            </span>
                            <Badge variant="muted">
                              {selectedCase.districtZone}
                            </Badge>
                            <Badge variant="outline">
                              {t(selectedCase.preferredLanguage)}
                            </Badge>
                            <Badge variant="outline">
                              {t("Age")} {selectedCase.ageBand}
                            </Badge>
                          </div>
                          <CardTitle className="pt-1">
                            {t("Individual Synthetic Case Overview")}
                          </CardTitle>
                          <CardDescription>
                            {t("Enrolled")} {selectedCase.enrolledDate} &bull; {t("Lead")}:{" "}
                            {selectedCase.assignedCounsellor}
                          </CardDescription>
                        </div>

                        <div className="space-y-1 min-w-[195px]">
                          <label
                            htmlFor="case-followup-status"
                            className="block text-[11px] font-semibold uppercase tracking-wider text-[#55665C]"
                          >
                            {t("Follow-up Status")}
                          </label>
                          <Select
                            id="case-followup-status"
                            value={selectedCase.followUpStatus}
                            disabled={updatingFollowUp}
                            onChange={(e) =>
                              void handleFollowUpStatusChange(
                                selectedCase.id,
                                e.target.value as FollowUpStatus
                              )
                            }
                            className="h-9 text-xs"
                          >
                            {FOLLOWUP_STATUS_OPTIONS.map((st) => (
                              <option key={st} value={st}>
                                {t(st)}
                              </option>
                            ))}
                          </Select>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-5">
                      <div className="rounded-xl border border-[#D4E2D7] bg-[#F5F8F5] p-3.5 text-xs text-[#26332B] leading-relaxed">
                        {selectedCase.decisionSupportSummary}
                      </div>

                      <div>
                        <div className="mb-2 flex items-center justify-between">
                          <p className="text-xs font-semibold uppercase tracking-wider text-[#55665C]">
                            {t("Well-being Trend Chart (Self-Reported)")}
                          </p>
                          <span className="text-xs font-semibold text-[#174B35]">
                            {t("Current Index")}: {selectedCase.wellbeingScore} / 10
                          </span>
                        </div>
                        <WellbeingTrendChart
                          entries={selectedCase.checkIns}
                          height={200}
                        />
                      </div>
                    </CardContent>
                  </Card>

                  {/* Check-in History */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">
                        {t("Recent Check-in History")}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2.5">
                      {selectedCase.checkIns.length === 0 ? (
                        <EmptyState
                          icon={Clock}
                          title={t("No check-ins submitted yet")}
                          description={t("This newly enrolled synthetic profile has not recorded a check-in yet.")}
                        />
                      ) : (
                        [...selectedCase.checkIns].reverse().map((entry) => {
                          const mood = getMoodMeta(entry.mood);
                          return (
                            <div
                              key={entry.id}
                              className="rounded-xl border border-[#DCE7DF] bg-white p-3.5 space-y-1.5"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                  <span
                                    className={`inline-flex rounded-full border px-2 py-0.5 text-[11px] font-medium ${mood.badgeClass}`}
                                  >
                                    {t(mood.label)}
                                  </span>
                                  <span className="text-xs text-[#55665C]">
                                    {entry.timestamp}
                                  </span>
                                </div>
                                <span className="text-xs font-medium text-[#174B35]">
                                  {t("Index")} {entry.wellbeingScore} &bull; {t("Rest")}{" "}
                                  {entry.sleepRested}/5
                                </span>
                              </div>
                              <p className="text-xs sm:text-sm text-[#26332B]">
                                {entry.note}
                              </p>
                            </div>
                          );
                        })
                      )}
                    </CardContent>
                  </Card>

                  {/* Human Follow-up Notes */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">
                        {t("Human Follow-up Notes")}
                      </CardTitle>
                      <CardDescription>
                        {t("Log supportive outreach and care coordination updates.")}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-5">
                      <FollowUpNoteForm
                        caseCode={selectedCase.anonymousCode}
                        onAddNote={handleAddFollowUpNote}
                      />

                      <div className="space-y-2.5 pt-3 border-t border-[#E6EEE8]">
                        {selectedCase.followUpNotes.length === 0 ? (
                          <EmptyState
                            icon={FileText}
                            title={t("No follow-up notes logged")}
                            description={t("Add the first human outreach note above to begin documenting care continuity.")}
                          />
                        ) : (
                          selectedCase.followUpNotes.map((note) => (
                            <div
                              key={note.id}
                              className="rounded-xl border border-[#DCE7DF] bg-[#F5F8F5]/75 p-3.5 space-y-1"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                                <span className="font-semibold text-[#174B35]">
                                  {t(note.contactMode)} &bull; {note.author}
                                </span>
                                <span className="text-[#55665C]">{note.date}</span>
                              </div>
                              <p className="text-xs sm:text-sm text-[#26332B]">
                                {note.summary}
                              </p>
                              <p className="text-xs text-[#55665C]">
                                <span className="font-medium text-[#174B35]">
                                  {t("Next step")}:
                                </span>{" "}
                                {note.nextAction}
                              </p>
                            </div>
                          ))
                        )}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Intervention Tracking */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">
                        {t("Intervention Tracking")}
                      </CardTitle>
                      <CardDescription>
                        {t("Click a status pill to update simulated coordination progress.")}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-2.5">
                      {selectedCase.interventions.length === 0 ? (
                        <EmptyState
                          icon={Stethoscope}
                          title={t("No active referrals linked yet")}
                          description={t("Partner agency linkages (counselling, shelter, legal aid) will appear here once initiated.")}
                        />
                      ) : (
                        selectedCase.interventions.map((intv) => (
                          <div
                            key={intv.id}
                            className="rounded-xl border border-[#DCE7DF] bg-white p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                          >
                            <div className="space-y-1">
                              <p className="text-sm font-semibold text-[#26332B]">
                                {t(intv.serviceType)}
                              </p>
                              <p className="text-xs text-[#55665C]">
                                {intv.partnerAgency} &bull; {intv.date}
                              </p>
                              <p className="text-xs text-[#47584E]">
                                {intv.outcomeNote}
                              </p>
                            </div>
                            <button
                              type="button"
                              disabled={pendingInterventionId !== null}
                              onClick={() =>
                                void handleCycleInterventionStatus(
                                  selectedCase.id,
                                  intv.id
                                )
                              }
                              className={cn(
                                "rounded-full border px-3 py-1 text-xs font-medium shrink-0 cursor-pointer transition-colors",
                                intv.status === "Completed"
                                  ? "bg-[#E5F0E7] text-[#174B35] border-[#C6DEC9]"
                                  : intv.status === "In Progress"
                                    ? "bg-[#FDF6E9] text-[#7D5315] border-[#EFE0BC]"
                                    : "bg-[#F5F8F5] text-[#47584E] border-[#DCE7DF]"
                              )}
                            >
                              {t(intv.status)}
                            </button>
                          </div>
                        ))
                      )}
                    </CardContent>
                  </Card>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </DashboardShell>
  );
}
