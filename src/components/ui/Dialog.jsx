import { useEffect, useId, useRef, useState } from "react";
import { X } from "lucide-react";
import Button from "./Button";
import { Input, Textarea } from "./Input";

export function Dialog({
  open,
  onClose,
  title,
  eyebrow,
  description,
  wide = false,
  page = false,
  children,
}) {
  const titleId = useId();
  const panelRef = useRef(null);

  useEffect(() => {
    if (!open || page) return undefined;
    const prevFocus = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(event) {
      if (event.key === "Escape") {
        onClose?.();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    requestAnimationFrame(() => {
      const focusTarget =
        panelRef.current?.querySelector("[data-dialog-autofocus]") ||
        panelRef.current;
      focusTarget?.focus();
    });

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
      if (prevFocus && typeof prevFocus.focus === "function") {
        prevFocus.focus();
      }
    };
  }, [open, onClose, page]);

  if (!open) return null;

  if (page) {
    return (
      <section className="pnr-detail-page" aria-labelledby={titleId}>
        <div className="pnr-detail-page-heading">
          <div>
            {eyebrow && (
              <div className="pnr-mono-label is-positive" style={{ marginBottom: 6 }}>
                {eyebrow}
              </div>
            )}
            <h2 id={titleId}>{title}</h2>
            {description && <p className="pnr-helper">{description}</p>}
          </div>
          <Button variant="secondary" size="compact" onClick={onClose}>
            Back to records
          </Button>
        </div>
        {children}
      </section>
    );
  }

  return (
    <div
      className="pnr-dialog-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose?.();
      }}
    >
      <section
        ref={panelRef}
        className={`pnr-dialog-panel ${wide ? "is-wide" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
      >
        <div
          className="pnr-dialog-heading"
          style={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: "var(--space-4)",
            marginBottom: "var(--space-5)",
          }}
        >
          <div>
            {eyebrow && (
              <div className="pnr-mono-label is-positive" style={{ marginBottom: 6 }}>
                {eyebrow}
              </div>
            )}
            <h2
              id={titleId}
              style={{
                margin: 0,
                fontSize: "1.375rem",
                fontWeight: 600,
                letterSpacing: "-0.03em",
              }}
            >
              {title}
            </h2>
            {description && (
              <p className="pnr-helper" style={{ marginTop: 6, fontSize: "0.9375rem" }}>
                {description}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            style={{
              width: 44,
              height: 44,
              borderRadius: "50%",
              border: "1px solid var(--line)",
              background: "var(--surface)",
              display: "grid",
              placeItems: "center",
              flexShrink: 0,
            }}
          >
            <X size={18} strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>

        {children}
      </section>
    </div>
  );
}

function ConfirmFormBody({
  onClose,
  onConfirm,
  confirmLabel,
  danger,
  busy,
  requireReason,
  reasonLabel,
  reasonHelper,
  requireConfirmText,
  confirmTextLabel,
}) {
  const [reason, setReason] = useState("");
  const [typedText, setTypedText] = useState("");

  const reasonOk = !requireReason || Boolean(reason.trim());
  const textOk =
    !requireConfirmText ||
    typedText.trim().toUpperCase() === requireConfirmText.trim().toUpperCase();
  const canConfirm = reasonOk && textOk && !busy;

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (canConfirm) onConfirm?.(reason.trim());
      }}
      style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}
    >
      {requireReason && (
        <Textarea
          label={reasonLabel}
          helper={reasonHelper}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          required
          autoFocus
        />
      )}

      {requireConfirmText && (
        <Input
          label={confirmTextLabel}
          helper={`Enter "${requireConfirmText}" exactly to continue.`}
          value={typedText}
          onChange={(event) => setTypedText(event.target.value)}
          inputClassName="pnr-mono"
          required
          autoFocus={!requireReason}
        />
      )}

      <div
        className="pnr-dialog-actions"
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "flex-end",
          gap: "var(--space-3)",
          marginTop: "var(--space-2)",
        }}
      >
        <Button variant="secondary" size="compact" onClick={onClose} disabled={busy}>
          Cancel
        </Button>
        <Button
          type="submit"
          variant={danger ? "danger" : "primary"}
          size="compact"
          disabled={!canConfirm}
          loading={busy}
        >
          {confirmLabel}
        </Button>
      </div>
    </form>
  );
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  body,
  confirmLabel = "Confirm",
  danger = false,
  busy = false,
  requireReason = false,
  reasonLabel = "Reason",
  reasonHelper = "This reason is recorded in the registry history and shown to the nurse where applicable.",
  requireConfirmText = "",
  confirmTextLabel = "Type ID to confirm",
}) {
  return (
    <Dialog open={open} onClose={onClose} title={title} description={body}>
      {open && (
        <ConfirmFormBody
          onClose={onClose}
          onConfirm={onConfirm}
          confirmLabel={confirmLabel}
          danger={danger}
          busy={busy}
          requireReason={requireReason}
          reasonLabel={reasonLabel}
          reasonHelper={reasonHelper}
          requireConfirmText={requireConfirmText}
          confirmTextLabel={confirmTextLabel}
        />
      )}
    </Dialog>
  );
}

export default Dialog;
