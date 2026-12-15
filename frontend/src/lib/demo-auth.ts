import type { DemoSession, UserRole } from "@/types";

const STORAGE_KEY = "manasraksha_demo_session_v1";

export const DEMO_ROLE_PRESETS: Record<
  UserRole,
  {
    role: UserRole;
    title: string;
    subtitle: string;
    displayName: string;
    badgeCode: string;
    route: string;
  }
> = {
  victim: {
    role: "victim",
    title: "Beneficiary / Survivor Portal",
    subtitle: "Private daily check-ins, wellbeing trends, and gentle human support requests.",
    displayName: "Anonymous Beneficiary (Lotus-4821)",
    badgeCode: "MR-ANON-4821",
    route: "/victim",
  },
  counsellor: {
    role: "counsellor",
    title: "Counsellor Workspace",
    subtitle: "Review decision-support alerts, longitudinal check-ins, and log human follow-ups.",
    displayName: "Dr. Ananya Deshmukh (Demo)",
    badgeCode: "CNSL-DEMO-09",
    route: "/counsellor",
  },
  district: {
    role: "district",
    title: "District Nodal Officer",
    subtitle: "Privacy-preserving regional capacity, service coordination, and aggregate reporting.",
    displayName: "R. Subramanian, DNO (Demo)",
    badgeCode: "DIST-DEMO-04",
    route: "/district",
  },
};

/**
 * Simulated client-side session helper for demo navigation only.
 * Kept strictly separate from production authentication.
 */
export function saveDemoSession(role: UserRole, customName?: string): DemoSession {
  const preset = DEMO_ROLE_PRESETS[role];
  const session: DemoSession = {
    role,
    displayName: customName?.trim() || preset.displayName,
    badgeCode: preset.badgeCode,
    signedInAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
  };

  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    } catch {
      // Ignore storage quota errors in private browsing
    }
  }

  return session;
}

export function getDemoSession(): DemoSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as DemoSession;
  } catch {
    return null;
  }
}

export function clearDemoSession(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}
