import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Flag,
  Hourglass,
  PauseCircle,
  XCircle,
} from "lucide-react";

export const STATUS_CONFIG = {
  verified: {
    key: "verified",
    label: "Verified",
    tone: "ok",
    Icon: CheckCircle2,
    liveDot: true,
    meaning: "Licence is valid",
  },
  expiring: {
    key: "expiring",
    label: "Expiring soon",
    tone: "expire",
    Icon: Clock,
    liveDot: false,
    meaning: "Expiry is approaching",
  },
  expired: {
    key: "expired",
    label: "Expired",
    tone: "bad",
    Icon: AlertCircle,
    liveDot: false,
    meaning: "Expiry date has passed",
  },
  suspended: {
    key: "suspended",
    label: "Suspended",
    tone: "warn",
    Icon: PauseCircle,
    liveDot: false,
    meaning: "Suspended by registry reviewer",
  },
  revoked: {
    key: "revoked",
    label: "Revoked",
    tone: "bad",
    Icon: XCircle,
    liveDot: false,
    meaning: "Revoked by registry reviewer",
  },
  pending: {
    key: "pending",
    label: "Pending review",
    tone: "info",
    Icon: Hourglass,
    liveDot: false,
    meaning: "Waiting for a reviewer",
  },
  corrections_requested: {
    key: "corrections_requested",
    label: "Needs corrections",
    tone: "warn",
    Icon: AlertCircle,
    liveDot: false,
    meaning: "Reviewer requested updates to flagged fields",
  },
  rejected: {
    key: "rejected",
    label: "Rejected",
    tone: "bad",
    Icon: XCircle,
    liveDot: false,
    meaning: "Reviewer rejected; fix and resubmit",
  },
  flagged: {
    key: "flagged",
    label: "Flagged",
    tone: "warn",
    Icon: Flag,
    liveDot: false,
    meaning: "Flagged for further review",
  },
  confirmed: {
    key: "confirmed",
    label: "Confirmed",
    tone: "ok",
    Icon: CheckCircle2,
    liveDot: true,
    meaning: "Employment confirmed",
  },
  active: {
    key: "active",
    label: "Active",
    tone: "ok",
    Icon: CheckCircle2,
    liveDot: true,
    meaning: "Account enabled",
  },
  disabled: {
    key: "disabled",
    label: "Disabled",
    tone: "neutral",
    Icon: PauseCircle,
    liveDot: false,
    meaning: "Account disabled",
  },
  not_public: {
    key: "not_public",
    label: "Not publicly verifiable",
    tone: "warn",
    Icon: AlertCircle,
    liveDot: false,
    meaning: "Record exists but is not public",
  },
};

export function normalizeStatus(raw) {
  const value = String(raw || "").trim().toLowerCase();
  if (!value) return "pending";
  if (["verified", "licensed", "approved", "active", "valid", "green"].includes(value)) {
    return "verified";
  }
  if (value.includes("expiring") || value === "yellow") return "expiring";
  if (value === "expired") return "expired";
  if (value === "suspended") return "suspended";
  if (value === "revoked") return "revoked";
  if (value === "corrections_requested" || value === "needs corrections") return "corrections_requested";
  if (value === "rejected") return "rejected";
  if (value === "flagged") return "flagged";
  if (value === "confirmed") return "confirmed";
  if (value === "disabled") return "disabled";
  if (value.includes("pending") || value === "grey" || value === "gray") return "pending";
  return "pending";
}

export function getStatusMeta(raw) {
  const key = normalizeStatus(raw);
  return STATUS_CONFIG[key] || STATUS_CONFIG.pending;
}

/**
 * Public verify page only exposes Verified, Suspended, or Expired.
 * Pending, rejected, or revoked records must not be disclosed publicly.
 */
export function getPublicVerifyStatus(
  rawLicenceStatus,
  rawRecordStatus,
  rawPublicState,
) {
  const publicState = String(rawPublicState || "").trim().toLowerCase();
  if (publicState === "valid") return STATUS_CONFIG.verified;
  if (publicState === "expiring") return STATUS_CONFIG.expiring;
  if (publicState === "expired") return STATUS_CONFIG.expired;
  if (publicState === "not_public") return STATUS_CONFIG.not_public;

  const hasLicenceStatus =
    rawLicenceStatus !== undefined &&
    rawLicenceStatus !== null &&
    String(rawLicenceStatus).trim() !== "";
  const hasRecordStatus =
    rawRecordStatus !== undefined &&
    rawRecordStatus !== null &&
    String(rawRecordStatus).trim() !== "";
  if (!hasLicenceStatus && !hasRecordStatus) return null;

  const recordKey = hasRecordStatus ? normalizeStatus(rawRecordStatus) : null;
  const licenceKey = hasLicenceStatus ? normalizeStatus(rawLicenceStatus) : null;

  const nonPublicStatuses = ["pending", "rejected", "revoked", "flagged", "corrections_requested"];
  if (recordKey && nonPublicStatuses.includes(recordKey)) {
    return null;
  }
  if (licenceKey && nonPublicStatuses.includes(licenceKey)) {
    return null;
  }
  if (licenceKey === "suspended" || recordKey === "suspended") {
    return STATUS_CONFIG.suspended;
  }
  if (licenceKey === "expired" || recordKey === "expired") {
    return STATUS_CONFIG.expired;
  }
  if (licenceKey === "verified" || licenceKey === "expiring" || recordKey === "verified") {
    return STATUS_CONFIG.verified;
  }
  return null;
}
