import { CounsellorPortalView } from "@/components/dashboard/CounsellorPortalView";
import { ProtectedPortal } from "@/components/auth/ProtectedPortal";

export default function CounsellorPage() {
  return (
    <ProtectedPortal>
      <CounsellorPortalView />
    </ProtectedPortal>
  );
}
