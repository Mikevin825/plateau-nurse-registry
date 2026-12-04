import { useEffect, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { getNurseActivity, logout } from "../../apiService";
import { AppHeader } from "../ui";

const READ_KEY = "pnr_nurse_read_ids_v1";

function countUnread(activity) {
  try {
    const read = new Set(JSON.parse(localStorage.getItem(READ_KEY) || "[]"));
    const allIds = [
      ...(activity?.documents || []).map((d) => `document-${d.id}-${d.decision}`),
      ...(activity?.notifications || []).map((n) => `notification-${n.id}-${n.status}`),
    ];
    return allIds.filter((id) => !read.has(id)).length;
  } catch {
    return 0;
  }
}

export default function NurseLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const isHome = location.pathname === "/nurse/dashboard";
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
  }, [token, location.pathname]);

  function handleSignOut() {
    logout(token)
      .catch(() => {})
      .finally(() => {
        localStorage.removeItem("token");
        navigate("/nurse/login", { replace: true });
      });
  }

  const links = [
    { label: "Home", to: "/nurse/dashboard", end: true },
    { label: "ID card", to: "/nurse/id-card" },
    { label: "Licence", to: "/nurse/licence" },
    { label: "Profile", to: "/nurse/profile" },
    { label: "Updates", to: "/nurse/notifications", badge: unread },
  ];

  return (
    <div className={isHome ? "pnr-ambient-page" : "pnr-plain-page"}>
      <a className="skip-link" href="#nurse-main">
        Skip to content
      </a>

      <AppHeader
        brandTo="/nurse/dashboard"
        links={links}
        statusLabel="NURSE PORTAL"
        secondaryLinks={[{ label: "Password", to: "/account/security" }]}
        cta={{ label: "Sign out", onClick: handleSignOut }}
      />

      <main id="nurse-main" className="pnr-main pnr-shell-list" tabIndex={-1}>
        <Outlet />
      </main>
    </div>
  );
}
