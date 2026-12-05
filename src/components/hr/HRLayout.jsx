import { useNavigate } from "react-router-dom";
import { ClipboardCheck, FileBarChart2, LayoutDashboard, Users, BriefcaseBusiness } from "lucide-react";
import { logout } from "../../apiService";
import PortalShell from "../PortalShell";
import HRDirectoryProvider from "../../hooks/HRDirectoryProvider";

const LINKS = [
  { label: "Dashboard", to: "/hr/dashboard", end: true, Icon: LayoutDashboard },
  { label: "My Workers", to: "/hr/nurses", Icon: Users },
  { label: "Employment Requests", to: "/hr/employment", Icon: ClipboardCheck },
  { label: "Workforce Management", to: "/hr/workforce", Icon: BriefcaseBusiness },
  { label: "Reports", to: "/hr/reports", Icon: FileBarChart2 },
];

export default function HRLayout() {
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
    <HRDirectoryProvider>
      <PortalShell
        brandTo="/hr/dashboard"
        roleLabel="Hospital HR"
        navItems={LINKS}
        settingsTo="/hr/settings"
        notificationsTo="/hr/dashboard"
        onSignOut={handleSignOut}
      />
    </HRDirectoryProvider>
  );
}
