import { useEffect, useRef, useState } from "react";
import { ExternalLink, FileText, RotateCw, ZoomIn, ZoomOut } from "lucide-react";
import Button from "./Button";
import Skeleton from "./Skeleton";

/**
 * Inline zoomable document & image viewer for private documents fetched via Blob.
 * Prevents blocked mobile popups and supports zoom controls + PDF fallback.
 */
export default function DocumentPreview({
  title = "Document",
  fetchBlob,
  directUrl,
  previewKey,
  alt = "Uploaded document preview",
}) {
  const [state, setState] = useState({ key: null, url: "", mime: "", error: "" });
  const [zoom, setZoom] = useState(1);
  const [attempt, setAttempt] = useState(0);
  const fetchBlobRef = useRef(fetchBlob);
  const sourceKey = directUrl || previewKey || (fetchBlob ? "blob" : "none");

  useEffect(() => {
    fetchBlobRef.current = fetchBlob;
  }, [fetchBlob]);

  useEffect(() => {
    if (directUrl || !fetchBlobRef.current) return undefined;
    let active = true;
    let objectUrl = "";

    fetchBlobRef.current()
      .then((blob) => {
        if (!active) return;
        objectUrl = URL.createObjectURL(blob);
        setState({
          key: sourceKey,
          url: objectUrl,
          mime: blob.type || "",
          error: "",
        });
      })
      .catch((err) => {
        if (active) {
          setState({
            key: sourceKey,
            url: "",
            mime: "",
            error: err.message || "Could not load document.",
          });
        }
      });

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [attempt, directUrl, sourceKey]);

  const url = directUrl || (state.key === sourceKey ? state.url : "");
  const loading = !directUrl && Boolean(fetchBlob) && state.key !== sourceKey;
  const error = state.key === sourceKey ? state.error : "";
  const isPdf = state.mime === "application/pdf" || /\.pdf(\?|$)/i.test(url);

  if (loading) {
    return <Skeleton width="100%" height={200} radius={16} />;
  }

  if (error) {
    return (
      <div className="pnr-alert tone-bad" role="alert" style={{ justifyContent: "space-between", alignItems: "center" }}>
        <span>{error}</span>
        {fetchBlob && (
          <Button
            variant="secondary"
            size="compact"
            onClick={() => {
              setState({ key: null, url: "", mime: "", error: "" });
              setAttempt((value) => value + 1);
            }}
          >
            <RotateCw size={15} strokeWidth={1.75} aria-hidden="true" />
            Retry
          </Button>
        )}
      </div>
    );
  }

  if (!url) {
    return (
      <div className="pnr-card pnr-card-soft" style={{ textAlign: "center", padding: "var(--space-4)" }}>
        <p className="pnr-helper">No file available to preview.</p>
      </div>
    );
  }

  return (
    <div style={{ display: "grid", gap: "var(--space-3)" }}>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "var(--space-2)" }}>
        <span className="pnr-mono-label">{title}</span>
        <div style={{ display: "flex", gap: "var(--space-2)" }}>
          {!isPdf && (
            <>
              <Button
                variant="secondary"
                size="compact"
                onClick={() => setZoom((z) => Math.max(1, Number((z - 0.5).toFixed(1))))}
                disabled={zoom <= 1}
                aria-label={`Zoom out ${title}`}
              >
                <ZoomOut size={15} strokeWidth={1.75} aria-hidden="true" />
              </Button>
              <Button
                variant="secondary"
                size="compact"
                onClick={() => setZoom((z) => (z >= 2.5 ? 1 : Number((z + 0.5).toFixed(1))))}
                aria-label={`Zoom in ${title}`}
              >
                <ZoomIn size={15} strokeWidth={1.75} aria-hidden="true" />
                {zoom}×
              </Button>
            </>
          )}
          <Button
            variant="secondary"
            size="compact"
            href={url}
            target="_blank"
            rel="noreferrer"
          >
            <ExternalLink size={15} strokeWidth={1.75} aria-hidden="true" />
            Open
          </Button>
        </div>
      </div>

      {isPdf ? (
        <div className="pnr-pdf-preview">
          <div className="pnr-pdf-preview-toolbar">
            <span>
              <FileText size={17} strokeWidth={1.75} aria-hidden="true" />
              PDF document
            </span>
            <a href={url} target="_blank" rel="noreferrer">
              Open in new tab
            </a>
          </div>
          <iframe
            title={`${title} PDF preview`}
            src={url}
            loading="lazy"
            referrerPolicy="no-referrer"
          />
        </div>
      ) : (
        <div
          style={{
            border: "1px solid var(--line)",
            borderRadius: "var(--radius-input)",
            background: "var(--bg-soft)",
            overflow: "auto",
            maxHeight: 340,
            padding: "var(--space-2)",
          }}
        >
          <img
            src={url}
            alt={alt}
            style={{
              width: `${zoom * 100}%`,
              maxWidth: "none",
              height: "auto",
              borderRadius: 10,
              marginInline: "auto",
              objectFit: "contain",
            }}
          />
        </div>
      )}
    </div>
  );
}
