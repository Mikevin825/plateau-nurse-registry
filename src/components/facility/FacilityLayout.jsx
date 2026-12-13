import { useNavigate } from "react-router-dom";
import {
  BriefcaseBusiness,
  ClipboardList,
  LayoutDashboard,
} from "lucide-react";
import { logout } from "../../apiService";
import PortalShell from "../PortalShell";

const LINKS = [
  { label: "Dashboard", to: "/facility/dashboard", end: true, Icon: LayoutDashboard },
  { label: "Onboarding", to: "/facility/onboarding", Icon: ClipboardList },
  { label: "Hospital HR", to: "/hr/dashboard", Icon: BriefcaseBusiness },
];

export default function FacilityLayout() {
  const navigate = useNavigate();

  function handleSignOut() {
    const token = localStorage.getItem("token");
    logout(token)
      .catch(() => {})
      .finally(() => {
        localStorage.removeItem("token");
        navigate("/hospital/login", { replace: true });
      });
  }

  return (
    <PortalShell
      brandTo="/facility/dashboard"
      roleLabel="Hospital facility"
      navItems={LINKS}
      settingsTo="/hr/settings"
      onSignOut={handleSignOut}
    />
  );
}
