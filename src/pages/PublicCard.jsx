import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Printer, SearchCheck, ShieldAlert } from "lucide-react";
import { getPublicCard } from "../apiService";
import {
  AppHeader,
  Button,
  Card,
  DigitalCredentialCard,
  EmptyState,
  Skeleton,
} from "../components/ui";

export default function PublicCard() {
  const { token } = useParams();
  const [state, setState] = useState({ token: null, card: null, error: "" });

  useEffect(() => {
    if (!token) return undefined;
    let active = true;
    getPublicCard(token)
      .then((payload) => {
        if (active) {
          setState({ token, card: payload?.card || payload, error: "" });
        }
      })
      .catch((err) => {
        if (active) {
          setState({
            token,
            card: null,
            error: err.message || "This card link is invalid or expired.",
          });
        }
      });

    return () => {
      active = false;
    };
  }, [token]);

  const loading = Boolean(token) && state.token !== token;
  const card = state.token === token ? state.card : null;
  const error = state.token === token ? state.error : "";

  const qrUrl = card?.qr_url || card?.qr;
  const verifyPath = card?.nanm_id
    ? `/verify?nanmId=${encodeURIComponent(card.nanm_id)}`
    : "/verify";

  return (
    <div className="pnr-ambient-page">
      <a className="skip-link" href="#public-card-main">
        Skip to content
      </a>

      <AppHeader
        brandTo="/"
        links={[
          { label: "Home", to: "/" },
          { label: "Verify a nurse", to: "/verify" },
        ]}
        statusLabel="DIGITAL CREDENTIAL"
        cta={{ label: "Verify a nurse", to: "/verify" }}
      />

      <main id="public-card-main" className="pnr-main pnr-shell-medium">
        <div className="pnr-stack-lg">
          {loading && (
            <Card>
              <div className="pnr-stack-md">
                <Skeleton width="40%" height={14} />
                <Skeleton width="65%" height={28} />
                <Skeleton width="100%" height={220} radius={18} />
              </div>
            </Card>
          )}

          {!loading && (error || !card?.nanm_id) && (
            <EmptyState
              icon={ShieldAlert}
              title="Card unavailable"
              description={
                error ||
                "This card link is invalid or no longer active. Verify by NANNM ID instead."
              }
              actionLabel="Verify by NANNM ID"
              actionTo="/verify"
            />
          )}

          {!loading && card?.nanm_id && (
            <>
              <div
                className="pnr-stack-sm"
                style={{ textAlign: "center", alignItems: "center" }}
              >
                <span className="pnr-mono-label is-positive">
                  DIGITAL CREDENTIAL
                </span>
                <h1 className="pnr-title">Plateau Nurse Register Card</h1>
              </div>

              <DigitalCredentialCard nurse={card} qrUrl={qrUrl} />

              <div
                className="pnr-no-print"
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  justifyContent: "center",
                  gap: "var(--space-3)",
                }}
              >
                <Button
                  onClick={() => window.print()}
                  size="compact"
                  variant="secondary"
                >
                  <Printer size={16} strokeWidth={1.75} aria-hidden="true" />
                  Print / Save PDF
                </Button>
                <Button to={verifyPath} size="compact" positiveDot>
                  <SearchCheck
                    size={16}
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  Verify live status
                </Button>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
