import { useEffect, useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { getCurrentUser, logout } from "../../apiService";
import { AppHeader } from "../ui";

const BASE_LINKS = [
  { label: "Overview", to: "/admin/dashboard", end: true },
  { label: "Nurses", to: "/admin/nurses" },
  { label: "Renewals", to: "/admin/renewals" },
  { label: "Hospital HR", to: "/admin/hr-users" },
];

export default function AdminLayout() {
  const navigate = useNavigate();
  const [role, setRole] = useState("");
  const token = localStorage.getItem("token");

  useEffect(() => {
    let active = true;
    getCurrentUser(token)
      .then((user) => {
        if (active) setRole(user.role);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [token]);

  const links =
    role === "super_admin"
      ? [
          ...BASE_LINKS,
          { label: "Hospitals", to: "/admin/hospitals" },
          { label: "Supervisors", to: "/admin/supervisors" },
          { label: "Audit log", to: "/admin/audit-log" },
        ]
      : BASE_LINKS;

  const statusLabel = role === "super_admin" ? "SUPER ADMIN" : "SUPERVISOR";

  function handleSignOut() {
    logout(token)
      .catch(() => {})
      .finally(() => {
        localStorage.removeItem("token");
        navigate("/admin/login", { replace: true });
      });
  }

  return (
    <div className="pnr-plain-page">
      <a className="skip-link" href="#admin-main">
        Skip to content
      </a>

      <AppHeader
        brandTo="/admin/dashboard"
        links={links}
        statusLabel={statusLabel}
        secondaryLinks={[{ label: "Password", to: "/account/security" }]}
        cta={{ label: "Sign out", onClick: handleSignOut }}
      />

      <main id="admin-main" className="pnr-main pnr-shell-list" tabIndex={-1}>
        <Outlet />
      </main>
    </div>
  );
}
