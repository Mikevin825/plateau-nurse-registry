import { Link } from "react-router-dom";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  ClipboardCheck,
  FileCheck2,
  LockKeyhole,
  QrCode,
  SearchCheck,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import {
  AppHeader,
  Button,
  Card,
  InitialTile,
  StatusBadge,
} from "../components/ui";

export default function WelcomePage() {
  return (
    <div className="pnr-ambient-page">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>

      <AppHeader
        brandTo="/"
        links={[
          { label: "Portals", href: "#portals" },
          { label: "How it works", href: "#how-it-works" },
          { label: "Nurse sign in", to: "/nurse/login" },
        ]}
        statusLabel="TEST DATA ONLY"
        cta={{ label: "Verify a nurse", to: "/verify" }}
      />

      <main id="main-content" className="pnr-main">
        {/* Hero */}
        <section
          className="pnr-shell-wide"
          style={{
            paddingTop: "var(--space-6)",
            paddingBottom: "var(--space-12)",
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(min(100%, 330px), 1fr))",
            alignItems: "center",
            gap: "clamp(24px, 5vw, 64px)",
          }}
        >
          <div className="pnr-stack-md" style={{ alignItems: "flex-start" }}>
            <h1 className="pnr-display" style={{ maxWidth: "15ch" }}>
              Trusted nursing{" "}
              <span className="pnr-serif-accent">credentials</span> for Plateau
              State.
            </h1>

            <p className="pnr-lead" style={{ maxWidth: "46ch" }}>
              Register your nursing profile, track licence renewals, and let
              hospitals or the public verify status in seconds.
            </p>

            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                gap: "var(--space-3)",
                width: "100%",
                paddingTop: "var(--space-2)",
              }}
            >
              <Button to="/verify" positiveDot>
                <SearchCheck size={17} strokeWidth={1.75} aria-hidden="true" />
                Verify a nurse
              </Button>
              <Button to="/nurse/register" variant="secondary">
                Create nurse account
              </Button>
            </div>
          </div>

          {/* Sample Credential Preview */}
          <div style={{ width: "100%", maxWidth: 440, justifySelf: "center" }}>
            <article
              aria-label="Sample digital ID card preview"
              style={{
                background: "var(--surface)",
                border: "1px solid var(--line-strong)",
                borderRadius: 18,
                boxShadow: "var(--shadow-card)",
                overflow: "hidden",
              }}
            >
              <div
                style={{ height: 5, background: "var(--green)" }}
                aria-hidden="true"
              />
              <div
                style={{
                  padding: "18px 20px",
                  display: "grid",
                  gap: "var(--space-4)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "var(--space-3)",
                    paddingBottom: "var(--space-3)",
                    borderBottom: "1px solid var(--line)",
                  }}
                >
                  <span className="pnr-mono-label">NANNM PLATEAU CHAPTER</span>
                  <StatusBadge status="verified" />
                </div>

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "var(--space-4)",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "var(--space-3)",
                      minWidth: 0,
                    }}
                  >
                    <InitialTile name="Test Nurse One" size={56} />
                    <div style={{ minWidth: 0 }}>
                      <div
                        style={{
                          fontSize: "1.0625rem",
                          fontWeight: 600,
                          letterSpacing: "-0.02em",
                        }}
                      >
                        Test Nurse One
                      </div>
                      <div
                        className="pnr-mono"
                        style={{
                          fontSize: "0.8125rem",
                          color: "var(--ink-62)",
                          marginTop: 2,
                        }}
                      >
                        PLT-NUR-000104
                      </div>
                      <div
                        style={{
                          fontSize: "0.8125rem",
                          color: "var(--ink-62)",
                          marginTop: 2,
                        }}
                      >
                        Registered Nurse · Sample Record
                      </div>
                    </div>
                  </div>

                  <div
                    aria-hidden="true"
                    style={{
                      padding: 8,
                      borderRadius: 12,
                      background: "#FFFFFF",
                      border: "1px solid var(--line)",
                      flexShrink: 0,
                    }}
                  >
                    <QrCode size={46} strokeWidth={1.5} />
                  </div>
                </div>

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "var(--space-3)",
                    paddingTop: "var(--space-3)",
                    borderTop: "1px solid var(--line)",
                  }}
                >
                  <span className="pnr-mono-label">EXPIRES 12 MAR 2027</span>
                  <span className="pnr-mono-label is-positive">
                    TEST DATA ONLY
                  </span>
                </div>
              </div>
            </article>
          </div>
        </section>

        {/* Registry Standards */}
        <section
          aria-label="Registry standards"
          style={{
            borderTop: "1px solid var(--line)",
            borderBottom: "1px solid var(--line)",
            background: "rgba(255, 255, 255, 0.72)",
          }}
        >
          <div
            className="pnr-shell-wide"
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: "var(--space-4)",
              paddingBlock: "var(--space-5)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                fontSize: "0.9375rem",
                fontWeight: 500,
              }}
            >
              <ShieldCheck
                size={19}
                strokeWidth={1.75}
                style={{ color: "var(--green-text)", flexShrink: 0 }}
                aria-hidden="true"
              />
              <span>Verified NANNM Plateau records</span>
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                fontSize: "0.9375rem",
                fontWeight: 500,
              }}
            >
              <LockKeyhole
                size={19}
                strokeWidth={1.75}
                style={{ color: "var(--green-text)", flexShrink: 0 }}
                aria-hidden="true"
              />
              <span>Private identifiers stay hidden</span>
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                fontSize: "0.9375rem",
                fontWeight: 500,
              }}
            >
              <SearchCheck
                size={19}
                strokeWidth={1.75}
                style={{ color: "var(--green-text)", flexShrink: 0 }}
                aria-hidden="true"
              />
              <span>Public checks in under 5 seconds</span>
            </div>
          </div>
        </section>

        {/* Portals */}
        <section
          id="portals"
          className="pnr-shell-list"
          style={{ paddingTop: "var(--space-12)" }}
        >
          <div
            className="pnr-stack-sm"
            style={{ maxWidth: 560, marginBottom: "var(--space-6)" }}
          >
            <h2 className="pnr-title">Choose the workspace for your role.</h2>
            <p className="pnr-lead">
              Each portal shows only the tools and records permitted for your
              responsibilities.
            </p>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(auto-fit, minmax(min(100%, 300px), 1fr))",
              gap: "var(--space-6)",
            }}
          >
            <Card
              style={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: "var(--space-6)",
              }}
            >
              <div className="pnr-stack-sm">
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "var(--space-3)",
                  }}
                >
                  <span className="pnr-mono-label is-positive">
                    FOR NURSES &amp; MIDWIVES
                  </span>
                  <div
                    aria-hidden="true"
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 12,
                      background: "var(--ok-bg)",
                      color: "var(--ok-fg)",
                      display: "grid",
                      placeItems: "center",
                    }}
                  >
                    <UserRound size={20} strokeWidth={1.75} />
                  </div>
                </div>
                <h3
                  style={{
                    margin: 0,
                    fontSize: "1.375rem",
                    fontWeight: 600,
                    letterSpacing: "-0.025em",
                  }}
                >
                  Nurse portal
                </h3>
                <p className="pnr-lead" style={{ fontSize: "0.9375rem" }}>
                  Submit your application, respond to reviewer notes, upload
                  licence renewals, and open your digital ID card.
                </p>
              </div>

              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  gap: "var(--space-3)",
                }}
              >
                <Button to="/nurse/login" size="compact">
                  Nurse sign in
                  <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
                </Button>
                <Button to="/nurse/register" variant="ghost" size="compact">
                  Create account
                </Button>
              </div>
            </Card>

            <Card
              style={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: "var(--space-6)",
              }}
            >
              <div className="pnr-stack-sm">
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "var(--space-3)",
                  }}
                >
                  <span className="pnr-mono-label">
                    FOR HOSPITALS &amp; EMPLOYERS
                  </span>
                  <div
                    aria-hidden="true"
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 12,
                      background: "var(--info-bg)",
                      color: "var(--info-fg)",
                      display: "grid",
                      placeItems: "center",
                    }}
                  >
                    <Building2 size={20} strokeWidth={1.75} />
                  </div>
                </div>
                <h3
                  style={{
                    margin: 0,
                    fontSize: "1.375rem",
                    fontWeight: 600,
                    letterSpacing: "-0.025em",
                  }}
                >
                  Hospital HR workspace
                </h3>
                <p className="pnr-lead" style={{ fontSize: "0.9375rem" }}>
                  View nurses linked to your institution, confirm or dispute
                  employment claims, monitor licence expiry, and export reports.
                </p>
              </div>

              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  gap: "var(--space-3)",
                }}
              >
                <Button to="/hospital/login" variant="secondary" size="compact">
                  Hospital sign in
                  <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
                </Button>
                <Button to="/hospital/register" variant="ghost" size="compact">
                  Request HR access
                </Button>
              </div>
            </Card>
          </div>
        </section>

        {/* How it works */}
        <section
          id="how-it-works"
          className="pnr-shell-list"
          style={{ paddingTop: "var(--space-12)" }}
        >
          <div style={{ maxWidth: 540, marginBottom: "var(--space-6)" }}>
            <h2 className="pnr-title">From application to public check.</h2>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
              gap: "var(--space-4)",
            }}
          >
            {[
              {
                step: "01",
                icon: ClipboardCheck,
                title: "Submit your details",
                body: "Complete short mobile-friendly steps with your NMCN licence document and identity selfie.",
              },
              {
                step: "02",
                icon: FileCheck2,
                title: "Registry staff review",
                body: "Supervisors inspect each field and document before issuing your NANNM Registry ID.",
              },
              {
                step: "03",
                icon: BadgeCheck,
                title: "Show ID card or verify",
                body: "Scan the QR code on the card back or enter the NANNM ID on the public verify page.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Card key={item.step} soft className="pnr-stack-sm">
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <span className="pnr-mono-label is-positive">
                      STEP {item.step}
                    </span>
                    <Icon
                      size={20}
                      strokeWidth={1.75}
                      style={{ color: "var(--ink-62)" }}
                      aria-hidden="true"
                    />
                  </div>
                  <h3
                    style={{
                      margin: 0,
                      fontSize: "1.125rem",
                      fontWeight: 600,
                      letterSpacing: "-0.02em",
                    }}
                  >
                    {item.title}
                  </h3>
                  <p className="pnr-lead" style={{ fontSize: "0.9375rem" }}>
                    {item.body}
                  </p>
                </Card>
              );
            })}
          </div>
        </section>

        {/* Footer */}
        <footer
          className="pnr-shell-list"
          style={{
            marginTop: "var(--space-16)",
            paddingTop: "var(--space-8)",
            borderTop: "1px solid var(--line)",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "var(--space-4)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span className="pnr-logo-tile" aria-hidden="true">
              P
            </span>
            <span style={{ fontSize: "0.875rem", color: "var(--ink-62)" }}>
              © {new Date().getFullYear()} Plateau Nurse Register · NANNM
              Plateau Chapter
            </span>
          </div>

          <nav
            aria-label="Footer links"
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "var(--space-5)",
              fontSize: "0.875rem",
              color: "var(--ink-62)",
            }}
          >
            <Link
              to="/verify"
              style={{
                minHeight: 44,
                display: "inline-flex",
                alignItems: "center",
              }}
            >
              Public verification
            </Link>
            <Link
              to="/nurse/login"
              style={{
                minHeight: 44,
                display: "inline-flex",
                alignItems: "center",
              }}
            >
              Nurse portal
            </Link>
            <Link
              to="/hospital/login"
              style={{
                minHeight: 44,
                display: "inline-flex",
                alignItems: "center",
              }}
            >
              Hospital HR
            </Link>
            <Link
              to="/admin/login"
              style={{
                minHeight: 44,
                display: "inline-flex",
                alignItems: "center",
              }}
            >
              Registry staff
            </Link>
          </nav>
        </footer>
      </main>
    </div>
  );
}
