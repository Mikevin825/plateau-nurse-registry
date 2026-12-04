import { Outlet, useNavigate } from "react-router-dom";
import { logout } from "../../apiService";
import { AppHeader } from "../ui";

const LINKS = [
  { label: "Overview", to: "/hr/dashboard", end: true },
  { label: "Nurses", to: "/hr/nurses" },
  { label: "Employment", to: "/hr/employment" },
  { label: "Licences", to: "/hr/licences" },
  { label: "Reports", to: "/hr/reports" },
  { label: "Settings", to: "/hr/settings" },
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
    <div className="pnr-plain-page">
      <a className="skip-link" href="#hr-main">
        Skip to content
      </a>

      <AppHeader
        brandTo="/hr/dashboard"
        links={LINKS}
        statusLabel="HOSPITAL HR"
        secondaryLinks={[{ label: "Password", to: "/account/security" }]}
        cta={{ label: "Sign out", onClick: handleSignOut }}
      />

      <main id="hr-main" className="pnr-main pnr-shell-list" tabIndex={-1}>
        <Outlet />
      </main>
    </div>
  );
}
