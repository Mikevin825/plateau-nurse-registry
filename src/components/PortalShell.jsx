import { useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { Bell, LogOut, Menu, Settings, X } from "lucide-react";
import useAuthUser from "../hooks/useAuthUser";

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
  const currentPage = navItems.find(
    (item) => location.pathname === item.to || location.pathname.startsWith(`${item.to}/`),
  );

  return (
    <div className="pnr-dashboard">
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

      <aside className={`pnr-sidebar${sidebarOpen ? " is-open" : ""}`}>
        <Link to={brandTo} className="pnr-sidebar-brand" aria-label="Plateau Nurse Registry home">
          <span className="pnr-logo-tile" aria-hidden="true">P</span>
          <span>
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
            >
              {Icon && <Icon size={18} strokeWidth={1.8} aria-hidden="true" />}
              <span>{label}</span>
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
          <button type="button" className="pnr-sidebar-signout" onClick={onSignOut}>
            <LogOut size={17} strokeWidth={1.8} aria-hidden="true" />
            <span>Sign out</span>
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
