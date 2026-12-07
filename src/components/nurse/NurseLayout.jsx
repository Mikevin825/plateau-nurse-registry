import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Bell,
  CreditCard,
  FileCheck2,
  LayoutDashboard,
  UserRound,
} from "lucide-react";
import {
  getNurseActivity,
  logout,
  markNurseNotificationsRead,
} from "../../apiService";
import PortalShell from "../PortalShell";
import { formatDate } from "../../lib/format";

const READ_KEY = "pnr_nurse_read_ids_v1";
const READ_EVENT = "pnr:nurse-notifications-read";

function countUnread(activity) {
  try {
    const read = new Set(JSON.parse(localStorage.getItem(READ_KEY) || "[]"));
    const items = [
      ...(activity?.documents || []).map((document) => [
        `document-${document.id}-${document.decision}`,
        document.read_at,
      ]),
      ...(activity?.notifications || []).map((notification) => [
        `notification-${notification.id}-${notification.status}`,
        notification.read_at,
      ]),
    ];
    return items.filter(([id, readAt]) => !readAt && !read.has(id)).length;
  } catch {
    return 0;
  }
}

export default function NurseLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const isNotificationsPage = location.pathname === "/nurse/notifications";
  const token = localStorage.getItem("token");
  const [activity, setActivity] = useState(null);
  const [unread, setUnread] = useState(0);
  const [notificationError, setNotificationError] = useState("");
  const [notificationLoading, setNotificationLoading] = useState(
    Boolean(token),
  );

  useEffect(() => {
    let active = true;
    if (!token) return undefined;
    getNurseActivity(token)
      .then((activity) => {
        if (active) {
          setActivity(activity);
          setUnread(countUnread(activity));
          setNotificationError("");
        }
      })
      .catch((err) => {
        if (active)
          setNotificationError(err.message || "Could not load notifications.");
      })
      .finally(() => {
        if (active) setNotificationLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token, isNotificationsPage]);

  useEffect(() => {
    function syncUnreadCount() {
      setUnread(countUnread(activity));
    }
    window.addEventListener(READ_EVENT, syncUnreadCount);
    return () => window.removeEventListener(READ_EVENT, syncUnreadCount);
  }, [activity]);

  const readNotificationIds = getStoredReadIds();
  const allNotificationItems = [
    ...(activity?.documents || []).map((document) => {
      const isApproved =
        String(document.decision || "").toLowerCase() === "approved";
      const isRejected =
        String(document.decision || "").toLowerCase() === "rejected";
      const id = `document-${document.id}-${document.decision}`;
      return {
        id,
        unread: !document.read_at && !readNotificationIds.has(id),
        title: `${document.document_type === "renewal" ? "Renewal" : "Licence"} review`,
        description:
          document.reason ||
          `Review status: ${document.decision || "pending"}.`,
        date: formatDate(document.uploaded_at),
        status: document.decision,
        to: isApproved
          ? "/nurse/id-card"
          : isRejected && document.document_type !== "renewal"
            ? "/nurse/dashboard"
            : "/nurse/licence",
        onSelect: () =>
          markNotificationRead(id, "document", document.id),
      };
    }),
    ...(activity?.notifications || []).map((item) => {
      const id = `notification-${item.id}-${item.status}`;
      return {
        id,
        unread: !item.read_at && !readNotificationIds.has(id),
        title: "Licence expiry update",
        description: `Expiry date: ${formatDate(item.licence_expiry)}. Status: ${item.status}.`,
        date: item.sent_at ? formatDate(item.sent_at) : "Recorded",
        status: item.status,
        to: "/nurse/licence",
        onSelect: () => markNotificationRead(id, "notification", item.id),
      };
    }),
  ];
  const notificationItems = allNotificationItems.slice(0, 6);

  function getStoredReadIds() {
    try {
      const stored = JSON.parse(localStorage.getItem(READ_KEY) || "[]");
      return new Set(Array.isArray(stored) ? stored : []);
    } catch {
      return new Set();
    }
  }

  function saveReadIds(readIds) {
    try {
      localStorage.setItem(READ_KEY, JSON.stringify([...readIds]));
    } catch {
      setNotificationError("Could not save your notification read status.");
      return false;
    }
    window.dispatchEvent(new Event(READ_EVENT));
    return true;
  }

  function markNotificationRead(id, type, rawId) {
    const readIds = getStoredReadIds();
    readIds.add(id);
    if (!saveReadIds(readIds)) return;
    setUnread(countUnread(activity));
    const update =
      type === "document"
        ? { document_ids: [rawId] }
        : { notification_ids: [rawId] };
    markNurseNotificationsRead(update, token).catch((err) => {
      setNotificationError(
        err.message || "Could not sync notification read status.",
      );
    });
  }

  function markAllNotificationsRead() {
    const readIds = getStoredReadIds();
    allNotificationItems.forEach((item) => readIds.add(item.id));
    if (!saveReadIds(readIds)) return;
    setUnread(0);
    markNurseNotificationsRead({}, token).catch((err) => {
      setNotificationError(
        err.message || "Could not sync notification read status.",
      );
    });
  }

  function handleSignOut() {
    logout(token)
      .catch(() => {})
      .finally(() => {
        localStorage.removeItem("token");
        navigate("/nurse/login", { replace: true });
      });
  }

  const links = [
    {
      label: "Dashboard",
      to: "/nurse/dashboard",
      end: true,
      Icon: LayoutDashboard,
    },
    { label: "ID card", to: "/nurse/id-card", Icon: CreditCard },
    { label: "Licence", to: "/nurse/licence", Icon: FileCheck2 },
    { label: "Profile", to: "/nurse/profile", Icon: UserRound },
    {
      label: "Notifications",
      to: "/nurse/notifications",
      Icon: Bell,
      badge: unread,
    },
  ];

  return (
    <PortalShell
      brandTo="/nurse/dashboard"
      roleLabel="Nurse Portal"
      navItems={links}
      settingsTo="/nurse/profile#security"
      notificationsTo="/nurse/notifications"
      notificationCount={unread}
      notificationCountLabel="unread"
      notificationItems={notificationItems}
      notificationLoading={notificationLoading}
      notificationError={notificationError}
      onNotificationRetry={() => {
        setNotificationLoading(true);
        getNurseActivity(token)
          .then((nextActivity) => {
            setActivity(nextActivity);
            setUnread(countUnread(nextActivity));
            setNotificationError("");
          })
          .catch((err) => {
            setNotificationError(
              err.message || "Could not load notifications.",
            );
          })
          .finally(() => setNotificationLoading(false));
      }}
      onMarkNotificationsRead={markAllNotificationsRead}
      onSignOut={handleSignOut}
    />
  );
}
