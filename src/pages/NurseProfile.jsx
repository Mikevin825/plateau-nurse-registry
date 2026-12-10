import { useEffect, useState } from "react";
import { CreditCard, Pencil, ShieldCheck } from "lucide-react";
import { useLocation } from "react-router-dom";
import { resolveMediaUrl, updateNurseProfile } from "../apiService";
import useNurseProfile from "../hooks/useNurseProfile";
import {
  Button,
  Card,
  Dialog,
  FileUpload,
  InitialTile,
  Input,
  PageSkeleton,
  Select,
  StatusBadge,
  useToast,
} from "../components/ui";
import { formatDate } from "../lib/format";
import AccountSecurity from "./AccountSecurity";

const CADRE_OPTIONS = [
  "Registered Nurse",
  "Registered Midwife",
  "Nurse and Midwife",
];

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
  const { hash } = useLocation();
  const [editOpen, setEditOpen] = useState(false);
  const [givenName, setGivenName] = useState("");
  const [fatherName, setFatherName] = useState("");
  const [grandfatherName, setGrandfatherName] = useState("");
  const [cadreSelection, setCadreSelection] = useState("");
  const [otherCadre, setOtherCadre] = useState("");
  const [passportPhoto, setPassportPhoto] = useState(null);
  const [phone, setPhone] = useState("");
  const [ward, setWard] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    if (!hash || loading) return undefined;
    const targetId = hash.slice(1);
    const frame = requestAnimationFrame(() => {
      document.getElementById(targetId)?.scrollIntoView({ block: "start" });
    });
    return () => cancelAnimationFrame(frame);
  }, [hash, loading]);

  function openEdit() {
    if (!nurse) return;
    const nameParts = (nurse.full_name || "")
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    setGivenName(nameParts[0] || "");
    setGrandfatherName(
      nameParts.length > 1 ? nameParts[nameParts.length - 1] : "",
    );
    setFatherName(nameParts.length > 2 ? nameParts.slice(1, -1).join(" ") : "");
    const currentCadre = nurse.cadre || "";
    setCadreSelection(
      CADRE_OPTIONS.includes(currentCadre) ? currentCadre : "Other",
    );
    setOtherCadre(
      CADRE_OPTIONS.includes(currentCadre) || currentCadre === "Other"
        ? ""
        : currentCadre,
    );
    setPassportPhoto(null);
    setPhone(nurse.phone || "");
    setWard(nurse.ward || "");
    setEditOpen(true);
  }

  async function saveProfile(event) {
    event.preventDefault();
    if (!nurse || savingProfile) return;

    const trimmedGivenName = givenName.trim();
    const trimmedFatherName = fatherName.trim();
    if (!trimmedGivenName) {
      showToast("Enter your first name.", { tone: "error" });
      return;
    }

    const fullName = [
      trimmedGivenName,
      trimmedFatherName,
      grandfatherName.trim(),
    ]
      .filter(Boolean)
      .join(" ");
    if (fullName.length > 255) {
      showToast("Full legal name must be 255 characters or fewer.", {
        tone: "error",
      });
      return;
    }

    const formData = new FormData();
    formData.set("full_name", fullName);
    formData.set(
      "cadre",
      cadreSelection === "Other" ? otherCadre.trim() : cadreSelection,
    );
    formData.set("phone", phone.trim());
    formData.set("ward", ward.trim());
    if (passportPhoto) formData.set("photo", passportPhoto);

    setSavingProfile(true);
    try {
      const updated = await updateNurseProfile(formData, token);
      setNurse(updated);
      setEditOpen(false);
      showToast("Profile details updated.");
    } catch (err) {
      showToast(err.message || "Could not update your profile details.", {
        tone: "error",
      });
    } finally {
      setSavingProfile(false);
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
      <header className="pnr-page-heading">
        <div className="pnr-stack-sm">
          <span className="pnr-mono-label is-positive">NURSE ACCOUNT</span>
          <h1 className="pnr-title">
            Profile &amp; <span className="pnr-serif-accent">settings.</span>
          </h1>
          <p className="pnr-lead">
            Manage your registry details and account security in one place.
          </p>
        </div>

        <div
          style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-2)" }}
        >
          <Button variant="secondary" size="compact" onClick={openEdit}>
            <Pencil size={15} strokeWidth={1.75} aria-hidden="true" />
            Edit profile
          </Button>
          <Button to="/nurse/id-card" variant="secondary" size="compact">
            <CreditCard size={15} strokeWidth={1.75} aria-hidden="true" />
            View ID card
          </Button>
        </div>
      </header>

      <Card id="id-details" style={{ scrollMarginTop: "6rem" }}>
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
            <DetailRow
              label="Status"
              value={
                {
                  employed: "Employed",
                  student: "Student",
                  unemployed: "Unemployed",
                }[nurse.practice_status] || "Employed"
              }
            />
            <DetailRow
              label="Employer"
              value={
                nurse.practice_status === "employed"
                  ? nurse.employer
                  : "Not applicable"
              }
            />
            <DetailRow label="Ward / unit" value={nurse.ward} />
          </dl>
        </Card>
      </div>

      <Card soft>
        <p className="pnr-helper" style={{ margin: 0, fontSize: "0.875rem" }}>
          You can update your name, cadre, photo, phone number, and ward here.
          NANNM ID, NIN, and NMCN licence details remain protected.
        </p>
      </Card>

      <section
        id="security"
        className="pnr-stack-md"
        style={{ scrollMarginTop: "6rem" }}
      >
        <div>
          <h2 className="pnr-settings-heading">Account security</h2>
          <p className="pnr-helper">
            Change your password without leaving your profile.
          </p>
        </div>
        <AccountSecurity embedded />
      </section>

      <Dialog
        open={editOpen}
        onClose={() => setEditOpen(false)}
        eyebrow="PROFILE DETAILS"
        title="Edit your profile"
        description="Enter your name as it appears on your NMCN licence. Add your father's or family/grandfather's name if you use them."
      >
        <form onSubmit={saveProfile} className="pnr-stack-md">
          <Input
            id="edit-nurse-first-name"
            label="Your first name"
            helper="Your own given name."
            value={givenName}
            onChange={(event) => setGivenName(event.target.value)}
            autoComplete="given-name"
            data-dialog-autofocus
            required
          />
          <Input
            id="edit-nurse-father-name"
            label="Father's name"
            helper="Optional. Leave blank if you don't include it in your registered name."
            optional
            value={fatherName}
            onChange={(event) => setFatherName(event.target.value)}
            autoComplete="additional-name"
          />
          <Input
            id="edit-nurse-grandfather-name"
            label="Family or grandfather's name"
            helper="Optional. Use the spelling and order shown on your NMCN licence."
            value={grandfatherName}
            onChange={(event) => setGrandfatherName(event.target.value)}
            autoComplete="family-name"
            optional
          />
          <Select
            id="edit-nurse-cadre"
            label="Professional cadre"
            value={cadreSelection}
            onChange={(event) => setCadreSelection(event.target.value)}
            required
          >
            <option value="">Select your cadre</option>
            {CADRE_OPTIONS.map((cadre) => (
              <option key={cadre} value={cadre}>
                {cadre}
              </option>
            ))}
            <option value="Other">Other</option>
          </Select>
          {cadreSelection === "Other" && (
            <Input
              id="edit-nurse-other-cadre"
              label="Enter your professional cadre"
              value={otherCadre}
              onChange={(event) => setOtherCadre(event.target.value)}
              maxLength={120}
              required
            />
          )}
          <FileUpload
            id="edit-nurse-photo"
            name="photo"
            label="Passport photo"
            accept="image/jpeg,image/png"
            helper="JPG or PNG up to 10 MB"
            buttonLabel="Choose photo"
            cameraLabel="Take photo"
            showCameraOption
            file={passportPhoto}
            onChange={setPassportPhoto}
          />
          <Input
            id="edit-nurse-phone"
            label="Phone number"
            type="tel"
            inputMode="tel"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            required
          />
          <Input
            id="edit-nurse-ward"
            label="Ward or unit"
            optional
            value={ward}
            onChange={(event) => setWard(event.target.value)}
          />
          <div className="pnr-dialog-actions">
            <Button
              type="button"
              variant="secondary"
              size="compact"
              onClick={() => setEditOpen(false)}
              disabled={savingProfile}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="compact"
              loading={savingProfile}
              positiveDot
            >
              {savingProfile ? "Saving…" : "Save profile"}
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
