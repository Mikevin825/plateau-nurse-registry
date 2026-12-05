import { useState } from "react";
import { Maximize2, QrCode, RotateCw } from "lucide-react";
import { resolveMediaUrl } from "../../apiService";
import { formatDate, splitPersonName } from "../../lib/format";
import Button from "./Button";
import Dialog from "./Dialog";
import InitialTile from "./InitialTile";
import StatusBadge from "./StatusBadge";

function FieldBlock({ label, value, mono = false }) {
  return (
    <div style={{ minWidth: 0 }}>
      <div
        className="pnr-mono"
        style={{
          fontSize: "0.5625rem",
          fontWeight: 500,
          letterSpacing: "0.08em",
          textTransform: "uppercase",
          color: "var(--ink-62)",
          lineHeight: 1.2,
        }}
      >
        {label}
      </div>
      <div
        className={mono ? "pnr-mono" : "pnr-tabular"}
        style={{
          fontSize: "0.8125rem",
          fontWeight: 600,
          color: "var(--ink)",
          lineHeight: 1.25,
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
        }}
      >
        {value || "Not listed"}
      </div>
    </div>
  );
}

export default function DigitalCredentialCard({
  nurse,
  qrUrl,
  cardRef,
  showVerifyButton = true,
  initialSide = "front",
  exportMode = false,
}) {
  const [side, setSide] = useState(initialSide);
  const [qrExpanded, setQrExpanded] = useState(false);

  if (!nurse) return null;

  const { surname, otherNames } = splitPersonName(nurse.full_name);
  const photoUrl = nurse.photo_url || nurse.photo;
  const statusValue = nurse.licence_status || nurse.status || nurse.record_status;

  return (
    <div style={{ display: "grid", gap: "var(--space-4)", justifyItems: "center" }}>
      {!exportMode && (
        <div
          className="pnr-no-print"
          role="group"
          aria-label="ID card side"
          style={{
            display: "inline-flex",
            padding: 4,
            borderRadius: "var(--radius-pill)",
            background: "var(--bg-soft)",
            border: "1px solid var(--line)",
            gap: 4,
          }}
        >
        <button
          type="button"
          aria-pressed={side === "front"}
          onClick={() => setSide("front")}
          style={{
            minHeight: 40,
            padding: "0 18px",
            borderRadius: "var(--radius-pill)",
            border: "none",
            background: side === "front" ? "var(--ink)" : "transparent",
            color: side === "front" ? "#fff" : "var(--ink-62)",
            fontSize: "0.875rem",
            fontWeight: 500,
          }}
        >
          Front
        </button>
        <button
          type="button"
          aria-pressed={side === "back"}
          onClick={() => setSide("back")}
          style={{
            minHeight: 40,
            padding: "0 18px",
            borderRadius: "var(--radius-pill)",
            border: "none",
            background: side === "back" ? "var(--ink)" : "transparent",
            color: side === "back" ? "#fff" : "var(--ink-62)",
            fontSize: "0.875rem",
            fontWeight: 500,
          }}
        >
          Back (QR)
        </button>
        </div>
      )}

      {/* ID-1 card stage (1.586:1 ratio) */}
      <div className={`pnr-id-stage${exportMode ? " pnr-id-export" : ""}`} ref={cardRef}>
        <div className={`pnr-id-card-flipper${!exportMode && side === "back" ? " is-back" : ""}${exportMode ? " is-export" : ""}`}>
          {/* FRONT FACE */}
          <article
            className="pnr-id-face pnr-id-face-front"
            aria-label={`Front of ${nurse.full_name} digital ID card`}
            aria-hidden={side === "back"}
          >
            <div>
              <div style={{ height: 5, background: "var(--green)" }} aria-hidden="true" />
              <div
                className="pnr-id-front-header"
                style={{
                  borderBottom: "1px solid var(--line)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 8,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
                  <span className="pnr-logo-tile" style={{ width: 22, height: 22, fontSize: 13 }} aria-hidden="true">
                    P
                  </span>
                  <div style={{ minWidth: 0 }}>
                    <div
                      className="pnr-mono"
                      style={{ fontSize: "0.625rem", fontWeight: 600, letterSpacing: "0.06em", color: "var(--ink)" }}
                    >
                      NANNM PLATEAU CHAPTER
                    </div>
                    <div style={{ fontSize: "0.6875rem", color: "var(--ink-62)", lineHeight: 1.1 }}>
                      Plateau Nurse Register
                    </div>
                  </div>
                </div>
                {statusValue && <StatusBadge status={statusValue} />}
              </div>
            </div>

            <div
              className="pnr-id-front-body"
              style={{
                display: "grid",
                alignItems: "center",
                flex: 1,
              }}
            >
              <div
                className="pnr-id-front-photo"
                style={{
                  overflow: "hidden",
                  border: "1px solid var(--line)",
                  background: "var(--bg-soft)",
                  display: "grid",
                  placeItems: "center",
                }}
              >
                {photoUrl ? (
                  <img
                    src={resolveMediaUrl(photoUrl)}
                    alt={`${nurse.full_name} portrait`}
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                ) : (
                  <InitialTile name={nurse.full_name} size={82} />
                )}
              </div>

              <div
                className="pnr-id-front-fields"
                style={{
                  display: "grid",
                  minWidth: 0,
                }}
              >
                <FieldBlock label="Surname" value={surname === "—" ? "" : surname.toUpperCase()} />
                <FieldBlock label="Other names" value={otherNames} />
                <FieldBlock label="Cadre" value={nurse.cadre || "Registered Nurse"} />
                <FieldBlock label="Expiry date" value={formatDate(nurse.licence_expiry)} />
                <FieldBlock label="Issue date" value={formatDate(nurse.issued_at || nurse.approved_at || nurse.created_at, "Issued")} />
              </div>

              <div className="pnr-id-front-qr">
                {qrUrl ? (
                  <img
                    src={resolveMediaUrl(qrUrl)}
                    alt={`QR code for NANNM ID ${nurse.nanm_id}`}
                  />
                ) : (
                  <QrCode size={48} strokeWidth={1.4} aria-hidden="true" />
                )}
              </div>
            </div>

            <div
              className="pnr-id-front-footer"
              style={{
                borderTop: "1px solid var(--line)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 8,
              }}
            >
              <div>
                <span className="pnr-mono pnr-id-front-id-label">
                  PLT-LIC
                </span>
                <strong className="pnr-mono pnr-id-front-id-value">
                  {nurse.nanm_id}
                </strong>
              </div>
              <span className="pnr-mono pnr-id-front-scan-label">
                SCAN TO VERIFY
              </span>
            </div>
          </article>

          {/* BACK FACE */}
          <article
            className="pnr-id-face pnr-id-face-back"
            aria-label={`Back of ${nurse.full_name} digital ID card`}
            aria-hidden={side === "front"}
          >
            <div>
              <div style={{ height: 5, background: "var(--green)" }} aria-hidden="true" />
              <div
                style={{
                  padding: "10px 14px 8px",
                  borderBottom: "1px solid var(--line)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <span className="pnr-mono" style={{ fontSize: "0.625rem", fontWeight: 600, letterSpacing: "0.08em" }}>
                  LIVE VERIFICATION
                </span>
                <span className="pnr-mono" style={{ fontSize: "0.625rem", color: "var(--ink-62)" }}>
                  {nurse.nanm_id}
                </span>
              </div>
            </div>

            <div
              style={{
                padding: "12px 14px",
                display: "grid",
                gridTemplateColumns: "110px minmax(0, 1fr)",
                gap: 14,
                alignItems: "center",
                flex: 1,
              }}
            >
              <div
                style={{
                  width: 110,
                  height: 110,
                  padding: 8,
                  borderRadius: 12,
                  background: "#FFFFFF",
                  border: "1px solid var(--line)",
                  display: "grid",
                  placeItems: "center",
                }}
              >
                {qrUrl ? (
                  <img
                    src={resolveMediaUrl(qrUrl)}
                    alt={`QR code for NANNM ID ${nurse.nanm_id}`}
                    style={{ width: "100%", height: "100%", objectFit: "contain" }}
                  />
                ) : (
                  <QrCode size={68} strokeWidth={1.4} aria-hidden="true" />
                )}
              </div>

              <div style={{ display: "grid", gap: 6, minWidth: 0 }}>
                <p style={{ margin: 0, fontSize: "0.75rem", fontWeight: 600, color: "var(--ink)", lineHeight: 1.35 }}>
                  Scan to confirm live status
                </p>
                <p style={{ margin: 0, fontSize: "0.6875rem", color: "var(--ink-62)", lineHeight: 1.4 }}>
                  Status is confirmed live only by scanning this QR code or entering{" "}
                  <span className="pnr-mono" style={{ color: "var(--ink)" }}>{nurse.nanm_id}</span> on the public verify page. Printed or saved copies may not reflect current status.
                </p>
              </div>
            </div>

            <div
              style={{
                padding: "8px 14px",
                background: "var(--bg-soft)",
                borderTop: "1px solid var(--line)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 8,
              }}
            >
              <span className="pnr-mono" style={{ fontSize: "0.5625rem", color: "var(--ink-62)" }}>
                NANNM PLATEAU CHAPTER
              </span>
              <span className="pnr-mono" style={{ fontSize: "0.5625rem", color: "var(--green-text)" }}>
                VERIFY ONLINE
              </span>
            </div>
          </article>
        </div>
      </div>

      {!exportMode && (
        <div className="pnr-no-print" style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "var(--space-2)" }}>
        <Button
          variant="secondary"
          size="compact"
          onClick={() => setSide((s) => (s === "front" ? "back" : "front"))}
        >
          <RotateCw size={15} strokeWidth={1.75} aria-hidden="true" />
          Flip to {side === "front" ? "back" : "front"}
        </Button>
        {showVerifyButton && (
          <Button size="compact" positiveDot onClick={() => setQrExpanded(true)}>
            <Maximize2 size={15} strokeWidth={1.75} aria-hidden="true" />
            Show to verify
          </Button>
        )}
        </div>
      )}

      {/* Full-screen Show to Verify sheet */}
      {!exportMode && <Dialog
        open={qrExpanded}
        onClose={() => setQrExpanded(false)}
        eyebrow="LIVE QR VERIFICATION"
        title={nurse.full_name}
        description={`Enter NANNM ID ${nurse.nanm_id} on /verify or scan below.`}
      >
        <div style={{ display: "grid", justifyItems: "center", gap: "var(--space-4)", paddingBlock: "var(--space-4)" }}>
          <div
            style={{
              padding: 16,
              borderRadius: "var(--radius-card)",
              background: "#FFFFFF",
              border: "1px solid var(--line)",
              width: "min(290px, 100%)",
            }}
          >
            {qrUrl ? (
              <img
                src={resolveMediaUrl(qrUrl)}
                alt={`QR code for NANNM ID ${nurse.nanm_id}`}
                style={{ width: "100%", height: "auto", aspectRatio: "1 / 1", objectFit: "contain" }}
              />
            ) : (
              <QrCode size={200} strokeWidth={1.25} style={{ marginInline: "auto" }} aria-hidden="true" />
            )}
          </div>
          <p className="pnr-mono" style={{ margin: 0, fontSize: "1.25rem", fontWeight: 600 }}>
            {nurse.nanm_id}
          </p>
          <p className="pnr-helper" style={{ textAlign: "center", maxWidth: "38ch" }}>
            Scanning opens the public verification page for live credential confirmation.
          </p>
        </div>
      </Dialog>}
    </div>
  );
}
