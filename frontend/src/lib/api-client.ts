import {
  DEMO_VICTIM_PROFILE,
  DISTRICT_TREND_SERIES,
  DISTRICT_ZONES,
  INITIAL_COUNSELLOR_ALERTS,
  INITIAL_DISTRICT_REPORTS,
  INITIAL_SUPPORT_REQUESTS,
  INITIAL_VICTIM_CHECKINS,
  SERVICE_COORDINATION_UNITS,
  SYNTHETIC_CASES,
} from "@/lib/mock-data";
import { saveDemoSession } from "@/lib/demo-auth";
import { nextDemoId } from "@/lib/utils";
import { z } from "zod";
import type {
  CheckInEntry,
  CounsellorAlert,
  DistrictOverviewData,
  DistrictReportRecord,
  DistrictTrendPoint,
  DistrictZoneSummary,
  FollowUpNote,
  FollowUpStatus,
  InterventionRecord,
  PreferredLanguage,
  ServiceCoordinationUnit,
  SupportRequest,
  SyntheticCase,
  VictimProfile,
  VictimRegistrationPayload,
  UserRole,
} from "@/types";

/**
 * ManasRaksha frontend data service.
 *
 * Production/demo portal operations are sent to FastAPI. Browser localStorage
 * fallback is disabled unless NEXT_PUBLIC_USE_DEMO_FALLBACK is explicitly "true".
 */

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:8000"
).replace(/\/+$/, "");

const DEMO_FALLBACK_ENABLED =
  process.env.NEXT_PUBLIC_USE_DEMO_FALLBACK === "true";
const ACCESS_TOKEN_KEY = "manasraksha_access_token_v1";

function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.sessionStorage.getItem(ACCESS_TOKEN_KEY);
}

function storeAccessToken(token: string): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(ACCESS_TOKEN_KEY, token);
  } catch {
    throw new ApiClientError(
      "Unable to keep your sign-in active for this browser session.",
      0
    );
  }
}

export function clearApiSession(): void {
  if (typeof window === "undefined") return;
  window.sessionStorage.removeItem(ACCESS_TOKEN_KEY);
}

export function hasPortalSession(): boolean {
  return DEMO_FALLBACK_ENABLED || Boolean(getAccessToken());
}

export class ApiClientError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
  }
}

async function apiRequest(
  path: string,
  init?: RequestInit
): Promise<unknown> {
  let response: Response;

  try {
    const headers = new Headers(init?.headers);
    headers.set("Accept", "application/json");
    if (init?.body) headers.set("Content-Type", "application/json");
    const token = getAccessToken();
    if (token) headers.set("Authorization", `Bearer ${token}`);
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers,
    });
  } catch {
    throw new ApiClientError(
      `Unable to reach the ManasRaksha API at ${API_BASE_URL}.`,
      0
    );
  }

  if (response.status === 401 && getAccessToken()) {
    clearApiSession();
    window.dispatchEvent(new Event("manasraksha:session-expired"));
  }
  const issuedToken = response.headers.get("X-Access-Token");
  if (response.ok && issuedToken) storeAccessToken(issuedToken);

  if (response.status === 204) {
    return undefined;
  }

  const text = await response.text();
  let payload: unknown = null;

  if (text) {
    try {
      payload = JSON.parse(text) as unknown;
    } catch {
      payload = text;
    }
  }

  if (!response.ok) {
    let message = `API request failed (${response.status}).`;

    if (
      typeof payload === "object" &&
      payload !== null &&
      "detail" in payload
    ) {
      const detail = (payload as { detail?: unknown }).detail;
      message =
        typeof detail === "string"
          ? detail
          : Array.isArray(detail)
            ? formatValidationDetails(detail)
            : message;
    } else if (typeof payload === "string" && payload) {
      message = payload;
    }

    throw new ApiClientError(message, response.status);
  }

  return payload;
}

function formatValidationDetails(details: unknown[]): string {
  const messages = details
    .map((detail) => {
      if (typeof detail !== "object" || detail === null || !("msg" in detail)) {
        return null;
      }
      const { msg } = detail as { msg?: unknown };
      return typeof msg === "string" ? msg : null;
    })
    .filter((message): message is string => message !== null)
    .slice(0, 3);

  return messages.length > 0
    ? `Please check the submitted data: ${messages.join(" ")}`
    : "The submitted data is invalid.";
}

const languageSchema = z.enum([
  "English",
  "Hindi",
  "Marathi",
  "Tamil",
  "Bengali",
  "Telugu",
]);
const moodSchema = z.enum([
  "calm",
  "hopeful",
  "tired",
  "anxious",
  "overwhelmed",
  "distressed",
]);
const ageBandSchema = z.enum(["18-24", "25-34", "35-44", "45+"]);
const alertLevelSchema = z.enum(["stable", "watch", "elevated", "priority"]);
const followUpStatusSchema = z.enum([
  "Pending Follow-up",
  "Outreach Scheduled",
  "Follow-up Completed",
  "Routine Monitoring",
]);
const supportChannelSchema = z.enum([
  "Confidential Chat",
  "Voice Callback",
  "Support Centre Visit",
]);
const checkInSchema: z.ZodType<CheckInEntry> = z.object({
  id: z.string(),
  dateLabel: z.string(),
  timestamp: z.string(),
  mood: moodSchema,
  wellbeingScore: z.number().finite().min(1).max(10),
  sleepRested: z.number().int().min(1).max(5),
  safetyComfort: z.number().int().min(1).max(5),
  note: z.string(),
  language: languageSchema,
  supportRequested: z.boolean(),
  entryMode: z
    .enum(["mood", "text"])
    .nullish()
    .transform((value) => value ?? undefined),
});
const supportRequestSchema: z.ZodType<SupportRequest> = z.object({
  id: z.string(),
  createdAt: z.string(),
  channel: supportChannelSchema,
  preferredWindow: z.enum([
    "Morning (9 AM - 12 PM)",
    "Afternoon (12 PM - 4 PM)",
    "Evening (4 PM - 8 PM)",
    "As soon as possible",
  ]),
  comfortNote: z.string(),
  status: z.enum([
    "Queued (Demo)",
    "Counsellor Assigned (Demo)",
    "Scheduled (Demo)",
  ]),
});
const victimProfileSchema: z.ZodType<VictimProfile> = z.object({
  anonymousId: z.string(),
  alias: z.string(),
  districtCode: z.string(),
  districtZone: z.string().optional(),
  ageBand: ageBandSchema.optional(),
  contactPreference: supportChannelSchema.optional(),
  preferredLanguage: languageSchema,
  enrolledSince: z.string(),
  supportTeamLabel: z.string(),
});
const followUpNoteSchema: z.ZodType<FollowUpNote> = z.object({
  id: z.string(),
  date: z.string(),
  author: z.string(),
  contactMode: z.enum([
    "Phone Check-in",
    "In-Person Session",
    "Secure Message",
    "Care Plan Review",
  ]),
  summary: z.string(),
  nextAction: z.string(),
});
const interventionSchema: z.ZodType<InterventionRecord> = z.object({
  id: z.string(),
  date: z.string(),
  serviceType: z.enum([
    "Trauma-Informed Counselling",
    "Legal Aid Referral",
    "Safe Housing Coordination",
    "Medical Care Linkage",
    "Community Welfare Support",
  ]),
  partnerAgency: z.string(),
  status: z.enum(["Completed", "In Progress", "Scheduled"]),
  outcomeNote: z.string(),
});
const caseSchema: z.ZodType<SyntheticCase> = z.object({
  id: z.string(),
  anonymousCode: z.string(),
  districtZone: z.string(),
  ageBand: ageBandSchema,
  preferredLanguage: languageSchema,
  enrolledDate: z.string(),
  lastCheckInLabel: z.string(),
  wellbeingScore: z.number().finite(),
  trendDelta: z.number().finite(),
  alertLevel: alertLevelSchema,
  followUpStatus: followUpStatusSchema,
  pendingReview: z.boolean(),
  assignedCounsellor: z.string(),
  decisionSupportSummary: z.string(),
  checkIns: z.array(checkInSchema),
  followUpNotes: z.array(followUpNoteSchema),
  interventions: z.array(interventionSchema),
});
const alertSchema: z.ZodType<CounsellorAlert> = z.object({
  id: z.string(),
  caseId: z.string(),
  anonymousCode: z.string(),
  level: z.enum(["watch", "elevated", "priority"]),
  headline: z.string(),
  decisionSupportSignal: z.string(),
  generatedAt: z.string(),
  acknowledged: z.boolean(),
  acknowledgedBy: z.string().optional(),
  acknowledgedAt: z.string().optional(),
});
const trendSchema: z.ZodType<DistrictTrendPoint> = z.object({
  month: z.string(),
  checkInsCompleted: z.number().finite(),
  avgWellbeingIndex: z.number().finite(),
  interventionsCompleted: z.number().finite(),
  followUpsPending: z.number().finite(),
});
const zoneSchema: z.ZodType<DistrictZoneSummary> = z.object({
  zoneId: z.string(),
  zoneName: z.string(),
  beneficiariesCount: z.number().finite(),
  activeCheckInRate: z.number().finite(),
  pendingFollowUps: z.number().finite(),
  interventionsCompleted: z.number().finite(),
  avgWellbeingScore: z.number().finite(),
});
const serviceSchema: z.ZodType<ServiceCoordinationUnit> = z.object({
  id: z.string(),
  unitName: z.string(),
  category: z.enum([
    "Counselling",
    "Legal Aid",
    "Shelter & Safety",
    "Medical Support",
    "Helpline Desk",
  ]),
  zoneName: z.string(),
  activeReferrals: z.number().finite(),
  completedThisMonth: z.number().finite(),
  avgResponseHours: z.number().finite(),
  capacityStatus: z.enum(["Available", "Moderate Load", "High Load"]),
});
const reportSchema: z.ZodType<DistrictReportRecord> = z.object({
  id: z.string(),
  title: z.string(),
  period: z.string(),
  generatedDate: z.string(),
  scope: z.string(),
  summary: z.string(),
  status: z.enum(["Ready (Synthetic)", "Scheduled"]),
});
const victimWorkspaceSchema = z.object({
  profile: victimProfileSchema,
  checkIns: z.array(checkInSchema),
  supportRequests: z.array(supportRequestSchema),
});
const counsellorWorkspaceSchema = z.object({
  cases: z.array(caseSchema),
  alerts: z.array(alertSchema),
});
const districtOverviewSchema: z.ZodType<DistrictOverviewData> = z.object({
  trends: z.array(trendSchema),
  zones: z.array(zoneSchema),
  services: z.array(serviceSchema),
  reports: z.array(reportSchema),
});
const loginResponseSchema = z.object({
  role: z.enum(["victim", "counsellor", "district"]),
  username: z.string(),
  anonymousId: z.string().nullable().optional(),
});

async function apiRequestValidated<T>(
  path: string,
  schema: z.ZodType<T>,
  init?: RequestInit
): Promise<T> {
  const payload = await apiRequest(path, init);
  const result = schema.safeParse(payload);
  if (!result.success) {
    const field = result.error.issues[0]?.path.join(".");
    throw new ApiClientError(
      `The API returned an invalid response from ${path}${field ? ` (${field})` : ""}.`,
      502
    );
  }
  return result.data;
}

export async function loginDemoAccount(
  username: string,
  password: string,
  role: UserRole
): Promise<{ role: UserRole; username: string }> {
  if (DEMO_FALLBACK_ENABLED) {
    return { role, username };
  }
  const result = await apiRequestValidated(
    "/api/v1/auth/login",
    loginResponseSchema,
    {
      method: "POST",
      body: JSON.stringify({ username, password, role }),
    }
  );
  return { role: result.role, username: result.username };
}

/**
 * Synthetic local fallback adapter.
 *
 * localStorage is used only when NEXT_PUBLIC_USE_DEMO_FALLBACK=true.
 * Normal operation sends data to the configured FastAPI backend.
 */

const STORE_KEY = "manasraksha_synthetic_store_v1";

interface SyntheticStore {
  victimProfile: VictimProfile;
  victimCheckIns: CheckInEntry[];
  supportRequests: SupportRequest[];
  cases: SyntheticCase[];
  alerts: CounsellorAlert[];
  reports: DistrictReportRecord[];
  registeredExtraCountByZone: Record<string, number>;
}

export interface VictimWorkspaceData {
  profile: VictimProfile;
  checkIns: CheckInEntry[];
  supportRequests: SupportRequest[];
}

export interface CounsellorWorkspaceData {
  cases: SyntheticCase[];
  alerts: CounsellorAlert[];
}

const delay = (ms = 200) => new Promise((resolve) => setTimeout(resolve, ms));

function buildDefaultStore(): SyntheticStore {
  return {
    victimProfile: { ...DEMO_VICTIM_PROFILE },
    victimCheckIns: [...INITIAL_VICTIM_CHECKINS],
    supportRequests: [...INITIAL_SUPPORT_REQUESTS],
    cases: SYNTHETIC_CASES.map((c) => ({
      ...c,
      checkIns: [...c.checkIns],
      followUpNotes: [...c.followUpNotes],
      interventions: [...c.interventions],
    })),
    alerts: INITIAL_COUNSELLOR_ALERTS.map((a) => ({ ...a })),
    reports: INITIAL_DISTRICT_REPORTS.map((r) => ({ ...r })),
    registeredExtraCountByZone: {},
  };
}

function readStore(): SyntheticStore {
  if (typeof window === "undefined") {
    return buildDefaultStore();
  }
  try {
    const raw = window.localStorage.getItem(STORE_KEY);
    if (!raw) {
      const seed = buildDefaultStore();
      window.localStorage.setItem(STORE_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw) as Partial<SyntheticStore>;
    const fallback = buildDefaultStore();
    return {
      victimProfile: parsed.victimProfile ?? fallback.victimProfile,
      victimCheckIns: parsed.victimCheckIns ?? fallback.victimCheckIns,
      supportRequests: parsed.supportRequests ?? fallback.supportRequests,
      cases: parsed.cases ?? fallback.cases,
      alerts: parsed.alerts ?? fallback.alerts,
      reports: parsed.reports ?? fallback.reports,
      registeredExtraCountByZone: parsed.registeredExtraCountByZone ?? {},
    };
  } catch {
    return buildDefaultStore();
  }
}

function writeStore(store: SyntheticStore): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORE_KEY, JSON.stringify(store));
  } catch {
    throw new Error("Unable to persist synthetic demo data in browser storage.");
  }
}

/**
 * GET /api/v1/victim/workspace
 */
export async function fetchVictimWorkspace(): Promise<VictimWorkspaceData> {
  if (!DEMO_FALLBACK_ENABLED) {
    return apiRequestValidated(
      "/api/v1/victim/workspace",
      victimWorkspaceSchema
    );
  }
  return fetchVictimWorkspaceFallback();
}

async function fetchVictimWorkspaceFallback(): Promise<VictimWorkspaceData> {
  await delay(180);
  const store = readStore();
  return {
    profile: store.victimProfile,
    checkIns: store.victimCheckIns,
    supportRequests: store.supportRequests,
  };
}

/**
 * POST /api/v1/victim/register
 * Registers a fictional anonymous beneficiary profile without PII.
 */
export async function registerFictionalVictim(
  payload: VictimRegistrationPayload
): Promise<VictimWorkspaceData> {
  if (!DEMO_FALLBACK_ENABLED) {
    const workspace = await apiRequestValidated(
      "/api/v1/victim/register",
      victimWorkspaceSchema,
      {
        method: "POST",
        body: JSON.stringify(payload),
      }
    );
    saveDemoSession(
      "victim",
      `${workspace.profile.alias} (${workspace.profile.anonymousId})`
    );
    return workspace;
  }
  return registerFictionalVictimFallback(payload);
}

async function registerFictionalVictimFallback(
  payload: VictimRegistrationPayload
): Promise<VictimWorkspaceData> {
  await delay(240);
  const store = readStore();

  const randomCode = Math.floor(1000 + Math.random() * 8999);
  const anonymousId = `MR-ANON-${randomCode}`;
  const todayLabel = new Date().toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  const zoneNumber =
    DISTRICT_ZONES.findIndex((z) => z.zoneName === payload.districtZone) + 1;

  const newProfile: VictimProfile = {
    anonymousId,
    alias: payload.alias.trim(),
    districtCode: `Zone-0${Math.max(1, zoneNumber)} (${payload.districtZone})`,
    districtZone: payload.districtZone,
    ageBand: payload.ageBand,
    contactPreference: payload.contactPreference,
    preferredLanguage: payload.preferredLanguage,
    enrolledSince: todayLabel,
    supportTeamLabel: "Care Circle Intake Desk (Demo)",
  };

  // Create matching anonymized synthetic case for counsellor & aggregate district views
  const newCaseId = nextDemoId("case");
  const newCase: SyntheticCase = {
    id: newCaseId,
    anonymousCode: `MR-CASE-${randomCode}`,
    districtZone: payload.districtZone,
    ageBand: payload.ageBand,
    preferredLanguage: payload.preferredLanguage,
    enrolledDate: todayLabel,
    lastCheckInLabel: "Awaiting first check-in",
    wellbeingScore: 6.5,
    trendDelta: 0,
    alertLevel: "watch",
    followUpStatus: "Pending Follow-up",
    pendingReview: true,
    assignedCounsellor: "Dr. Ananya Deshmukh",
    decisionSupportSummary: `Decision-Support Signal (Non-Diagnostic): Newly registered fictional profile (${newProfile.alias}) preferring ${payload.contactPreference} in ${payload.preferredLanguage}.`,
    checkIns: [],
    followUpNotes: [],
    interventions: [],
  };

  store.victimProfile = newProfile;
  store.victimCheckIns = [];
  store.supportRequests = [];
  store.cases = [newCase, ...store.cases];
  store.registeredExtraCountByZone[payload.districtZone] =
    (store.registeredExtraCountByZone[payload.districtZone] ?? 0) + 1;

  writeStore(store);
  saveDemoSession("victim", `${newProfile.alias} (${anonymousId})`);

  return {
    profile: store.victimProfile,
    checkIns: store.victimCheckIns,
    supportRequests: store.supportRequests,
  };
}

/**
 * PATCH /api/v1/victim/language
 */
export async function updateVictimLanguage(
  language: PreferredLanguage
): Promise<VictimProfile> {
  if (!DEMO_FALLBACK_ENABLED) {
    return apiRequestValidated("/api/v1/victim/language", victimProfileSchema, {
      method: "PATCH",
      body: JSON.stringify({ language }),
    });
  }
  return updateVictimLanguageFallback(language);
}

async function updateVictimLanguageFallback(
  language: PreferredLanguage
): Promise<VictimProfile> {
  await delay(120);
  const store = readStore();
  store.victimProfile = {
    ...store.victimProfile,
    preferredLanguage: language,
  };
  writeStore(store);
  return store.victimProfile;
}

/**
 * POST /api/v1/victim/checkins
 */
export async function submitCheckIn(
  entry: CheckInEntry
): Promise<VictimWorkspaceData> {
  if (!DEMO_FALLBACK_ENABLED) {
    return apiRequestValidated(
      "/api/v1/victim/checkins",
      victimWorkspaceSchema,
      {
        method: "POST",
        body: JSON.stringify(entry),
      }
    );
  }
  return submitCheckInFallback(entry);
}

async function submitCheckInFallback(
  entry: CheckInEntry
): Promise<VictimWorkspaceData> {
  await delay(220);
  const store = readStore();
  store.victimCheckIns = [...store.victimCheckIns, entry];

  // Sync latest check-in into the matching synthetic case if present
  const activeCodeSuffix = store.victimProfile.anonymousId.replace("MR-ANON-", "");
  const matchingCaseIdx = store.cases.findIndex(
    (c) =>
      c.anonymousCode === `MR-CASE-${activeCodeSuffix}` ||
      (store.victimProfile.anonymousId === DEMO_VICTIM_PROFILE.anonymousId &&
        c.id === "case-104")
  );

  if (matchingCaseIdx >= 0) {
    const existing = store.cases[matchingCaseIdx];
    const updatedCheckIns = [...existing.checkIns, entry];
    store.cases[matchingCaseIdx] = {
      ...existing,
      checkIns: updatedCheckIns,
      wellbeingScore: entry.wellbeingScore,
      lastCheckInLabel: "Just now",
      pendingReview: entry.supportRequested || entry.wellbeingScore < 5 ? true : existing.pendingReview,
      followUpStatus: entry.supportRequested ? "Pending Follow-up" : existing.followUpStatus,
    };
  }

  writeStore(store);
  return {
    profile: store.victimProfile,
    checkIns: store.victimCheckIns,
    supportRequests: store.supportRequests,
  };
}

/**
 * POST /api/v1/victim/support-requests
 */
export async function submitSupportRequest(
  request: SupportRequest
): Promise<SupportRequest[]> {
  if (!DEMO_FALLBACK_ENABLED) {
    return apiRequestValidated(
      "/api/v1/victim/support-requests",
      z.array(supportRequestSchema),
      {
        method: "POST",
        body: JSON.stringify(request),
      }
    );
  }
  return submitSupportRequestFallback(request);
}

async function submitSupportRequestFallback(
  request: SupportRequest
): Promise<SupportRequest[]> {
  await delay(200);
  const store = readStore();
  store.supportRequests = [request, ...store.supportRequests];
  writeStore(store);
  return store.supportRequests;
}

/**
 * GET /api/v1/counsellor/workspace
 */
export async function fetchCounsellorWorkspace(): Promise<CounsellorWorkspaceData> {
  if (!DEMO_FALLBACK_ENABLED) {
    return apiRequestValidated(
      "/api/v1/counsellor/workspace",
      counsellorWorkspaceSchema
    );
  }
  return fetchCounsellorWorkspaceFallback();
}

async function fetchCounsellorWorkspaceFallback(): Promise<CounsellorWorkspaceData> {
  await delay(190);
  const store = readStore();
  return { cases: store.cases, alerts: store.alerts };
}

/**
 * POST /api/v1/counsellor/alerts/{alertId}/acknowledge
 */
export async function acknowledgeCounsellorAlert(
  alertId: string
): Promise<CounsellorAlert[]> {
  if (!DEMO_FALLBACK_ENABLED) {
    return apiRequestValidated(
      `/api/v1/counsellor/alerts/${encodeURIComponent(alertId)}/acknowledge`,
      z.array(alertSchema),
      { method: "POST" }
    );
  }
  await delay(150);
  const store = readStore();
  store.alerts = store.alerts.map((alert) =>
    alert.id === alertId
      ? {
          ...alert,
          acknowledged: true,
          acknowledgedBy: "Dr. Ananya Deshmukh (Demo)",
          acknowledgedAt: new Date().toLocaleString("en-GB", {
            day: "2-digit",
            month: "short",
            hour: "2-digit",
            minute: "2-digit",
          }),
        }
      : alert
  );
  writeStore(store);
  return store.alerts;
}

/**
 * PATCH /api/v1/counsellor/cases/{caseId}/followup-status
 */
export async function updateCaseFollowUpStatus(
  caseId: string,
  followUpStatus: FollowUpStatus
): Promise<SyntheticCase[]> {
  if (!DEMO_FALLBACK_ENABLED) {
    return apiRequestValidated(
      `/api/v1/counsellor/cases/${encodeURIComponent(caseId)}/followup-status`,
      z.array(caseSchema),
      {
        method: "PATCH",
        body: JSON.stringify({ followUpStatus }),
      }
    );
  }
  await delay(150);
  const store = readStore();
  store.cases = store.cases.map((item) =>
    item.id === caseId
      ? {
          ...item,
          followUpStatus,
          pendingReview: followUpStatus === "Pending Follow-up",
        }
      : item
  );
  writeStore(store);
  return store.cases;
}

/**
 * POST /api/v1/counsellor/cases/{caseId}/notes
 */
export async function addCaseFollowUpNote(
  caseId: string,
  note: FollowUpNote
): Promise<SyntheticCase[]> {
  if (!DEMO_FALLBACK_ENABLED) {
    return apiRequestValidated(
      `/api/v1/counsellor/cases/${encodeURIComponent(caseId)}/notes`,
      z.array(caseSchema),
      {
        method: "POST",
        body: JSON.stringify(note),
      }
    );
  }
  await delay(180);
  const store = readStore();
  store.cases = store.cases.map((item) =>
    item.id === caseId
      ? {
          ...item,
          followUpNotes: [note, ...item.followUpNotes],
          pendingReview: false,
          followUpStatus:
            item.followUpStatus === "Pending Follow-up"
              ? "Outreach Scheduled"
              : item.followUpStatus,
        }
      : item
  );
  writeStore(store);
  return store.cases;
}

/**
 * PATCH /api/v1/counsellor/cases/{caseId}/interventions/{interventionId}
 */
export async function cycleCaseInterventionStatus(
  caseId: string,
  interventionId: string
): Promise<SyntheticCase[]> {
  if (!DEMO_FALLBACK_ENABLED) {
    return apiRequestValidated(
      `/api/v1/counsellor/cases/${encodeURIComponent(caseId)}/interventions/${encodeURIComponent(interventionId)}`,
      z.array(caseSchema),
      { method: "PATCH" }
    );
  }
  await delay(120);
  const order: Record<
    "Scheduled" | "In Progress" | "Completed",
    "Scheduled" | "In Progress" | "Completed"
  > = {
    Scheduled: "In Progress",
    "In Progress": "Completed",
    Completed: "Scheduled",
  };

  const store = readStore();
  store.cases = store.cases.map((item) =>
    item.id === caseId
      ? {
          ...item,
          interventions: item.interventions.map((intv) =>
            intv.id === interventionId
              ? { ...intv, status: order[intv.status] }
              : intv
          ),
        }
      : item
  );
  writeStore(store);
  return store.cases;
}

/**
 * GET /api/v1/district/overview
 * Exposes strictly aggregated, de-identified counts only.
 */
export async function fetchDistrictOverview(): Promise<DistrictOverviewData> {
  if (!DEMO_FALLBACK_ENABLED) {
    return apiRequestValidated(
      "/api/v1/district/overview",
      districtOverviewSchema
    );
  }
  await delay(190);
  const store = readStore();

  const zones = DISTRICT_ZONES.map((zone) => {
    const extraRegistered = store.registeredExtraCountByZone[zone.zoneName] ?? 0;
    const zoneCases = store.cases.filter((c) => c.districtZone === zone.zoneName);
    const dynamicPendingDelta =
      zoneCases.filter((c) => c.followUpStatus === "Pending Follow-up").length -
      SYNTHETIC_CASES.filter(
        (c) => c.districtZone === zone.zoneName && c.followUpStatus === "Pending Follow-up"
      ).length;

    return {
      ...zone,
      beneficiariesCount: zone.beneficiariesCount + extraRegistered,
      pendingFollowUps: Math.max(0, zone.pendingFollowUps + dynamicPendingDelta),
    };
  });

  return {
    trends: DISTRICT_TREND_SERIES,
    zones,
    services: SERVICE_COORDINATION_UNITS,
    reports: store.reports,
  };
}

/**
 * POST /api/v1/district/reports/snapshot
 */
export async function createDistrictSnapshotReport(
  report: DistrictReportRecord
): Promise<DistrictReportRecord[]> {
  if (!DEMO_FALLBACK_ENABLED) {
    return apiRequestValidated(
      "/api/v1/district/reports/snapshot",
      z.array(reportSchema),
      {
        method: "POST",
        body: JSON.stringify(report),
      }
    );
  }
  await delay(180);
  const store = readStore();
  store.reports = [report, ...store.reports];
  writeStore(store);
  return store.reports;
}

/**
 * Resets all synthetic browser demo data back to the clean initial dataset.
 */
export async function resetSyntheticDemoData(): Promise<void> {
  if (!DEMO_FALLBACK_ENABLED) {
    const response = await apiRequest("/api/v1/victim/reset", {
      method: "POST",
    });
    if (response !== undefined) {
      throw new ApiClientError(
        "The API returned an invalid response from /api/v1/victim/reset.",
        502
      );
    }
    return;
  }
  await delay(140);
  const fresh = buildDefaultStore();
  writeStore(fresh);
}

