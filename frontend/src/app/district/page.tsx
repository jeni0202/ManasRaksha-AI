import { DistrictPortalView } from "@/components/dashboard/DistrictPortalView";
import { ProtectedPortal } from "@/components/auth/ProtectedPortal";

export default function DistrictPage() {
  return (
    <ProtectedPortal>
      <DistrictPortalView />
    </ProtectedPortal>
  );
}
