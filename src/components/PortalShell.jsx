import { useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { Bell, LogOut, Menu, PanelLeftClose, PanelLeftOpen, Settings, X } from "lucide-react";
import useAuthUser from "../hooks/useAuthUser";

const SIDEBAR_STORAGE_KEY = "pnr_sidebar_collapsed_v1";

function getSidebarCollapsedPreference() {
  try {
    return localStorage.getItem(SIDEBAR_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

function displayName(user) {
  return [user?.first_name, user?.last_name].filter(Boolean).join(" ") || user?.email || "Registry user";
}

export default function PortalShell({
  brandTo,
  roleLabel,
  navItems,
  settingsTo,
  notificationsTo,
  notificationCount = 0,
  onSignOut,
}) {
  const location = useLocation();
  const user = useAuthUser();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(getSidebarCollapsedPreference);
  const currentPage = navItems.find(
    (item) => location.pathname === item.to || location.pathname.startsWith(`${item.to}/`),
  );

  function toggleSidebarCollapsed() {
    setSidebarCollapsed((collapsed) => {
      const next = !collapsed;
      try {
        localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
      } catch {
        // The sidebar remains usable when browser storage is unavailable.
      }
      return next;
    });
  }

  return (
    <div className={`pnr-dashboard${sidebarCollapsed ? " is-sidebar-collapsed" : ""}`}>
      <a className="skip-link" href="#portal-main">
        Skip to content
      </a>

      {sidebarOpen && (
        <button
          type="button"
          className="pnr-sidebar-backdrop"
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`pnr-sidebar${sidebarOpen ? " is-open" : ""}${sidebarCollapsed ? " is-collapsed" : ""}`}>
        <Link to={brandTo} className="pnr-sidebar-brand" aria-label="Plateau Nurse Registry home">
          <span className="pnr-logo-tile" aria-hidden="true">P</span>
          <span className="pnr-sidebar-brand-copy">
            <strong>PNR</strong>
            <small>{roleLabel}</small>
          </span>
        </Link>

        <nav className="pnr-sidebar-nav" aria-label="Portal navigation">
          <span className="pnr-sidebar-label">Workspace</span>
          {navItems.map(({ label, to, end = false, Icon, badge }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) => `pnr-sidebar-link${isActive ? " is-active" : ""}`}
              aria-label={sidebarCollapsed ? label : undefined}
              title={sidebarCollapsed ? label : undefined}
            >
              {Icon && <Icon size={18} strokeWidth={1.8} aria-hidden="true" />}
              <span className="pnr-sidebar-link-label">{label}</span>
              {badge > 0 && <span className="pnr-sidebar-badge">{badge}</span>}
            </NavLink>
          ))}
        </nav>

        <div className="pnr-sidebar-footer">
          <div className="pnr-sidebar-user">
            <span className="pnr-user-mark" aria-hidden="true">
              {displayName(user).slice(0, 1).toUpperCase()}
            </span>
            <span className="pnr-sidebar-user-copy">
              <strong>{displayName(user)}</strong>
              <small>{user?.email || roleLabel}</small>
            </span>
          </div>
          <button
            type="button"
            className="pnr-sidebar-signout"
            onClick={onSignOut}
            aria-label={sidebarCollapsed ? "Sign out" : undefined}
            title={sidebarCollapsed ? "Sign out" : undefined}
          >
            <LogOut size={17} strokeWidth={1.8} aria-hidden="true" />
            <span className="pnr-sidebar-signout-label">Sign out</span>
          </button>
        </div>
      </aside>

      <div className="pnr-dashboard-main">
        <header className="pnr-dashboard-topbar">
          <button
            type="button"
            className="pnr-mobile-menu"
            aria-label={sidebarOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={sidebarOpen}
            onClick={() => setSidebarOpen((open) => !open)}
          >
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <button
            type="button"
            className="pnr-sidebar-collapse"
            aria-label={sidebarCollapsed ? "Expand sidebar" : "Minimize sidebar"}
            aria-expanded={!sidebarCollapsed}
            title={sidebarCollapsed ? "Expand sidebar" : "Minimize sidebar"}
            onClick={toggleSidebarCollapsed}
          >
            {sidebarCollapsed ? <PanelLeftOpen size={19} /> : <PanelLeftClose size={19} />}
          </button>
          <div className="pnr-topbar-heading">
            <span>{roleLabel}</span>
            <strong>{currentPage?.label || "Workspace"}</strong>
          </div>
          <div className="pnr-topbar-actions">
            {notificationsTo && (
              <NavLink
                className={({ isActive }) => `pnr-topbar-icon-link${isActive ? " is-active" : ""}`}
                to={notificationsTo}
                aria-label={
                  notificationCount > 0
                    ? `Notifications, ${notificationCount} unread`
                    : "Notifications"
                }
                title="Notifications"
              >
                <Bell size={18} strokeWidth={1.8} aria-hidden="true" />
                {notificationCount > 0 && (
                  <span className="pnr-topbar-notification-count" aria-hidden="true">
                    {notificationCount > 99 ? "99+" : notificationCount}
                  </span>
                )}
              </NavLink>
            )}
            <Link className="pnr-settings-link" to={settingsTo}>
              <Settings size={17} strokeWidth={1.8} aria-hidden="true" />
              <span>Settings</span>
            </Link>
          </div>
        </header>

        <main id="portal-main" className="pnr-dashboard-content" tabIndex={-1}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
