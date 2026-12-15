/**
 * Core domain types for ManasRaksha AI.
 * All records in this prototype use fictional synthetic data only.
 */

export type UserRole = "victim" | "counsellor" | "district";

export type PreferredLanguage =
  | "English"
  | "Hindi"
  | "Marathi"
  | "Tamil"
  | "Bengali"
  | "Telugu";

export type MoodOption =
  | "calm"
  | "hopeful"
  | "tired"
  | "anxious"
  | "overwhelmed"
  | "distressed";

export type AlertLevel = "stable" | "watch" | "elevated" | "priority";

export type FollowUpStatus =
  | "Pending Follow-up"
  | "Outreach Scheduled"
  | "Follow-up Completed"
  | "Routine Monitoring";

export type CheckInMode = "mood" | "text";

export type AgeBand = "18-24" | "25-34" | "35-44" | "45+";

export interface CheckInEntry {
  id: string;
  dateLabel: string;
  timestamp: string;
  mood: MoodOption;
  /** Numeric scale (1-10) used solely for longitudinal wellbeing trend visualization */
  wellbeingScore: number;
  sleepRested: number; // 1-5
  safetyComfort: number; // 1-5
  /** Optional reflection; users are never required to describe traumatic incidents */
  note: string;
  language: PreferredLanguage;
  supportRequested: boolean;
  entryMode?: CheckInMode;
}

export interface SupportRequest {
  id: string;
  createdAt: string;
  channel: "Confidential Chat" | "Voice Callback" | "Support Centre Visit";
  preferredWindow: "Morning (9 AM - 12 PM)" | "Afternoon (12 PM - 4 PM)" | "Evening (4 PM - 8 PM)" | "As soon as possible";
  comfortNote: string;
  status: "Queued (Demo)" | "Counsellor Assigned (Demo)" | "Scheduled (Demo)";
}

export interface VictimProfile {
  anonymousId: string;
  alias: string;
  districtCode: string;
  districtZone?: string;
  ageBand?: AgeBand;
  contactPreference?: SupportRequest["channel"];
  preferredLanguage: PreferredLanguage;
  enrolledSince: string;
  supportTeamLabel: string;
}

export interface VictimRegistrationPayload {
  alias: string;
  ageBand: AgeBand;
  districtZone: string;
  preferredLanguage: PreferredLanguage;
  contactPreference: SupportRequest["channel"];
  password: string;
}

export interface FollowUpNote {
  id: string;
  date: string;
  author: string;
  contactMode: "Phone Check-in" | "In-Person Session" | "Secure Message" | "Care Plan Review";
  summary: string;
  nextAction: string;
}

export interface InterventionRecord {
  id: string;
  date: string;
  serviceType:
    | "Trauma-Informed Counselling"
    | "Legal Aid Referral"
    | "Safe Housing Coordination"
    | "Medical Care Linkage"
    | "Community Welfare Support";
  partnerAgency: string;
  status: "Completed" | "In Progress" | "Scheduled";
  outcomeNote: string;
}

export interface CounsellorAlert {
  id: string;
  caseId: string;
  anonymousCode: string;
  level: Exclude<AlertLevel, "stable">;
  headline: string;
  /** Framed strictly as non-diagnostic decision support */
  decisionSupportSignal: string;
  generatedAt: string;
  acknowledged: boolean;
  acknowledgedBy?: string;
  acknowledgedAt?: string;
}

export interface SyntheticCase {
  id: string;
  anonymousCode: string;
  districtZone: string;
  ageBand: AgeBand;
  preferredLanguage: PreferredLanguage;
  enrolledDate: string;
  lastCheckInLabel: string;
  wellbeingScore: number;
  trendDelta: number;
  alertLevel: AlertLevel;
  followUpStatus: FollowUpStatus;
  pendingReview: boolean;
  assignedCounsellor: string;
  /** Presented strictly as decision-support context, never a medical/psychological diagnosis */
  decisionSupportSummary: string;
  checkIns: CheckInEntry[];
  followUpNotes: FollowUpNote[];
  interventions: InterventionRecord[];
}

export interface DistrictTrendPoint {
  month: string;
  checkInsCompleted: number;
  avgWellbeingIndex: number;
  interventionsCompleted: number;
  followUpsPending: number;
}

export interface DistrictZoneSummary {
  zoneId: string;
  zoneName: string;
  beneficiariesCount: number;
  activeCheckInRate: number;
  pendingFollowUps: number;
  interventionsCompleted: number;
  avgWellbeingScore: number;
}

export interface ServiceCoordinationUnit {
  id: string;
  unitName: string;
  category: "Counselling" | "Legal Aid" | "Shelter & Safety" | "Medical Support" | "Helpline Desk";
  zoneName: string;
  activeReferrals: number;
  completedThisMonth: number;
  avgResponseHours: number;
  capacityStatus: "Available" | "Moderate Load" | "High Load";
}

export interface DistrictReportRecord {
  id: string;
  title: string;
  period: string;
  generatedDate: string;
  scope: string;
  summary: string;
  status: "Ready (Synthetic)" | "Scheduled";
}

export interface DemoSession {
  role: UserRole;
  displayName: string;
  badgeCode: string;
  signedInAt: string;
}

export interface DistrictOverviewData {
  trends: DistrictTrendPoint[];
  zones: DistrictZoneSummary[];
  services: ServiceCoordinationUnit[];
  reports: DistrictReportRecord[];
}

export interface ApiResponse<T> {
  data: T;
  source: "synthetic-local" | "fastapi";
}
