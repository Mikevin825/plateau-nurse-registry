import { useEffect, useId, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import {
  ArrowRight,
  Bell,
  CircleUserRound,
  LogOut,
  Menu,
  RefreshCw,
  Settings,
  X,
} from "lucide-react";
import RollText from "./RollText";

/**
 * Single unified header used on every page, for every role, on every device.
 * Identical height (64px + safe-area), padding, logo position, and far-right menu trigger.
 */
export default function AppHeader({
  brandTo = "/",
  links = [],
  statusLabel = "TEST DATA ONLY",
  cta,
  secondaryLinks = [],
  notifications,
  account,
}) {
  const location = useLocation();
  const routeKey = `${location.pathname}${location.search}`;
  const [drawerState, setDrawerState] = useState({ open: false, routeKey });
  const [popoverState, setPopoverState] = useState({ kind: null, routeKey });
  const desktopActionsRef = useRef(null);
  const drawerId = useId();
  const notifMenuId = useId();
  const profileMenuId = useId();

  const open = drawerState.open && drawerState.routeKey === routeKey;
  const openPopover = popoverState.routeKey === routeKey ? popoverState.kind : null;

  useEffect(() => {
    if (!open) return undefined;
    function onKeyDown(event) {
      if (event.key === "Escape") {
        setDrawerState({ open: false, routeKey });
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, routeKey]);

  useEffect(() => {
    if (!openPopover) return undefined;
    function onPointerDown(event) {
      if (!desktopActionsRef.current?.contains(event.target)) {
        setPopoverState({ kind: null, routeKey });
      }
    }
    function onKeyDown(event) {
      if (event.key === "Escape") {
        setPopoverState({ kind: null, routeKey });
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [openPopover, routeKey]);

  const closeMenu = () => setDrawerState({ open: false, routeKey });
  const closePopover = () => setPopoverState({ kind: null, routeKey });
  const togglePopover = (kind) =>
    setPopoverState((prev) => ({
      kind: prev.routeKey === routeKey && prev.kind === kind ? null : kind,
      routeKey,
    }));

  const denseNav = links.length > 5;
  const unreadCount = Number(notifications?.unreadCount) || 0;

  return (
    <>
      <header className="pnr-header pnr-no-print">
        <div
          className={`pnr-header-inner${denseNav ? " is-dense-nav" : ""}`}
        >
          <Link
            to={brandTo}
            className="pnr-brand"
            aria-label="Plateau Nurse Register home"
          >
            <span className="pnr-logo-tile" aria-hidden="true">
              P
            </span>
            <span className="pnr-wordmark">
              PNR<span className="pnr-wordmark-dot">.</span>
            </span>
          </Link>

          <nav className="pnr-header-nav" aria-label="Primary navigation">
            {links.map((item) =>
              item.href ? (
                <a
                  key={item.label}
                  href={item.href}
                  className="pnr-header-link"
                >
                  <span>{item.label}</span>
                </a>
              ) : (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className="pnr-header-link"
                >
                  <span>{item.label}</span>
                  {item.badge > 0 && (
                    <span
                      className="pnr-mono"
                      style={{
                        fontSize: "0.6875rem",
                        padding: "1px 6px",
                        borderRadius: 999,
                        background: "var(--ok-bg)",
                        color: "var(--ok-fg)",
                      }}
                    >
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              ),
            )}
          </nav>

          <div className="pnr-header-right">
            {statusLabel && (
              <div className="pnr-header-meta">
                <span className="pnr-live-dot" aria-hidden="true" />
                <span className="pnr-mono-label is-positive">
                  {statusLabel}
                </span>
              </div>
            )}

            <div className="pnr-header-desktop-actions" ref={desktopActionsRef}>
              {secondaryLinks.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="pnr-btn pnr-btn-ghost pnr-btn-compact"
                >
                  {item.label}
                </Link>
              ))}

              {notifications && (
                <button
                  type="button"
                  className={`pnr-header-icon-btn${openPopover === "notifications" ? " is-active" : ""}`}
                  onClick={() => togglePopover("notifications")}
                  aria-label={
                    unreadCount > 0
                      ? `Notifications, ${unreadCount} ${notifications.countLabel || "unread"}`
                      : "Notifications"
                  }
                  aria-expanded={openPopover === "notifications"}
                  aria-controls={notifMenuId}
                  title="Notifications"
                >
                  <Bell size={18} strokeWidth={1.8} aria-hidden="true" />
                  {unreadCount > 0 && (
                    <span
                      className="pnr-topbar-notification-count"
                      aria-hidden="true"
                    >
                      {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                  )}
                </button>
              )}

              {account && (
                <button
                  type="button"
                  className={`pnr-header-icon-btn${openPopover === "profile" ? " is-active" : ""}`}
                  onClick={() => togglePopover("profile")}
                  aria-label={`${account.name || "Account"} menu`}
                  aria-expanded={openPopover === "profile"}
                  aria-controls={profileMenuId}
                  title="Account & settings"
                >
                  <CircleUserRound size={19} strokeWidth={1.8} aria-hidden="true" />
                </button>
              )}

              {openPopover === "notifications" && notifications && (
                <section
                  className="pnr-topbar-menu pnr-notifications-menu"
                  id={notifMenuId}
                  aria-label="Notifications"
                >
                  <header className="pnr-topbar-menu-heading">
                    <div>
                      <strong>Notifications</strong>
                      <span>
                        {unreadCount > 0
                          ? `${unreadCount} ${notifications.countLabel || "unread"}`
                          : "You're all caught up"}
                      </span>
                    </div>
                    {notifications.onMarkAllRead &&
                      notifications.items?.length > 0 && (
                        <button
                          type="button"
                          className="pnr-topbar-menu-action"
                          onClick={notifications.onMarkAllRead}
                          disabled={unreadCount === 0}
                        >
                          Mark all read
                        </button>
                      )}
                  </header>

                  {notifications.error && (
                    <div className="pnr-topbar-menu-error" role="alert">
                      <span>{notifications.error}</span>
                      {notifications.onRetry && (
                        <button type="button" onClick={notifications.onRetry}>
                          <RefreshCw size={14} aria-hidden="true" />
                          Retry
                        </button>
                      )}
                    </div>
                  )}

                  {notifications.loading ? (
                    <p className="pnr-topbar-menu-empty" role="status">
                      Loading updates…
                    </p>
                  ) : notifications.items?.length > 0 ? (
                    <div className="pnr-topbar-menu-list">
                      {notifications.items.map((item) => (
                        <NavLink
                          key={item.id}
                          to={item.to}
                          className={`pnr-topbar-menu-item${item.unread ? " is-unread" : ""}`}
                          aria-label={`${item.unread ? "Unread: " : ""}${item.title}. ${item.description}`}
                          onClick={() => {
                            item.onSelect?.();
                            closePopover();
                          }}
                        >
                          {item.unread && (
                            <span
                              className="pnr-topbar-menu-unread"
                              aria-hidden="true"
                            />
                          )}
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
                    !notifications.error && (
                      <p className="pnr-topbar-menu-empty">
                        No new updates to review.
                      </p>
                    )
                  )}

                  {notifications.viewAllTo && (
                    <NavLink
                      className="pnr-topbar-menu-footer"
                      to={
                        notifications.items?.[0]?.to || notifications.viewAllTo
                      }
                      onClick={closePopover}
                    >
                      {notifications.countLabel === "unread"
                        ? "View all notifications"
                        : "Open review queues"}
                    </NavLink>
                  )}
                </section>
              )}

              {openPopover === "profile" && account && (
                <section
                  className="pnr-topbar-menu pnr-profile-menu"
                  id={profileMenuId}
                  aria-label="Account menu"
                >
                  <div className="pnr-profile-menu-user">
                    <span className="pnr-user-mark" aria-hidden="true">
                      {(account.name || "R").slice(0, 1).toUpperCase()}
                    </span>
                    <span>
                      <strong>{account.name || "Registry user"}</strong>
                      <small>{account.email || account.roleLabel}</small>
                    </span>
                  </div>
                  {account.settingsTo && (
                    <NavLink
                      className="pnr-profile-menu-link"
                      to={account.settingsTo}
                      onClick={closePopover}
                    >
                      <Settings size={16} strokeWidth={1.8} aria-hidden="true" />
                      Settings
                    </NavLink>
                  )}
                  {account.onSignOut && (
                    <button
                      type="button"
                      className="pnr-profile-menu-link"
                      onClick={() => {
                        closePopover();
                        account.onSignOut();
                      }}
                    >
                      <LogOut size={16} strokeWidth={1.8} aria-hidden="true" />
                      Sign out
                    </button>
                  )}
                </section>
              )}

              {cta &&
                (cta.onClick ? (
                  <button
                    type="button"
                    onClick={cta.onClick}
                    className="pnr-nav-cta pnr-roll-trigger"
                  >
                    <RollText>{cta.label}</RollText>
                    <span className="pnr-nav-cta-chip" aria-hidden="true">
                      <ArrowRight size={15} strokeWidth={2} />
                    </span>
                  </button>
                ) : (
                  <Link to={cta.to} className="pnr-nav-cta pnr-roll-trigger">
                    <RollText>{cta.label}</RollText>
                    <span className="pnr-nav-cta-chip" aria-hidden="true">
                      <ArrowRight size={15} strokeWidth={2} />
                    </span>
                  </Link>
                ))}
            </div>

            <button
              type="button"
              className="pnr-menu-btn"
              aria-label={
                open ? "Close navigation menu" : "Open navigation menu"
              }
              aria-expanded={open}
              aria-controls={drawerId}
              onClick={() => setDrawerState({ open: !open, routeKey })}
            >
              {open ? (
                <X size={20} strokeWidth={1.75} aria-hidden="true" />
              ) : (
                <Menu size={20} strokeWidth={1.75} aria-hidden="true" />
              )}
              {!open && unreadCount > 0 && (
                <span
                  className="pnr-topbar-notification-count"
                  aria-hidden="true"
                >
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {open && (
        <div
          className="pnr-nav-sheet-backdrop pnr-no-print"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeMenu();
          }}
        >
          <nav
            id={drawerId}
            className="pnr-nav-sheet"
            aria-label="Mobile navigation menu"
          >
            {statusLabel && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  paddingInline: "var(--space-4)",
                }}
              >
                <span className="pnr-live-dot" aria-hidden="true" />
                <span className="pnr-mono-label is-positive">
                  {statusLabel}
                </span>
              </div>
            )}

            {account && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  padding: "12px var(--space-4)",
                  borderRadius: "var(--radius-input)",
                  background: "var(--bg-soft)",
                }}
              >
                <span className="pnr-user-mark" aria-hidden="true">
                  {(account.name || "R").slice(0, 1).toUpperCase()}
                </span>
                <div style={{ minWidth: 0 }}>
                  <div
                    style={{
                      fontWeight: 600,
                      fontSize: "0.9375rem",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {account.name || "Registry user"}
                  </div>
                  <div
                    style={{
                      color: "var(--ink-62)",
                      fontSize: "0.8125rem",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {account.email || account.roleLabel}
                  </div>
                </div>
              </div>
            )}

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "var(--space-1)",
              }}
            >
              {links.map((item) =>
                item.href ? (
                  <a
                    key={item.label}
                    href={item.href}
                    className="pnr-sheet-link"
                    onClick={closeMenu}
                  >
                    <span>{item.label}</span>
                  </a>
                ) : (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className="pnr-sheet-link"
                    onClick={closeMenu}
                  >
                    <span>{item.label}</span>
                    {item.badge > 0 && (
                      <span
                        className="pnr-mono"
                        style={{
                          fontSize: "0.75rem",
                          padding: "2px 8px",
                          borderRadius: 999,
                          background: "var(--ok-bg)",
                          color: "var(--ok-fg)",
                        }}
                      >
                        {item.badge}
                      </span>
                    )}
                  </NavLink>
                ),
              )}

              {secondaryLinks.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className="pnr-sheet-link"
                  onClick={closeMenu}
                >
                  <span>{item.label}</span>
                </NavLink>
              ))}

              {account?.settingsTo && (
                <NavLink
                  to={account.settingsTo}
                  className="pnr-sheet-link"
                  onClick={closeMenu}
                >
                  <span>Settings</span>
                </NavLink>
              )}
            </div>

            {account?.onSignOut && (
              <div
                style={{
                  paddingTop: "var(--space-3)",
                  borderTop: "1px solid var(--line)",
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    closeMenu();
                    account.onSignOut();
                  }}
                  className="pnr-btn pnr-btn-secondary pnr-btn-full"
                >
                  <LogOut size={16} strokeWidth={1.75} aria-hidden="true" />
                  Sign out
                </button>
              </div>
            )}

            {cta && (
              <div
                style={{
                  paddingTop: "var(--space-3)",
                  borderTop: "1px solid var(--line)",
                }}
              >
                {cta.onClick ? (
                  <button
                    type="button"
                    onClick={() => {
                      closeMenu();
                      cta.onClick();
                    }}
                    className="pnr-btn pnr-btn-primary pnr-btn-full"
                  >
                    {cta.label}
                  </button>
                ) : (
                  <Link
                    to={cta.to}
                    onClick={closeMenu}
                    className="pnr-btn pnr-btn-primary pnr-btn-full"
                  >
                    {cta.label}
                  </Link>
                )}
              </div>
            )}
          </nav>
        </div>
      )}
    </>
  );
}
