import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { BriefcaseBusiness, Building2, ClipboardCheck, FileBarChart2, LayoutDashboard, Users } from "lucide-react";
import { getMyFacility, logout } from "../../apiService";
import PortalShell from "../PortalShell";
import { Button, Dialog } from "../ui";
import HRDirectoryProvider from "../../hooks/HRDirectoryProvider";
import useHRDirectory from "../../hooks/useHRDirectory";
import usePortalNotificationState from "../../hooks/usePortalNotificationState";

const LINKS = [
  { label: "Dashboard", to: "/hr/dashboard", end: true, Icon: LayoutDashboard },
  { label: "Nurses", to: "/hr/nurses", Icon: Users },
  { label: "Employment", to: "/hr/employment", Icon: ClipboardCheck },
  { label: "Licences", to: "/hr/workforce", Icon: BriefcaseBusiness },
  { label: "Facility", to: "/hr/facility", Icon: Building2 },
  { label: "Reports", to: "/hr/reports", Icon: FileBarChart2 },
];

function HRPortal({ onSignOut }) {
  const navigate = useNavigate();
  const [facility, setFacility] = useState(null);
  const [reminderOpen, setReminderOpen] = useState(false);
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
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return undefined;
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const data = await getMyFacility(token);
        if (cancelled) return;
        setFacility(data);
        const incomplete = !data.approved && (data.onboarding_missing?.length || 0) > 0;
        if (incomplete && window.location.pathname !== "/hr/facility") {
          setReminderOpen(true);
        }
      } catch {
        setFacility(null);
      }
    }, 0);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, []);

  const notifications = usePortalNotificationState(
    notificationItems.filter((item) => item.count > 0).map((item) => ({
      ...item,
      id: `${item.id}-${item.count}`,
    })),
    "pnr_hr_read_notifications_v1",
  );

  const missing = facility?.onboarding_missing || [];

  return (
    <>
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
      <Dialog
        open={reminderOpen}
        onClose={() => setReminderOpen(false)}
        eyebrow="ONBOARDING INCOMPLETE"
        title="Finish your hospital setup"
        description={`${facility?.name || "Your facility"} needs a few more details before NANNM can review it.`}
      >
        <div className="pnr-stack-sm">
          {missing.length > 0 && (
            <ul style={{ margin: 0, paddingLeft: "1.1rem", color: "var(--ink-70)" }}>
              {missing.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )}
          <p style={{ margin: 0, color: "var(--ink-70)" }}>
            We will also email the facility admin every five days until setup is complete.
          </p>
          <div style={{ display: "flex", gap: "var(--space-3)", flexWrap: "wrap" }}>
            <Button
              onClick={() => {
                setReminderOpen(false);
                navigate("/hr/facility");
              }}
            >
              Complete onboarding
            </Button>
            <Button variant="secondary" onClick={() => setReminderOpen(false)}>
              Later
            </Button>
          </div>
        </div>
      </Dialog>
    </>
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
