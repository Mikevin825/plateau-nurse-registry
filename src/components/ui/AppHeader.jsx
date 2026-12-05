import { useEffect, useId, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { ArrowRight, Menu, X } from "lucide-react";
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
}) {
  const location = useLocation();
  const routeKey = `${location.pathname}${location.search}`;
  const [drawerState, setDrawerState] = useState({ open: false, routeKey });
  const drawerId = useId();

  const open = drawerState.open && drawerState.routeKey === routeKey;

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

  const closeMenu = () => setDrawerState({ open: false, routeKey });

  return (
    <>
      <header className="pnr-header pnr-no-print">
        <div className="pnr-header-inner">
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

            <div className="pnr-header-desktop-actions">
              {secondaryLinks.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="pnr-btn pnr-btn-ghost pnr-btn-compact"
                >
                  {item.label}
                </Link>
              ))}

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
            </div>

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
