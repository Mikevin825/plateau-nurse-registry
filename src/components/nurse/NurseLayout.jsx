import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Bell, CreditCard, FileCheck2, LayoutDashboard, UserRound } from "lucide-react";
import { getNurseActivity, logout } from "../../apiService";
import PortalShell from "../PortalShell";

const READ_KEY = "pnr_nurse_read_ids_v1";

function countUnread(activity) {
  if (Number.isFinite(activity?.unread_count)) return activity.unread_count;
  try {
    const read = new Set(JSON.parse(localStorage.getItem(READ_KEY) || "[]"));
    const allIds = [
      ...(activity?.documents || []).map((document) => `document-${document.id}-${document.decision}`),
      ...(activity?.notifications || []).map((notification) => `notification-${notification.id}-${notification.status}`),
    ];
    return allIds.filter((id) => !read.has(id)).length;
  } catch {
    return 0;
  }
}

export default function NurseLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const isNotificationsPage = location.pathname === "/nurse/notifications";
  const [unread, setUnread] = useState(0);
  const token = localStorage.getItem("token");

  useEffect(() => {
    let active = true;
    if (!token) return undefined;
    getNurseActivity(token)
      .then((activity) => {
        if (active) setUnread(countUnread(activity));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [token, isNotificationsPage]);

  function handleSignOut() {
    logout(token)
      .catch(() => {})
      .finally(() => {
        localStorage.removeItem("token");
        navigate("/nurse/login", { replace: true });
      });
  }

  const links = [
    { label: "Dashboard", to: "/nurse/dashboard", end: true, Icon: LayoutDashboard },
    { label: "ID card", to: "/nurse/id-card", Icon: CreditCard },
    { label: "Licence", to: "/nurse/licence", Icon: FileCheck2 },
    { label: "Profile", to: "/nurse/profile", Icon: UserRound },
    { label: "Notifications", to: "/nurse/notifications", Icon: Bell, badge: unread },
  ];

  return (
    <PortalShell
      brandTo="/nurse/dashboard"
      roleLabel="Nurse Portal"
      navItems={links}
      settingsTo="/nurse/settings"
      notificationsTo="/nurse/notifications"
      notificationCount={unread}
      onSignOut={handleSignOut}
    />
  );
}
