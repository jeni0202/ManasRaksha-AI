"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { LoadingPanel } from "@/components/ui/feedback";
import { hasPortalSession } from "@/lib/api-client";
import { useI18n } from "@/lib/i18n";

const SESSION_CHANGE_EVENT = "manasraksha:session-expired";

interface ProtectedPortalProps {
  children: React.ReactNode;
}

export function ProtectedPortal({ children }: ProtectedPortalProps) {
  const router = useRouter();
  const { t } = useI18n();
  const subscribe = React.useCallback((onStoreChange: () => void) => {
    window.addEventListener(SESSION_CHANGE_EVENT, onStoreChange);
    return () => window.removeEventListener(SESSION_CHANGE_EVENT, onStoreChange);
  }, []);
  const authorized = React.useSyncExternalStore(
    subscribe,
    hasPortalSession,
    () => false
  );

  React.useEffect(() => {
    if (!authorized) {
      router.replace("/login");
    }
  }, [authorized, router]);

  if (!authorized) {
    return <LoadingPanel label={t("Checking your sign-in...")} />;
  }

  return children;
}
