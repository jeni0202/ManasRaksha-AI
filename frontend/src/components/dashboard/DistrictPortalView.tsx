"use client";

import * as React from "react";
import {
  Users,
  Clock,
  CheckCircle2,
  MapPin,
  Network,
  FileBarChart2,
  ShieldCheck,
  TrendingUp,
  Search,
  Download,
  Plus,
} from "lucide-react";
import { DashboardShell, type SidebarNavItem } from "@/components/layout/DashboardShell";
import { StatCard } from "@/components/dashboard/StatCard";
import { DistrictTrendChart } from "@/components/charts/DistrictTrendChart";
import { ZoneDistributionChart } from "@/components/charts/ZoneDistributionChart";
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
  createDistrictSnapshotReport,
  fetchDistrictOverview,
} from "@/lib/api-client";
import type {
  DistrictReportRecord,
  DistrictTrendPoint,
  DistrictZoneSummary,
  ServiceCoordinationUnit,
} from "@/types";

type TimeframeFilter = "6m" | "3m" | "1m";

export function DistrictPortalView() {
  const { t } = useI18n();
  const [activeSection, setActiveSection] = React.useState("overview");
  const [loading, setLoading] = React.useState(true);
  const [generatingSnapshot, setGeneratingSnapshot] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [statusMsg, setStatusMsg] = React.useState<string | null>(null);

  const [trends, setTrends] = React.useState<DistrictTrendPoint[]>([]);
  const [zones, setZones] = React.useState<DistrictZoneSummary[]>([]);
  const [services, setServices] = React.useState<ServiceCoordinationUnit[]>([]);
  const [reports, setReports] = React.useState<DistrictReportRecord[]>([]);
  const [previewReport, setPreviewReport] =
    React.useState<DistrictReportRecord | null>(null);

  const [selectedZoneFilter, setSelectedZoneFilter] = React.useState<string>("all");
  const [timeframeFilter, setTimeframeFilter] =
    React.useState<TimeframeFilter>("6m");
  const [serviceCategoryFilter, setServiceCategoryFilter] =
    React.useState<string>("all");
  const [capacityFilter, setCapacityFilter] = React.useState<string>("all");
  const [serviceSearch, setServiceSearch] = React.useState("");

  const loadDistrictData = React.useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const overview = await fetchDistrictOverview();
      setTrends(overview.trends);
      setZones(overview.zones);
      setServices(overview.services);
      setReports(overview.reports);
      setPreviewReport((prev) => prev ?? overview.reports[0] ?? null);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Unable to load aggregated district metrics."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    let active = true;
    fetchDistrictOverview()
      .then((overview) => {
        if (!active) return;
        setTrends(overview.trends);
        setZones(overview.zones);
        setServices(overview.services);
        setReports(overview.reports);
        setPreviewReport((prev) => prev ?? overview.reports[0] ?? null);
      })
      .catch((err) => {
        if (!active) return;
        setErrorMsg(
          err instanceof Error
            ? err.message
            : "Unable to load aggregated district metrics."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredZones = React.useMemo(() => {
    if (selectedZoneFilter === "all") return zones;
    return zones.filter((z) => z.zoneId === selectedZoneFilter);
  }, [zones, selectedZoneFilter]);

  const visibleTrends = React.useMemo(() => {
    const sliceCount = timeframeFilter === "1m" ? 2 : timeframeFilter === "3m" ? 3 : 6;
    const base = trends.slice(-sliceCount);
    if (selectedZoneFilter === "all" || zones.length === 0) return base;
    const activeZone = zones.find((z) => z.zoneId === selectedZoneFilter);
    const totalBen = zones.reduce((acc, z) => acc + z.beneficiariesCount, 0) || 1;
    const ratio = (activeZone?.beneficiariesCount ?? totalBen) / totalBen;
    return base.map((point) => ({
      ...point,
      checkInsCompleted: Math.round(point.checkInsCompleted * ratio),
      interventionsCompleted: Math.round(point.interventionsCompleted * ratio),
      followUpsPending: Math.max(1, Math.round(point.followUpsPending * ratio)),
      avgWellbeingIndex: activeZone?.avgWellbeingScore ?? point.avgWellbeingIndex,
    }));
  }, [trends, timeframeFilter, selectedZoneFilter, zones]);

  const totals = React.useMemo(() => {
    const beneficiaries = filteredZones.reduce(
      (acc, z) => acc + z.beneficiariesCount,
      0
    );
    const pendingFollowUps = filteredZones.reduce(
      (acc, z) => acc + z.pendingFollowUps,
      0
    );
    const interventionsCompleted = filteredZones.reduce(
      (acc, z) => acc + z.interventionsCompleted,
      0
    );
    const avgWellbeing =
      filteredZones.length > 0
        ? (
            filteredZones.reduce((acc, z) => acc + z.avgWellbeingScore, 0) /
            filteredZones.length
          ).toFixed(1)
        : "0.0";
    return {
      beneficiaries,
      pendingFollowUps,
      interventionsCompleted,
      avgWellbeing,
    };
  }, [filteredZones]);

  const filteredServices = React.useMemo(() => {
    const q = serviceSearch.trim().toLowerCase();
    const activeZoneName = zones.find(
      (z) => z.zoneId === selectedZoneFilter
    )?.zoneName;

    return services.filter((unit) => {
      const matchesCat =
        serviceCategoryFilter === "all" || unit.category === serviceCategoryFilter;
      const matchesCapacity =
        capacityFilter === "all" || unit.capacityStatus === capacityFilter;
      const matchesZone =
        selectedZoneFilter === "all" || activeZoneName === unit.zoneName;
      const matchesQuery =
        !q ||
        unit.unitName.toLowerCase().includes(q) ||
        unit.zoneName.toLowerCase().includes(q) ||
        unit.category.toLowerCase().includes(q);
      return matchesCat && matchesCapacity && matchesZone && matchesQuery;
    });
  }, [
    services,
    zones,
    serviceCategoryFilter,
    capacityFilter,
    selectedZoneFilter,
    serviceSearch,
  ]);

  const handleGenerateSnapshotReport = async () => {
    setErrorMsg(null);
    setGeneratingSnapshot(true);
    try {
      const now = new Date();
      const zoneLabel =
        selectedZoneFilter === "all"
          ? "All Zones"
          : zones.find((z) => z.zoneId === selectedZoneFilter)?.zoneName ??
            "Selected Zone";

      const newReport: DistrictReportRecord = {
        id: `rep-snap-${now.getTime()}`,
        title: `On-Demand Aggregate Well-being Snapshot (${zoneLabel})`,
        period: `${
          timeframeFilter === "6m"
            ? "6-Month Window"
            : timeframeFilter === "3m"
              ? "3-Month Window"
              : "Current Month"
        } • ${now.toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })}`,
        generatedDate: now.toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        scope: `${totals.beneficiaries} Anonymized Beneficiaries • Zero Personal Identifiers`,
        summary: `Aggregate snapshot records ${totals.interventionsCompleted} completed support interventions, ${totals.pendingFollowUps} pending follow-ups, and an average district well-being index of ${totals.avgWellbeing}/10.`,
        status: "Ready (Synthetic)",
      };
      const updated = await createDistrictSnapshotReport(newReport);
      setReports(updated);
      setPreviewReport(newReport);
      setStatusMsg(`Generated anonymized district snapshot: "${newReport.title}".`);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Unable to generate synthetic snapshot report."
      );
    } finally {
      setGeneratingSnapshot(false);
    }
  };

  const handleDownloadJsonSummary = (report: DistrictReportRecord) => {
    const payload = {
      disclaimer:
        "Synthetic demo aggregate data only. Zero personal identifiers.",
      report,
      aggregateMetrics: totals,
      zones: filteredZones,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${report.id}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setStatusMsg(`Downloaded de-identified JSON brief (${report.id}.json).`);
  };

  const capacityBadge = (status: ServiceCoordinationUnit["capacityStatus"]) => {
    if (status === "Available") return "default";
    if (status === "Moderate Load") return "warning";
    return "alert";
  };

  const navItems: SidebarNavItem[] = [
    { id: "overview", label: t("District Overview"), icon: TrendingUp },
    { id: "distribution", label: t("Geographical Zones"), icon: MapPin },
    { id: "coordination", label: t("Service Coordination"), icon: Network },
    {
      id: "reports",
      label: t("Aggregate Reports"),
      icon: FileBarChart2,
      badge: reports.length,
    },
  ];

  const showSection = (id: string) =>
    activeSection === "overview" || activeSection === id;

  return (
    <DashboardShell
      role="district"
      portalTitle={t("District Officer Portal")}
      portalSubtitle={t("Privacy-preserving regional metrics, capacity & service coordination")}
      navItems={navItems}
      activeSection={activeSection}
      onSelectSection={setActiveSection}
      headerActions={
        <div className="flex flex-wrap items-center gap-2">
          <Select
            aria-label={t("Filter dashboard by timeframe")}
            value={timeframeFilter}
            onChange={(e) =>
              setTimeframeFilter(e.target.value as TimeframeFilter)
            }
            className="h-9 w-36 text-xs"
          >
            <option value="6m">{t("Last 6 Months")}</option>
            <option value="3m">{t("Last 3 Months")}</option>
            <option value="1m">{t("Current Month")}</option>
          </Select>
          <Select
            aria-label={t("Filter dashboard by geographical zone")}
            value={selectedZoneFilter}
            onChange={(e) => setSelectedZoneFilter(e.target.value)}
            className="h-9 w-44 text-xs"
          >
            <option value="all">{t("All District Zones")} ({zones.length || 5})</option>
            {zones.map((zone) => (
              <option key={zone.zoneId} value={zone.zoneId}>
                {zone.zoneName}
              </option>
            ))}
          </Select>
        </div>
      }
    >
      {/* Privacy Guarantee Notice */}
      <div className="rounded-2xl border border-[#C6DEC9] bg-[#E5F0E7]/70 p-4 flex items-start gap-3">
        <ShieldCheck className="h-5 w-5 text-[#174B35] shrink-0 mt-0.5" />
        <div className="text-xs sm:text-sm text-[#26332B] leading-relaxed">
          <span className="font-semibold text-[#174B35]">
            {t("Strict Aggregate Privacy Boundary:")}
          </span>{" "}
          {t("This dashboard displays de-identified counts, regional capacity, and service response trends only. Personal beneficiary identities and check-in reflections are never exposed to district oversight views.")}
        </div>
      </div>

      {errorMsg && (
        <StatusBanner
          variant="error"
          message={errorMsg}
          onRetry={() => void loadDistrictData()}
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
        <LoadingPanel label={t("Loading aggregated district indicators...")} />
      ) : (
        <>
          {/* Overview KPI Cards */}
          {activeSection === "overview" && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                title={t("Registered Beneficiaries")}
                value={totals.beneficiaries.toLocaleString()}
                helperText={t("De-identified active enrollments across selected zone(s).")}
                icon={Users}
                tone="primary"
              />
              <StatCard
                title={t("Follow-ups Pending")}
                value={totals.pendingFollowUps}
                helperText={t("Aggregate count of cases queued for counsellor outreach.")}
                icon={Clock}
                tone="warm"
              />
              <StatCard
                title={t("Interventions Completed")}
                value={totals.interventionsCompleted}
                helperText={t("Counselling, legal aid, housing, and medical linkages closed.")}
                icon={CheckCircle2}
                tone="sage"
              />
              <StatCard
                title={t("Avg Well-being Index")}
                value={`${totals.avgWellbeing} / 10`}
                helperText={t("Mean self-reported comfort across active district check-ins.")}
                icon={TrendingUp}
                tone="neutral"
              />
            </div>
          )}

          {/* Aggregated District Trends */}
          {showSection("overview") && (
            <Card>
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <CardTitle>{t("Aggregated District-Level Trends")}</CardTitle>
                    <CardDescription>
                      {t("Filtered trajectory of completed interventions, pending follow-ups, and average well-being index.")}
                    </CardDescription>
                  </div>
                  <Badge variant="muted">
                    {timeframeFilter === "6m"
                      ? "Jul – Dec 2026"
                      : timeframeFilter === "3m"
                        ? "Oct – Dec 2026"
                        : "Nov – Dec 2026"}{" "}
                    ({t("Synthetic")})
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <DistrictTrendChart data={visibleTrends} height={300} />
              </CardContent>
            </Card>
          )}

          {/* Geographical Distribution & Zone Breakdown */}
          {showSection("distribution") && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <Card className="lg:col-span-6">
                <CardHeader>
                  <CardTitle>{t("Geographical Distribution")}</CardTitle>
                  <CardDescription>
                    {t("Anonymized beneficiary distribution vs. completed interventions by block.")}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ZoneDistributionChart zones={filteredZones} height={290} />
                </CardContent>
              </Card>

              <Card className="lg:col-span-6">
                <CardHeader>
                  <CardTitle>{t("Zone-Level Aggregate Summary")}</CardTitle>
                  <CardDescription>
                    {t("Operational coverage metrics with zero individual identifiers.")}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {filteredZones.length === 0 ? (
                    <EmptyState
                      icon={MapPin}
                      title={t("No zones selected")}
                      description={t("Reset the zone filter to inspect all regional blocks.")}
                      actionLabel={t("Show All Zones")}
                      onAction={() => setSelectedZoneFilter("all")}
                    />
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs sm:text-sm">
                        <thead>
                          <tr className="border-b border-[#DCE7DF] text-[11px] uppercase tracking-wider text-[#55665C]">
                            <th className="pb-2.5 font-semibold">{t("Zone")}</th>
                            <th className="pb-2.5 font-semibold">{t("Enrolled")}</th>
                            <th className="pb-2.5 font-semibold">{t("Adherence")}</th>
                            <th className="pb-2.5 font-semibold">{t("Pending")}</th>
                            <th className="pb-2.5 font-semibold">{t("Avg Index")}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#EDF3EE]">
                          {filteredZones.map((zone) => (
                            <tr
                              key={zone.zoneId}
                              className="hover:bg-[#F5F8F5]/70 transition-colors"
                            >
                              <td className="py-3 font-medium text-[#174B35]">
                                {zone.zoneName}
                              </td>
                              <td className="py-3 text-[#26332B]">
                                {zone.beneficiariesCount}
                              </td>
                              <td className="py-3 text-[#26332B]">
                                {zone.activeCheckInRate}%
                              </td>
                              <td className="py-3">
                                <Badge
                                  variant={
                                    zone.pendingFollowUps >= 5
                                      ? "warning"
                                      : "muted"
                                  }
                                >
                                  {zone.pendingFollowUps}
                                </Badge>
                              </td>
                              <td className="py-3 font-semibold text-[#174B35]">
                                {zone.avgWellbeingScore}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          {/* Service Coordination Tracking */}
          {showSection("coordination") && (
            <Card>
              <CardHeader>
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <CardTitle>{t("Service Coordination Tracking")}</CardTitle>
                    <CardDescription>
                      {t("Monitor partner agency workload, response speed, and referral capacity.")}
                    </CardDescription>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2.5 flex-wrap">
                    <div className="relative">
                      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7D72]" />
                      <Input
                        value={serviceSearch}
                        onChange={(e) => setServiceSearch(e.target.value)}
                        placeholder={t("Search service unit...")}
                        className="pl-9 h-9 w-full sm:w-44"
                      />
                    </div>
                    <Select
                      aria-label={t("Filter by service category")}
                      value={serviceCategoryFilter}
                      onChange={(e) => setServiceCategoryFilter(e.target.value)}
                      className="h-9 w-full sm:w-40"
                    >
                      <option value="all">{t("All Categories")}</option>
                      <option value="Counselling">{t("Counselling")}</option>
                      <option value="Legal Aid">{t("Legal Aid")}</option>
                      <option value="Shelter & Safety">{t("Shelter & Safety")}</option>
                      <option value="Medical Support">{t("Medical Support")}</option>
                      <option value="Helpline Desk">{t("Helpline Desk")}</option>
                    </Select>
                    <Select
                      aria-label={t("Filter by capacity load")}
                      value={capacityFilter}
                      onChange={(e) => setCapacityFilter(e.target.value)}
                      className="h-9 w-full sm:w-40"
                    >
                      <option value="all">{t("All Capacities")}</option>
                      <option value="Available">{t("Available")}</option>
                      <option value="Moderate Load">{t("Moderate Load")}</option>
                      <option value="High Load">{t("High Load")}</option>
                    </Select>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {filteredServices.length === 0 ? (
                  <div className="md:col-span-2">
                    <EmptyState
                      icon={Network}
                      title={t("No service units match current filters")}
                      description={t("Reset your search, zone, category, or capacity filters to see partner units.")}
                      actionLabel={t("Clear Service Filters")}
                      onAction={() => {
                        setServiceSearch("");
                        setServiceCategoryFilter("all");
                        setCapacityFilter("all");
                        setSelectedZoneFilter("all");
                      }}
                    />
                  </div>
                ) : (
                  filteredServices.map((unit) => (
                    <div
                      key={unit.id}
                      className="rounded-xl border border-[#DCE7DF] bg-white p-4 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold text-[#26332B]">
                            {unit.unitName}
                          </p>
                          <p className="text-xs text-[#55665C]">
                            {t(unit.category)} &bull; {unit.zoneName}
                          </p>
                        </div>
                        <Badge variant={capacityBadge(unit.capacityStatus)}>
                          {t(unit.capacityStatus)}
                        </Badge>
                      </div>

                      <div className="grid grid-cols-3 gap-2 rounded-xl bg-[#F5F8F5] p-2.5 text-center">
                        <div>
                          <p className="text-[11px] text-[#55665C]">{t("Active")}</p>
                          <p className="text-sm font-semibold text-[#174B35]">
                            {unit.activeReferrals}
                          </p>
                        </div>
                        <div>
                          <p className="text-[11px] text-[#55665C]">{t("Completed")}</p>
                          <p className="text-sm font-semibold text-[#174B35]">
                            {unit.completedThisMonth}
                          </p>
                        </div>
                        <div>
                          <p className="text-[11px] text-[#55665C]">
                            {t("Avg Response")}
                          </p>
                          <p className="text-sm font-semibold text-[#174B35]">
                            {unit.avgResponseHours}h
                          </p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          )}

          {/* Reports Interface */}
          {showSection("reports") && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <Card className="lg:col-span-7">
                <CardHeader>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <CardTitle>{t("District Reports Interface")}</CardTitle>
                      <CardDescription>
                        {t("Generate and inspect anonymized operational briefs.")}
                      </CardDescription>
                    </div>
                    <Button
                      size="sm"
                      disabled={generatingSnapshot}
                      onClick={() => void handleGenerateSnapshotReport()}
                    >
                      <Plus className="h-4 w-4" />
                      <span>
                        {generatingSnapshot
                          ? t("Generating...")
                          : t("Generate Snapshot")}
                      </span>
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {reports.map((report) => {
                    const isSelected = previewReport?.id === report.id;
                    return (
                      <div
                        key={report.id}
                        className={`rounded-xl border p-4 transition-all ${
                          isSelected
                            ? "border-[#174B35] bg-[#E5F0E7]/45"
                            : "border-[#DCE7DF] bg-white hover:bg-[#F5F8F5]"
                        }`}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="space-y-1">
                            <p className="text-sm font-semibold text-[#26332B]">
                              {report.title}
                            </p>
                            <p className="text-xs text-[#55665C]">
                              {report.period} &bull; {report.scope}
                            </p>
                          </div>
                          <Badge
                            variant={
                              report.status === "Ready (Synthetic)"
                                ? "default"
                                : "muted"
                            }
                          >
                            {t(report.status)}
                          </Badge>
                        </div>
                        <p className="mt-2 text-xs text-[#47584E] leading-relaxed">
                          {report.summary}
                        </p>
                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setPreviewReport(report)}
                          >
                            {t("Preview Brief")}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDownloadJsonSummary(report)}
                          >
                            <Download className="h-3.5 w-3.5" />
                            <span>{t("Export JSON (Anon)")}</span>
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </CardContent>
              </Card>

              <Card className="lg:col-span-5">
                <CardHeader>
                  <CardTitle>{t("Selected Report Preview")}</CardTitle>
                  <CardDescription>
                    {t("De-identified summary formatted for district review committees.")}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {previewReport ? (
                    <div className="space-y-4 rounded-xl border border-[#DCE7DF] bg-[#F5F8F5] p-4">
                      <div className="space-y-1">
                        <span className="font-mono text-[11px] text-[#55665C]">
                          REPORT ID: {previewReport.id}
                        </span>
                        <h4 className="font-serif text-base font-semibold text-[#174B35]">
                          {previewReport.title}
                        </h4>
                        <p className="text-xs text-[#55665C]">
                          Generated: {previewReport.generatedDate} &bull;{" "}
                          {previewReport.scope}
                        </p>
                      </div>
                      <p className="text-xs sm:text-sm text-[#26332B] leading-relaxed">
                        {previewReport.summary}
                      </p>
                      <div className="rounded-lg border border-[#DCE7DF] bg-white p-3 text-xs space-y-1.5">
                        <p className="font-semibold text-[#174B35]">
                          {t("Current Filtered Aggregate Figures")}
                        </p>
                        <p className="text-[#47584E]">
                          &bull; {t("Enrolled Beneficiaries (Anon)")}:
                          {totals.beneficiaries}
                        </p>
                        <p className="text-[#47584E]">
                          &bull; {t("Pending Follow-ups")}: {totals.pendingFollowUps}
                        </p>
                        <p className="text-[#47584E]">
                          &bull; {t("Interventions Completed")}:{" "}
                          {totals.interventionsCompleted}
                        </p>
                        <p className="text-[#47584E]">
                          &bull; {t("Avg Well-being Index")}: {totals.avgWellbeing} / 10
                        </p>
                      </div>
                    </div>
                  ) : (
                    <EmptyState
                      icon={FileBarChart2}
                      title={t("No report selected")}
                      description={t("Choose a brief from the report list to view its de-identified metrics.")}
                    />
                  )}
                </CardContent>
              </Card>
            </div>
          )}
        </>
      )}
    </DashboardShell>
  );
}
