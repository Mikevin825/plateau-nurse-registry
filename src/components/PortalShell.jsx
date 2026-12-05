import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import {
  Bell,
  CircleUserRound,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  RefreshCw,
  Settings,
  X,
} from "lucide-react";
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
  return (
    [user?.first_name, user?.last_name].filter(Boolean).join(" ") ||
    user?.email ||
    "Registry user"
  );
}

export default function PortalShell({
  brandTo,
  roleLabel,
  navItems,
  settingsTo,
  notificationsTo,
  notificationCount = 0,
  notificationCountLabel = "unread",
  notificationItems = [],
  notificationLoading = false,
  notificationError = "",
  onNotificationRetry,
  onMarkNotificationsRead,
  onSignOut,
}) {
  const location = useLocation();
  const user = useAuthUser();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(
    getSidebarCollapsedPreference,
  );
  const [openMenu, setOpenMenu] = useState(null);
  const topbarActionsRef = useRef(null);
  const currentPage = navItems.find(
    (item) =>
      location.pathname === item.to ||
      location.pathname.startsWith(`${item.to}/`),
  );

  useEffect(() => {
    if (!openMenu) return undefined;
    const closeOnOutsideClick = (event) => {
      if (!topbarActionsRef.current?.contains(event.target)) setOpenMenu(null);
    };
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setOpenMenu(null);
    };
    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [openMenu]);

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
    <div
      className={`pnr-dashboard${sidebarCollapsed ? " is-sidebar-collapsed" : ""}`}
    >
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

      <aside
        className={`pnr-sidebar${sidebarOpen ? " is-open" : ""}${sidebarCollapsed ? " is-collapsed" : ""}`}
      >
        <Link
          to={brandTo}
          className="pnr-sidebar-brand"
          aria-label="Plateau Nurse Registry home"
        >
          <span className="pnr-logo-tile" aria-hidden="true">
            P
          </span>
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
              className={({ isActive }) =>
                `pnr-sidebar-link${isActive ? " is-active" : ""}`
              }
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
            aria-label={
              sidebarCollapsed ? "Expand sidebar" : "Minimize sidebar"
            }
            aria-expanded={!sidebarCollapsed}
            title={sidebarCollapsed ? "Expand sidebar" : "Minimize sidebar"}
            onClick={toggleSidebarCollapsed}
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen size={19} />
            ) : (
              <PanelLeftClose size={19} />
            )}
          </button>
          <div className="pnr-topbar-heading">
            <span>{roleLabel}</span>
            <strong>{currentPage?.label || "Workspace"}</strong>
          </div>
          <div className="pnr-topbar-actions" ref={topbarActionsRef}>
            {notificationsTo && (
              <button
                type="button"
                className={`pnr-topbar-icon-link${openMenu === "notifications" ? " is-active" : ""}`}
                onClick={() =>
                  setOpenMenu((menu) =>
                    menu === "notifications" ? null : "notifications",
                  )
                }
                aria-label={
                  notificationCount > 0
                    ? `Notifications, ${notificationCount} ${notificationCountLabel}`
                    : "Notifications"
                }
                aria-expanded={openMenu === "notifications"}
                aria-controls="pnr-notifications-menu"
                title="Notifications"
              >
                <Bell size={18} strokeWidth={1.8} aria-hidden="true" />
                {notificationCount > 0 && (
                  <span
                    className="pnr-topbar-notification-count"
                    aria-hidden="true"
                  >
                    {notificationCount > 99 ? "99+" : notificationCount}
                  </span>
                )}
              </button>
            )}
            <Link
              className="pnr-settings-link"
              to={settingsTo}
              aria-label="Settings"
              title="Settings"
            >
              <Settings size={17} strokeWidth={1.8} aria-hidden="true" />
              <span>Settings</span>
            </Link>
            <button
              type="button"
              className={`pnr-topbar-icon-link${openMenu === "profile" ? " is-active" : ""}`}
              onClick={() =>
                setOpenMenu((menu) => (menu === "profile" ? null : "profile"))
              }
              aria-label={`${displayName(user)} account menu`}
              aria-expanded={openMenu === "profile"}
              aria-controls="pnr-profile-menu"
              title="Account"
            >
              <CircleUserRound size={19} strokeWidth={1.8} aria-hidden="true" />
            </button>

            {openMenu === "notifications" && (
              <section
                className="pnr-topbar-menu pnr-notifications-menu"
                id="pnr-notifications-menu"
                aria-label="Notifications"
              >
                <header className="pnr-topbar-menu-heading">
                  <div>
                    <strong>Notifications</strong>
                    <span>
                      {notificationCount > 0
                        ? `${notificationCount} ${notificationCountLabel}`
                        : "You're all caught up"}
                    </span>
                  </div>
                  {onMarkNotificationsRead && notificationItems.length > 0 && (
                    <button
                      type="button"
                      className="pnr-topbar-menu-action"
                      onClick={onMarkNotificationsRead}
                      disabled={notificationCount === 0}
                    >
                      Mark all read
                    </button>
                  )}
                </header>

                {notificationError && (
                  <div className="pnr-topbar-menu-error" role="alert">
                    <span>{notificationError}</span>
                    {onNotificationRetry && (
                      <button type="button" onClick={onNotificationRetry}>
                        <RefreshCw size={14} aria-hidden="true" />
                        Retry
                      </button>
                    )}
                  </div>
                )}

                {notificationLoading ? (
                  <p className="pnr-topbar-menu-empty" role="status">
                    Loading updates…
                  </p>
                ) : notificationItems.length > 0 ? (
                  <div className="pnr-topbar-menu-list">
                    {notificationItems.map((item) => (
                      <NavLink
                        key={item.id}
                        to={item.to}
                        className={`pnr-topbar-menu-item${item.unread ? " is-unread" : ""}`}
                        aria-label={`${item.unread ? "Unread: " : ""}${item.title}. ${item.description}`}
                        onClick={() => {
                          item.onSelect?.();
                          setOpenMenu(null);
                        }}
                      >
                        {item.unread && <span className="pnr-topbar-menu-unread" aria-hidden="true" />}
                        <span className="pnr-topbar-menu-item-copy">
                          <strong>{item.title}</strong>
                          <span>{item.description}</span>
                          {item.date && <small>{item.date}</small>}
                        </span>
                        {item.count > 0 && (
                          <span className="pnr-topbar-menu-item-count">
                            {item.count}
                          </span>
                        )}
                      </NavLink>
                    ))}
                  </div>
                ) : (
                  !notificationError && (
                    <p className="pnr-topbar-menu-empty">
                      No new updates to review.
                    </p>
                  )
                )}

                <NavLink
                  className="pnr-topbar-menu-footer"
                  to={notificationItems[0]?.to || notificationsTo}
                  onClick={() => setOpenMenu(null)}
                >
                  {notificationCountLabel === "unread"
                    ? "View all notifications"
                    : "Open review queues"}
                </NavLink>
              </section>
            )}

            {openMenu === "profile" && (
              <section
                className="pnr-topbar-menu pnr-profile-menu"
                id="pnr-profile-menu"
                aria-label="Account menu"
              >
                <div className="pnr-profile-menu-user">
                  <span className="pnr-user-mark" aria-hidden="true">
                    {displayName(user).slice(0, 1).toUpperCase()}
                  </span>
                  <span>
                    <strong>{displayName(user)}</strong>
                    <small>{user?.email || roleLabel}</small>
                  </span>
                </div>
                <NavLink
                  className="pnr-profile-menu-link"
                  to={settingsTo}
                  onClick={() => setOpenMenu(null)}
                >
                  <Settings size={16} strokeWidth={1.8} aria-hidden="true" />
                  Settings
                </NavLink>
                <button
                  type="button"
                  className="pnr-profile-menu-link"
                  onClick={() => {
                    setOpenMenu(null);
                    onSignOut();
                  }}
                >
                  <LogOut size={16} strokeWidth={1.8} aria-hidden="true" />
                  Sign out
                </button>
              </section>
            )}
          </div>
        </header>

        <main id="portal-main" className="pnr-dashboard-content" tabIndex={-1}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
