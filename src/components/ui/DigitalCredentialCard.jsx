import { useState } from "react";
import { Maximize2, QrCode, RotateCw } from "lucide-react";
import { resolveMediaUrl } from "../../apiService";
import { formatDate, splitPersonName } from "../../lib/format";
import { getStatusMeta } from "../../lib/status";
import Button from "./Button";
import Dialog from "./Dialog";

function FieldBlock({ label, value, mono = false, valueClassName = "" }) {
  return (
    <div className="pnr-id-card-field">
      <div className="pnr-id-card-label">{label}</div>
      <div
        className={`pnr-id-card-value${mono ? " pnr-mono" : ""} ${valueClassName}`}
      >
        {value || "Not listed"}
      </div>
    </div>
  );
}

const SAMPLE_QR_CELLS = (() => {
  const cells = [];
  let seed = 7;
  const random = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };

  for (let y = 0; y < 25; y += 1) {
    for (let x = 0; x < 25; x += 1) {
      const centerDistance = Math.max(Math.abs(x - 12), Math.abs(y - 12));
      const isFilled =
        centerDistance <= 5
          ? centerDistance % 2 === 0
          : random() > 0.5;
      if (isFilled) cells.push({ x, y });
    }
  }

  return cells;
})();

function SampleQrPattern() {
  return (
    <svg
      viewBox="0 0 25 25"
      shapeRendering="crispEdges"
      role="img"
      aria-label="Decorative sample pattern, not a scannable code"
    >
      <rect width="25" height="25" fill="#fff" />
      {SAMPLE_QR_CELLS.map(({ x, y }) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="#080808" />
      ))}
    </svg>
  );
}

export default function DigitalCredentialCard({
  nurse,
  qrUrl,
  cardRef,
  showVerifyButton = true,
  showControls = true,
  initialSide = "front",
  exportMode = false,
  samplePreview = false,
}) {
  const [side, setSide] = useState(initialSide);
  const [qrExpanded, setQrExpanded] = useState(false);

  if (!nurse) return null;

  const { surname, otherNames } = splitPersonName(nurse.full_name);
  const photoUrl = nurse.photo_url || nurse.photo;
  const statusValue = nurse.licence_status || nurse.status || nurse.record_status;
  const statusLabel = statusValue
    ? getStatusMeta(statusValue).label.toUpperCase()
    : "NOT LISTED";
  const issuedAt = nurse.issued_at || nurse.approved_at || nurse.created_at;

  return (
    <div
      style={{
        display: "grid",
        width: "100%",
        gap: "var(--space-4)",
        justifyItems: "center",
      }}
    >
      {!exportMode && showControls && (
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
          <article
            className="pnr-id-face pnr-id-face-front"
            aria-label={`${samplePreview ? "Sample " : ""}front of ${nurse.full_name} digital ID card`}
            aria-hidden={side === "back"}
          >
            <header className="pnr-id-card-heading">
              <h1>NANNM Plateau Chapter</h1>
              <h2>Plateau Nurse Register</h2>
            </header>

            {samplePreview && (
              <div className="pnr-id-watermark" aria-hidden="true">
                SAMPLE / NOT VALID ID
              </div>
            )}

            <div
              className="pnr-id-card-photo"
              role="img"
              aria-label={
                photoUrl
                  ? `${nurse.full_name} portrait`
                  : `Portrait placeholder for ${nurse.full_name}`
              }
            >
              {photoUrl ? (
                <img
                  src={resolveMediaUrl(photoUrl)}
                  alt=""
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              ) : (
                <span className="pnr-id-card-photo-silhouette" aria-hidden="true" />
              )}
            </div>

            <section className="pnr-id-card-fields" aria-label="Nurse details">
              <FieldBlock
                label="Surname"
                value={surname === "—" ? "" : surname.toUpperCase()}
              />
              <FieldBlock label="Given names" value={otherNames} />
              <div className="pnr-id-card-row">
                <FieldBlock
                  label="Cadre"
                  value={nurse.cadre || "Registered Nurse"}
                  valueClassName="pnr-id-card-cadre"
                />
                <FieldBlock
                  label="Licence expiry"
                  value={formatDate(nurse.licence_expiry)}
                  valueClassName="pnr-id-card-expiry"
                />
              </div>
            </section>

            <div className="pnr-id-card-qr">
              {qrUrl ? (
                <img
                  src={resolveMediaUrl(qrUrl)}
                  alt={`QR code for NANNM ID ${nurse.nanm_id}`}
                />
              ) : samplePreview ? (
                <SampleQrPattern />
              ) : (
                <QrCode size={48} strokeWidth={1.4} aria-hidden="true" />
              )}
            </div>

            <section className="pnr-id-card-status" aria-label="Card status">
              <div
                className={`pnr-id-card-status-value${samplePreview ? " is-sample" : ""}`}
                style={exportMode ? { visibility: "hidden" } : undefined}
              >
                {samplePreview ? "DEMO" : statusLabel}
              </div>
              {issuedAt && (
                <>
                  <div className="pnr-id-card-issue-label">Issue date</div>
                  <div className="pnr-id-card-issue-value">
                    {formatDate(issuedAt, "Issued")}
                  </div>
                </>
              )}
            </section>

            <div className="pnr-id-card-number">
              <div className="pnr-id-card-number-label">
                NANNM Registry Identification Number
              </div>
              <div className="pnr-id-card-number-value">{nurse.nanm_id}</div>
            </div>

          </article>

          {/* BACK FACE */}
          <article
            className="pnr-id-face pnr-id-face-back"
            aria-label={`Back of ${nurse.full_name} digital ID card`}
            aria-hidden={side === "front"}
          >
            <header className="pnr-id-back-heading">
              <span>LIVE VERIFICATION</span>
              <span>{nurse.nanm_id}</span>
            </header>

            <div className="pnr-id-back-content">
              <div className="pnr-id-back-qr">
                {qrUrl ? (
                  <img
                    src={resolveMediaUrl(qrUrl)}
                    alt={`QR code for NANNM ID ${nurse.nanm_id}`}
                  />
                ) : (
                  <QrCode size={68} strokeWidth={1.4} aria-hidden="true" />
                )}
              </div>

              <div className="pnr-id-back-copy">
                <p className="pnr-id-back-title">Scan to confirm live status</p>
                <p>
                  Status is confirmed live only by scanning this QR code or
                  entering <span>{nurse.nanm_id}</span> on the public verify
                  page. Printed or saved copies may not reflect current status.
                </p>
              </div>
            </div>

            <footer className="pnr-id-back-footer">
              <span>NANNM PLATEAU CHAPTER</span>
              <span>VERIFY ONLINE</span>
            </footer>
          </article>
        </div>
      </div>

      {!exportMode && showControls && (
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
      {!exportMode && showControls && <Dialog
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
