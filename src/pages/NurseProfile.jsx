import { useState } from "react";
import { LockKeyhole, Pencil, ShieldCheck } from "lucide-react";
import { resolveMediaUrl, updateNurseProfile } from "../apiService";
import useNurseProfile from "../hooks/useNurseProfile";
import {
  Button,
  Card,
  Dialog,
  InitialTile,
  Input,
  PageSkeleton,
  StatusBadge,
  useToast,
} from "../components/ui";
import { formatDate } from "../lib/format";

function DetailRow({ label, value, mono = false }) {
  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "space-between",
        gap: "var(--space-2)",
        paddingBlock: "12px",
        borderBottom: "1px solid var(--line)",
      }}
    >
      <dt style={{ fontSize: "0.875rem", color: "var(--ink-62)" }}>{label}</dt>
      <dd
        className={mono ? "pnr-mono" : undefined}
        style={{
          margin: 0,
          fontSize: "0.9375rem",
          fontWeight: 500,
          textAlign: "right",
        }}
      >
        {value || "Not provided"}
      </dd>
    </div>
  );
}

export default function NurseProfile() {
  const { nurse, loading, error, setNurse, token } = useNurseProfile();
  const [editOpen, setEditOpen] = useState(false);
  const [phone, setPhone] = useState("");
  const [ward, setWard] = useState("");
  const [busy, setBusy] = useState(false);
  const { showToast } = useToast();

  function openEdit() {
    if (!nurse) return;
    setPhone(nurse.phone || "");
    setWard(nurse.ward || "");
    setEditOpen(true);
  }

  async function saveContact(event) {
    event.preventDefault();
    setBusy(true);
    try {
      const updated = await updateNurseProfile(
        { phone: phone.trim(), ward: ward.trim() },
        token,
      );
      setNurse((current) => ({
        ...current,
        ...(updated || { phone: phone.trim(), ward: ward.trim() }),
      }));
      setEditOpen(false);
      showToast("Contact details updated.");
    } catch (err) {
      showToast(err.message || "Could not update contact details.", {
        tone: "error",
      });
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <PageSkeleton cards={2} />;
  if (error || !nurse) {
    return (
      <div className="pnr-alert tone-bad" role="alert">
        <span>{error || "We could not load your nurse record."}</span>
      </div>
    );
  }

  return (
    <div
      className="pnr-stack-lg"
      style={{ maxWidth: 880, marginInline: "auto" }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "flex-end",
          justifyContent: "space-between",
          gap: "var(--space-3)",
        }}
      >
        <div className="pnr-stack-sm">
          <span className="pnr-mono-label is-positive">NURSE PROFILE</span>
          <h1 className="pnr-title">
            Personal &amp;{" "}
            <span className="pnr-serif-accent">professional</span> record
          </h1>
        </div>

        <div
          style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-2)" }}
        >
          <Button variant="secondary" size="compact" onClick={openEdit}>
            <Pencil size={15} strokeWidth={1.75} aria-hidden="true" />
            Edit contact details
          </Button>
          <Button to="/account/security" variant="secondary" size="compact">
            <LockKeyhole size={15} strokeWidth={1.75} aria-hidden="true" />
            Change password
          </Button>
        </div>
      </div>

      <Card>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "var(--space-4)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "var(--space-4)",
            }}
          >
            {nurse.photo_url || nurse.photo ? (
              <img
                src={resolveMediaUrl(nurse.photo_url || nurse.photo)}
                alt={`${nurse.full_name} portrait`}
                style={{
                  width: 72,
                  height: 72,
                  borderRadius: 20,
                  objectFit: "cover",
                  border: "1px solid var(--line)",
                }}
              />
            ) : (
              <InitialTile name={nurse.full_name || "Nurse"} size={72} />
            )}
            <div>
              <h2
                style={{
                  margin: 0,
                  fontSize: "1.375rem",
                  fontWeight: 600,
                  letterSpacing: "-0.025em",
                }}
              >
                {nurse.full_name}
              </h2>
              <p
                className="pnr-mono"
                style={{
                  margin: "4px 0 0",
                  fontSize: "0.9375rem",
                  color: "var(--ink-62)",
                }}
              >
                {nurse.nanm_id || "NANNM ID pending"}
              </p>
            </div>
          </div>

          <StatusBadge
            status={
              nurse.record_status === "approved"
                ? nurse.licence_status || "verified"
                : nurse.record_status
            }
          />
        </div>
      </Card>

      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fit, minmax(min(100%, 300px), 1fr))",
          gap: "var(--space-6)",
        }}
      >
        <Card>
          <span className="pnr-mono-label">IDENTITY &amp; CONTACT</span>
          <dl style={{ margin: "var(--space-3) 0 0" }}>
            <DetailRow label="Full legal name" value={nurse.full_name} />
            <DetailRow label="Email address" value={nurse.email} />
            <DetailRow label="Phone number" value={nurse.phone} mono />
            <DetailRow label="National ID (NIN)" value="Protected" />
          </dl>
          <p
            className="pnr-helper"
            style={{
              marginTop: "var(--space-3)",
              display: "flex",
              alignItems: "center",
              gap: 6,
            }}
          >
            <ShieldCheck size={15} strokeWidth={1.75} aria-hidden="true" />
            <span>Your NIN is encrypted and never displayed publicly.</span>
          </p>
        </Card>

        <Card>
          <span className="pnr-mono-label">CREDENTIALS &amp; WORKPLACE</span>
          <dl style={{ margin: "var(--space-3) 0 0" }}>
            <DetailRow label="NMCN licence" value={nurse.licence_number} mono />
            <DetailRow
              label="Expiry date"
              value={formatDate(nurse.licence_expiry, "Pending")}
            />
            <DetailRow label="Cadre" value={nurse.cadre} />
            <DetailRow label="Specialty" value={nurse.specialty} />
            <DetailRow label="Employer" value={nurse.employer} />
            <DetailRow label="Ward / unit" value={nurse.ward} />
          </dl>
        </Card>
      </div>

      <Card soft>
        <p className="pnr-helper" style={{ margin: 0, fontSize: "0.875rem" }}>
          Legal name, NANNM ID, and licence number can only be corrected by a
          NANNM Plateau registry administrator.
        </p>
      </Card>

      <Dialog
        open={editOpen}
        onClose={() => setEditOpen(false)}
        eyebrow="CONTACT DETAILS"
        title="Edit contact details"
        description="Update your phone number or current hospital ward."
      >
        <form onSubmit={saveContact} className="pnr-stack-md">
          <Input
            id="edit-nurse-phone"
            label="Phone number"
            type="tel"
            inputMode="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
          />
          <Input
            id="edit-nurse-ward"
            label="Ward or unit"
            optional
            value={ward}
            onChange={(e) => setWard(e.target.value)}
          />
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              gap: "var(--space-3)",
            }}
          >
            <Button
              variant="secondary"
              size="compact"
              onClick={() => setEditOpen(false)}
              disabled={busy}
            >
              Cancel
            </Button>
            <Button type="submit" size="compact" loading={busy} positiveDot>
              {busy ? "Saving…" : "Save changes"}
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
