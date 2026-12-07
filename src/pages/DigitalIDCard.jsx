import { useEffect, useRef, useState } from "react";
import {
  Download,
  ExternalLink,
  LockKeyhole,
  Printer,
} from "lucide-react";
import { toPng } from "html-to-image";
import { getNurseCard } from "../apiService";
import {
  Button,
  Card,
  DigitalCredentialCard,
  EmptyState,
  PageSkeleton,
  StatusBadge,
  useToast,
} from "../components/ui";

export default function DigitalIDCard() {
  const [card, setCard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [downloading, setDownloading] = useState(false);
  const cardRef = useRef(null);
  const token = localStorage.getItem("token");
  const { showToast } = useToast();

  useEffect(() => {
    let active = true;
    getNurseCard(token)
      .then((data) => {
        if (active) setCard(data);
      })
      .catch((err) => {
        if (active) setError(err.message || "Could not load your ID card.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token]);

  async function downloadCard() {
    if (!cardRef.current || downloading || !card?.nurse) return;
    setDownloading(true);
    try {
      if (document.fonts?.ready) await document.fonts.ready;
      const cardImages = [...cardRef.current.querySelectorAll("img")];
      await Promise.allSettled(cardImages.map((image) => image.decode()));
      const dataUrl = await toPng(cardRef.current, {
        pixelRatio: 3,
        backgroundColor: "#FFFFFF",
        cacheBust: true,
        style: { boxShadow: "none", margin: "0" },
      });
      const link = document.createElement("a");
      link.download = `${card.nurse.nanm_id || "nurse"}-id-card.png`;
      link.href = dataUrl;
      link.click();
      showToast("ID card image downloaded.");
    } catch {
      showToast(
        "Could not download the ID card image. Try Print / Save PDF instead.",
        {
          tone: "error",
        },
      );
    } finally {
      setDownloading(false);
    }
  }

  if (loading) return <PageSkeleton cards={2} />;

  if (error) {
    return (
      <div className="pnr-alert tone-bad" role="alert">
        <span>{error}</span>
      </div>
    );
  }

  const nurse = card?.nurse;
  const available = Boolean(card?.available && nurse);

  return (
    <div
      className="pnr-stack-lg"
      style={{ maxWidth: 720, marginInline: "auto" }}
    >
      <header className="pnr-page-heading">
        <div className="pnr-stack-sm">
          <span className="pnr-mono-label is-positive">DIGITAL CREDENTIAL</span>
          <h1 className="pnr-title">
            Your <span className="pnr-serif-accent">ID card.</span>
          </h1>
        </div>
        <div className="pnr-id-heading-actions">
          <StatusBadge
            status={
              available
                ? nurse.licence_status || "verified"
                : card?.record_status || "pending"
            }
          />
          {available && (
            <Button
              to="/nurse/profile#id-details"
              variant="secondary"
              size="compact"
            >
              Edit profile details
            </Button>
          )}
        </div>
      </header>

      {!available ? (
        <EmptyState
          icon={LockKeyhole}
          title="Your ID card is not issued yet"
          description={`Your registration must be approved and issued a NANNM Registry ID before your card and QR code become active. Current status: ${card?.record_status || "pending"}.`}
          actionLabel="View dashboard"
          actionTo="/nurse/dashboard"
        />
      ) : (
        <>
          <DigitalCredentialCard nurse={nurse} qrUrl={card.qr_url} />

          <div className="pnr-id-export-source" aria-hidden="true">
            <DigitalCredentialCard
              nurse={nurse}
              qrUrl={card.qr_url}
              cardRef={cardRef}
              exportMode
              showVerifyButton={false}
            />
          </div>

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
              variant="secondary"
              size="compact"
              onClick={() => window.print()}
            >
              <Printer size={16} strokeWidth={1.75} aria-hidden="true" />
              Print / Save PDF
            </Button>
            <Button
              variant="secondary"
              size="compact"
              onClick={downloadCard}
              loading={downloading}
            >
              <Download size={16} strokeWidth={1.75} aria-hidden="true" />
              {downloading ? "Preparing PNG…" : "Download card PNG"}
            </Button>
            {card.signed_url && (
              <Button
                variant="ghost"
                size="compact"
                href={card.signed_url}
                target="_blank"
                rel="noreferrer"
              >
                <ExternalLink size={16} strokeWidth={1.75} aria-hidden="true" />
                Open signed card
              </Button>
            )}
          </div>

          <Card soft className="pnr-no-print">
            <p
              className="pnr-helper"
              style={{ margin: 0, fontSize: "0.875rem" }}
            >
              Use <strong>Flip to back</strong> or{" "}
              <strong>Show to verify</strong> when someone needs to scan your QR
              code. Printed or saved images do not update automatically if
              status changes.
            </p>
          </Card>

        </>
      )}
    </div>
  );
}
