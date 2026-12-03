import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  BadgeCheck,
  Building2,
  CalendarDays,
  Loader2,
  Printer,
  QrCode,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { getPublicCard, resolveMediaUrl } from "../apiService";
import "./PublicCard.css";

function formatDate(value) {
  if (!value) return "Not recorded";
  if (!/^\d{4}-\d{2}-\d{2}/.test(value)) return value;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function initialsFor(name) {
  return String(name || "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function toneFor(card) {
  const colour = String(card.colour || card.color || "").toLowerCase();
  if (["green", "valid", "approved", "licensed", "active"].includes(colour)) {
    return "valid";
  }
  if (["yellow", "expiring", "expiring soon"].includes(colour)) {
    return "expiring";
  }
  if (
    ["red", "black", "expired", "revoked", "suspended", "flagged", "rejected"].includes(
      colour,
    )
  ) {
    return "invalid";
  }
  if (["grey", "gray", "pending"].includes(colour)) return "pending";

  const status = String(
    card.status || card.licence_status || card.record_status || "",
  ).toLowerCase();
  if (["approved", "licensed", "active", "valid"].includes(status)) {
    return "valid";
  }
  if (status.includes("expiring")) return "expiring";
  if (
    ["expired", "revoked", "suspended", "flagged", "rejected"].includes(status)
  ) {
    return "invalid";
  }
  if (status === "pending") return "pending";
  return "neutral";
}

export default function PublicCard() {
  const { token } = useParams();
  const [card, setCard] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getPublicCard(token)
      .then((payload) => {
        if (active) {
          setCard(payload?.card || payload);
          setError("");
        }
      })
      .catch((err) => {
        if (active) setError(err.message || "This card could not be loaded.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token]);

  if (loading) {
    return (
      <main className="public-card-page">
        <div className="public-card-state" role="status" aria-live="polite">
          <Loader2 className="public-card-spinner" size={30} />
          <h1>Loading professional card</h1>
          <p>Checking this secure registry link.</p>
        </div>
      </main>
    );
  }

  if (error || !card?.nanm_id) {
    return (
      <main className="public-card-page">
        <div className="public-card-state public-card-state-error" role="alert">
          <ShieldAlert size={34} />
          <h1>Card unavailable</h1>
          <p>
            {error ||
              "This card link is invalid or no longer available. Use the Registry ID to verify the nurse instead."}
          </p>
          <div className="public-card-state-actions">
            <Link to="/verify" className="public-card-action primary">
              Verify by Registry ID
            </Link>
            <Link to="/" className="public-card-action secondary">
              Return home
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const statusText =
    card.licence_status || card.status || card.record_status || "Not stated";
  const tone = toneFor(card);
  const qrUrl = card.qr_url || card.qr;
  const photoUrl = card.photo_url || card.photo;
  const verifyPath = `/verify/${encodeURIComponent(card.nanm_id)}`;

  return (
    <main className="public-card-page">
      <header className="public-card-navbar">
        <Link to="/" className="brand">
          <span className="brand-icon">
            <ShieldCheck size={25} />
          </span>
          <span className="brand-text">
            <strong>Nurse Registry</strong>
            <small>PLATEAU STATE</small>
          </span>
        </Link>
        <Link to="/verify" className="back-link">
          Verify a nurse
        </Link>
      </header>

      <section className="public-card-shell" aria-labelledby="public-card-title">
        <article className="public-card">
          <div className="public-card-ribbon">
            <ShieldCheck size={18} />
            <span>Plateau State Nurse Registry</span>
            <BadgeCheck size={18} />
          </div>

          <div className="public-card-header">
            <div>
              <span className="public-card-eyebrow">
                PROFESSIONAL IDENTIFICATION
              </span>
              <h1 id="public-card-title">Registry card</h1>
            </div>
            <span className={`public-card-status ${tone}`}>{statusText}</span>
          </div>

          <div className="public-card-identity">
            {photoUrl ? (
              <img
                className="public-card-photo"
                src={resolveMediaUrl(photoUrl)}
                alt={`${card.full_name} professional photograph`}
              />
            ) : (
              <span className="public-card-photo public-card-photo-fallback">
                {initialsFor(card.full_name)}
              </span>
            )}

            <div className="public-card-name">
              <h2>{card.full_name}</h2>
              <p>{card.nanm_id}</p>
            </div>
          </div>

          <dl className="public-card-details">
            <div>
              <dt>
                <ShieldCheck size={17} />
                Licence status
              </dt>
              <dd>{statusText}</dd>
            </div>
            <div>
              <dt>
                <CalendarDays size={17} />
                Licence expiry
              </dt>
              <dd>{formatDate(card.licence_expiry)}</dd>
            </div>
            <div>
              <dt>
                <Building2 size={17} />
                Employer
              </dt>
              <dd>{card.employer || "Not disclosed"}</dd>
            </div>
          </dl>

          <div className="public-card-footer">
            <div className="public-card-code">
              {qrUrl ? (
                <img
                  src={resolveMediaUrl(qrUrl)}
                  alt={`QR code for verifying ${card.nanm_id}`}
                />
              ) : (
                <span className="public-card-code-fallback">
                  <QrCode size={34} />
                </span>
              )}
              <div>
                <strong>Scan to verify</strong>
                <p>
                  This card confirms a public registry record. It does not
                  display private identification details.
                </p>
              </div>
            </div>

            <Link to={verifyPath} className="public-card-verify-link">
              Verify online
            </Link>
          </div>
        </article>

        <div className="public-card-actions">
          <button
            type="button"
            className="public-card-action primary"
            onClick={() => window.print()}
          >
            <Printer size={18} />
            Print card
          </button>
          <Link to={verifyPath} className="public-card-action secondary">
            Open verification page
          </Link>
        </div>

        <p className="public-card-note">
          Public information only. Personal identifiers, contact details and
          private documents are never included on a registry card.
        </p>
      </section>
    </main>
  );
}
