import { useNavigate } from "react-router-dom";
import { BriefcaseBusiness, Building2, ClipboardCheck, FileBarChart2, LayoutDashboard, Users } from "lucide-react";
import { logout } from "../../apiService";
import PortalShell from "../PortalShell";
import HRDirectoryProvider from "../../hooks/HRDirectoryProvider";
import useHRDirectory from "../../hooks/useHRDirectory";
import usePortalNotificationState from "../../hooks/usePortalNotificationState";

const LINKS = [
  { label: "Dashboard", to: "/hr/dashboard", end: true, Icon: LayoutDashboard },
  { label: "Nurses", to: "/hr/nurses", Icon: Users },
  { label: "Employment", to: "/hr/employment", Icon: ClipboardCheck },
  { label: "Licences", to: "/hr/workforce", Icon: BriefcaseBusiness },
  { label: "Facility", to: "/facility/dashboard", Icon: Building2 },
  { label: "Reports", to: "/hr/reports", Icon: FileBarChart2 },
];

function HRPortal({ onSignOut }) {
  const { nurses, loading, error, retry } = useHRDirectory();
  const employmentRequests = nurses.filter((nurse) => nurse.employment === "Pending").length;
  const expiringLicences = nurses.filter((nurse) => nurse.licenceStatus === "Expiring Soon").length;
  const expiredLicences = nurses.filter((nurse) => nurse.licenceStatus === "Expired").length;
  const notificationItems = [
    {
      id: "employment-requests",
      count: employmentRequests,
      title: "Employment requests",
      description: "Claims awaiting confirmation",
      to: "/hr/employment",
    },
    {
      id: "expiring-licences",
      count: expiringLicences,
      title: "Licences expiring soon",
      description: "Review workforce records",
      to: "/hr/workforce",
    },
    {
      id: "expired-licences",
      count: expiredLicences,
      title: "Expired licences",
      description: "Review workforce records",
      to: "/hr/workforce",
    },
  ];
  const notifications = usePortalNotificationState(
    notificationItems.filter((item) => item.count > 0).map((item) => ({
      ...item,
      id: `${item.id}-${item.count}`,
    })),
    "pnr_hr_read_notifications_v1",
  );

  return (
    <PortalShell
      brandTo="/hr/dashboard"
      roleLabel="Hospital HR"
      navItems={LINKS}
      settingsTo="/hr/settings"
      notificationsTo="/hr/employment"
      notificationItems={notifications.items}
      notificationCount={notifications.unreadCount}
      notificationCountLabel="unread updates"
      notificationLoading={loading}
      notificationError={error || notifications.error}
      onNotificationRetry={retry}
      onMarkNotificationsRead={notifications.markAllRead}
      onSignOut={onSignOut}
    />
  );
}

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
      <HRPortal onSignOut={handleSignOut} />
    </HRDirectoryProvider>
  );
}
