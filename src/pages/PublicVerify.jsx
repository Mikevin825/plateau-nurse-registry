import { useCallback, useEffect, useRef, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import {
  CalendarDays,
  LockKeyhole,
  RefreshCw,
  Search,
  ShieldCheck,
} from "lucide-react";
import { verifyNursePublic } from "../apiService";
import {
  AppHeader,
  Button,
  Card,
  Input,
  Skeleton,
  StatusBadge,
} from "../components/ui";
import { formatDate } from "../lib/format";
import { getPublicVerifyStatus } from "../lib/status";

export default function PublicVerify() {
  const { nanmId: paramId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const queryId = searchParams.get("nanmId") || "";
  const urlId = (paramId || queryId || "").trim().toUpperCase();

  const [draft, setDraft] = useState({ urlId, value: urlId });
  const [lookup, setLookup] = useState({ id: "", result: null, errorKind: "" });
  const [manualBusy, setManualBusy] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const inputRef = useRef(null);

  const registryId = draft.urlId === urlId ? draft.value : urlId;

  const evaluateError = (err) => {
    if (err?.status === 429) return "rate_limited";
    if (err?.status === 404) return "not_found";
    return "network_error";
  };

  const performLookup = useCallback(async (clean) => {
    try {
      const payload = await verifyNursePublic(clean);
      if (!payload) return { id: clean, result: null, errorKind: "not_found" };
      if (payload.public_state === "not_public")
        return { id: clean, result: null, errorKind: "not_public" };
      const publicMeta = getPublicVerifyStatus(
        payload?.licence_status || payload?.status,
        payload?.record_status,
        payload?.public_state,
      );
      if (!publicMeta) return { id: clean, result: null, errorKind: "unverified" };
      return { id: clean, result: { ...payload, publicMeta }, errorKind: "" };
    } catch (err) {
      return { id: clean, result: null, errorKind: evaluateError(err) };
    }
  }, []);

  useEffect(() => {
    if (!urlId) return undefined;
    let active = true;
    performLookup(urlId).then((res) => {
      if (active) setLookup(res);
    });
    return () => {
      active = false;
    };
  }, [urlId, performLookup]);

  async function handleSubmit(event) {
    event.preventDefault();
    const clean = registryId.trim().toUpperCase();
    if (!clean) {
      setErrorMessage("Enter a NANNM ID to check.");
      inputRef.current?.focus();
      return;
    }

    setErrorMessage("");
    setDraft({ urlId: clean, value: clean });
    if (clean !== queryId.trim().toUpperCase()) {
      setSearchParams({ nanmId: clean }, { replace: true });
      return;
    }

    setManualBusy(true);
    try {
      const res = await performLookup(clean);
      setLookup(res);
    } finally {
      setManualBusy(false);
    }
  }

  const loading = manualBusy || (Boolean(urlId) && lookup.id !== urlId);
  const activeKey = urlId || registryId;
  const result = lookup.id === activeKey ? lookup.result : null;
  const errorKind = lookup.id === activeKey ? lookup.errorKind : "";

  return (
    <div className="pnr-ambient-page">
      <a className="skip-link" href="#verify-main">
        Skip to content
      </a>

      <AppHeader
        brandTo="/"
        links={[
          { label: "Home", to: "/" }
        ]}
        statusLabel="PUBLIC VERIFICATION"
        cta={{ label: "Nurse Sign in", to: "/nurse/login" }}
      />

      <main id="verify-main" className="pnr-main pnr-shell-narrow">
        <div className="pnr-stack-lg">
          <div
            className="pnr-stack-sm"
            style={{ textAlign: "center", alignItems: "center" }}
          >
            <span className="pnr-mono-label is-positive">
              PUBLIC VERIFICATION
            </span>
            <h1 className="pnr-display" style={{ maxWidth: "14ch" }}>
              Check a nurse&apos;s{" "}
              <span className="pnr-serif-accent">licence status.</span>
            </h1>
            <p className="pnr-lead">
              Enter the NANNM ID shown on the nurse&apos;s ID card.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="pnr-stack-sm">
            <div
              className="pnr-verify-row"
              style={{ display: "grid", gap: "var(--space-3)" }}
            >
              <Input
                id="verify-nanm-id"
                ref={inputRef}
                label="NANNM ID"
                placeholder="e.g. PLT-NUR-000001"
                value={registryId}
                onChange={(event) => {
                  setDraft({ urlId, value: event.target.value });
                  if (errorMessage) setErrorMessage("");
                }}
                error={errorMessage}
                leadingIcon={<Search size={18} strokeWidth={1.75} />}
                pill
                inputClassName="pnr-mono"
                autoCapitalize="characters"
                autoComplete="off"
                required
              />

              <div style={{ display: "flex", alignItems: "flex-end" }}>
                <Button type="submit" positiveDot loading={loading} fullWidth>
                  {loading ? "Checking…" : "Verify"}
                </Button>
              </div>
            </div>

            <p
              className="pnr-helper"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 7,
                textAlign: "center",
              }}
            >
              <LockKeyhole size={14} strokeWidth={1.75} aria-hidden="true" />
              <span>Only public name and licence status are shown here.</span>
            </p>
          </form>

          <section aria-live="polite">
            {loading && (
              <Card>
                <div className="pnr-stack-sm">
                  <Skeleton width="120px" height={28} radius={999} />
                  <Skeleton width="72%" height={28} />
                  <Skeleton width="45%" height={16} />
                </div>
              </Card>
            )}

            {!loading && errorKind === "not_found" && (
              <Card
                soft
                className="pnr-verification-empty is-unverified"
                style={{ textAlign: "center" }}
              >
                <p style={{ margin: 0, fontWeight: 500, color: "var(--ink)" }}>
                  No registry record was found for this ID.
                </p>
                <p className="pnr-helper" style={{ marginTop: 6 }}>
                  Check the NANNM ID on the card and try again.
                </p>
              </Card>
            )}

            {!loading && errorKind === "not_public" && (
              <Card
                soft
                className="pnr-verification-empty is-unverified"
                style={{ textAlign: "center" }}
              >
                <p style={{ margin: 0, fontWeight: 600, color: "var(--warn-fg)" }}>
                  This record is not publicly verifiable.
                </p>
                <p className="pnr-helper" style={{ marginTop: 6 }}>
                  The NANNM ID exists, but its registration is not in a public
                  state. Contact the registry if you need confirmation.
                </p>
              </Card>
            )}

            {!loading && errorKind === "unverified" && (
              <Card
                soft
                className="pnr-verification-empty is-unverified"
                style={{ textAlign: "center" }}
              >
                <p style={{ margin: 0, fontWeight: 600, color: "var(--warn-fg)" }}>
                  This ID could not be verified.
                </p>
                <p className="pnr-helper" style={{ marginTop: 6 }}>
                  The registry could not confirm a publicly verifiable licence for this ID.
                </p>
              </Card>
            )}

            {!loading && errorKind === "rate_limited" && (
              <Card
                soft
                className="pnr-verification-empty is-limited"
                style={{ textAlign: "center" }}
              >
                <p
                  style={{
                    margin: 0,
                    fontWeight: 500,
                    color: "var(--warn-fg)",
                  }}
                >
                  Too many checks right now. Wait a moment and try again.
                </p>
              </Card>
            )}

            {!loading && errorKind === "network_error" && (
              <Card
                soft
                className="pnr-verification-empty is-error pnr-stack-sm"
                style={{ textAlign: "center", alignItems: "center" }}
              >
                <p
                  style={{ margin: 0, fontWeight: 500, color: "var(--bad-fg)" }}
                >
                  Could not reach the registry. Check your connection and retry.
                </p>
                <Button
                  variant="secondary"
                  size="compact"
                  onClick={() => {
                    if (activeKey) {
                      setManualBusy(true);
                      performLookup(activeKey)
                        .then(setLookup)
                        .finally(() => setManualBusy(false));
                    }
                  }}
                >
                  <RefreshCw size={15} strokeWidth={1.75} aria-hidden="true" />
                  Retry
                </Button>
              </Card>
            )}

            {!loading && result && (
              <Card
                className={`pnr-verification-result is-${result.publicMeta.tone}`}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    flexWrap: "wrap",
                    gap: "var(--space-3)",
                  }}
                >
                  <StatusBadge
                    status={result.publicMeta.key}
                    labelOverride={result.publicMeta.label}
                    showLiveDot={result.publicMeta.liveDot}
                  />
                  <span
                    className="pnr-mono"
                    style={{ fontSize: "0.875rem", color: "var(--ink-62)" }}
                  >
                    {result.nanm_id || lookup.id}
                  </span>
                </div>

                <h2
                  style={{
                    margin: "var(--space-4) 0 var(--space-1)",
                    fontSize: "1.5rem",
                    fontWeight: 600,
                    letterSpacing: "-0.03em",
                  }}
                >
                  {result.full_name}
                </h2>

                <p className="pnr-helper" style={{ fontSize: "0.9375rem" }}>
                  {result.publicMeta.meaning}.
                </p>

                <dl
                  style={{
                    margin: "var(--space-5) 0 0",
                    paddingTop: "var(--space-4)",
                    borderTop: "1px solid var(--line)",
                    display: "grid",
                    gap: "var(--space-3)",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "var(--space-3)",
                    }}
                  >
                    <dt
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 7,
                        fontSize: "0.875rem",
                        color: "var(--ink-62)",
                      }}
                    >
                      <ShieldCheck
                        size={16}
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                      Status
                    </dt>
                    <dd
                      style={{
                        margin: 0,
                        fontSize: "0.875rem",
                        fontWeight: 500,
                      }}
                    >
                      {result.publicMeta.label}
                    </dd>
                  </div>

                  {result.licence_expiry && (
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "var(--space-3)",
                      }}
                    >
                      <dt
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 7,
                          fontSize: "0.875rem",
                          color: "var(--ink-62)",
                        }}
                      >
                        <CalendarDays
                          size={16}
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                        Valid until
                      </dt>
                      <dd
                        className="pnr-tabular"
                        style={{
                          margin: 0,
                          fontSize: "0.875rem",
                          fontWeight: 500,
                        }}
                      >
                        {formatDate(result.licence_expiry)}
                      </dd>
                    </div>
                  )}
                </dl>
              </Card>
            )}
          </section>
        </div>
      </main>

      <style>{`
        @media (min-width: 520px) {
          .pnr-verify-row {
            grid-template-columns: minmax(0, 1fr) auto !important;
          }
        }
      `}</style>
    </div>
  );
}
