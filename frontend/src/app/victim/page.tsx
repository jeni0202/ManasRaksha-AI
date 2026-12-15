import { VictimPortalView } from "@/components/dashboard/VictimPortalView";
import { ProtectedPortal } from "@/components/auth/ProtectedPortal";

export default function VictimPage() {
  return (
    <ProtectedPortal>
      <VictimPortalView />
    </ProtectedPortal>
  );
}
