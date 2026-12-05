import { useNavigate } from "react-router-dom";
import { logout } from "../../apiService";
import {
  FileCheck2,
  LayoutDashboard,
  Users,
  UserRoundCog,
  Building2,
  ScrollText,
} from "lucide-react";
import PortalShell from "../PortalShell";
import useAuthUser from "../../hooks/useAuthUser";

const BASE_LINKS = [
  { label: "Overview", to: "/admin/dashboard", end: true, Icon: LayoutDashboard },
  { label: "Nurses", to: "/admin/nurses", Icon: Users },
  { label: "Renewals", to: "/admin/renewals", Icon: FileCheck2 },
  { label: "Hospital HR", to: "/admin/hr-users", Icon: Building2 },
];

export default function AdminLayout() {
  const navigate = useNavigate();
  const user = useAuthUser();
  const role = user?.role || "";
  const token = localStorage.getItem("token");

  const links =
    role === "super_admin"
      ? [
          ...BASE_LINKS,
          { label: "Hospitals", to: "/admin/hospitals", Icon: Building2 },
          { label: "Supervisors", to: "/admin/supervisors", Icon: UserRoundCog },
          { label: "Audit log", to: "/admin/audit-log", Icon: ScrollText },
        ]
      : BASE_LINKS;

  function handleSignOut() {
    logout(token)
      .catch(() => {})
      .finally(() => {
        localStorage.removeItem("token");
        navigate("/admin/login", { replace: true });
      });
  }

  return (
    <PortalShell
      brandTo="/admin/dashboard"
      roleLabel={role === "super_admin" ? "Super Admin" : "Supervisor"}
      navItems={links}
      settingsTo="/admin/settings"
      notificationsTo="/admin/dashboard"
      onSignOut={handleSignOut}
    />
  );
}
