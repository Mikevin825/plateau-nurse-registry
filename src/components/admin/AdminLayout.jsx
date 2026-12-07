import { useNavigate } from "react-router-dom";
import { logout } from "../../apiService";
import {
  FileCheck2,
  LayoutDashboard,
  Users,
  UserRoundCog,
  Building2,
  ScrollText,
  CloudDownload,
} from "lucide-react";
import PortalShell from "../PortalShell";
import useAuthUser from "../../hooks/useAuthUser";
import AdminSummaryProvider from "../../hooks/AdminSummaryProvider";
import useAdminSummary from "../../hooks/useAdminSummary";
import usePortalNotificationState from "../../hooks/usePortalNotificationState";

const BASE_LINKS = [
  { label: "Overview", to: "/admin/dashboard", end: true, Icon: LayoutDashboard },
  { label: "Nurses", to: "/admin/nurses", Icon: Users },
  { label: "Renewals", to: "/admin/renewals", Icon: FileCheck2 },
  { label: "Hospital HR", to: "/admin/hr-users", Icon: Building2 },
  { label: "Backup", to: "/admin/backup", Icon: CloudDownload },
];

function AdminPortal({ role, links, onSignOut }) {
  const { summary, error, loading, retry } = useAdminSummary();
  const notificationItems = [
    {
      id: "nurse-applications",
      count: Number(summary?.pending_nurses) || 0,
      title: "Nurse applications",
      description: "Awaiting review",
      to: "/admin/nurses?status=pending",
    },
    {
      id: "hr-registrations",
      count: Number(summary?.pending_hr_registrations) || 0,
      title: "Hospital HR requests",
      description: "Awaiting approval",
      to: "/admin/hr-users?tab=review",
    },
    {
      id: "renewals",
      count: Number(summary?.pending_renewals) || 0,
      title: "Licence renewals",
      description: "Documents to review",
      to: "/admin/renewals",
    },
  ];
  const notifications = usePortalNotificationState(
    notificationItems.filter((item) => item.count > 0).map((item) => ({
      ...item,
      id: `${item.id}-${item.count}`,
    })),
    "pnr_admin_read_notifications_v1",
  );

  return (
    <PortalShell
      brandTo="/admin/dashboard"
      roleLabel={role === "super_admin" ? "Super Admin" : "Supervisor"}
      navItems={links}
      settingsTo="/admin/settings"
      notificationsTo="/admin/dashboard"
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
    <AdminSummaryProvider>
      <AdminPortal role={role} links={links} onSignOut={handleSignOut} />
    </AdminSummaryProvider>
  );
}
