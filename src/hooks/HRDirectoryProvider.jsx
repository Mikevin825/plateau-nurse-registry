import { useEffect, useState } from "react";
import { getHRNurses } from "../apiService";
import useAuthUser from "./useAuthUser";
import HRDirectoryContext from "./HRDirectoryContext";

function displayLicence(value) {
  const map = {
    Licensed: "Active",
    "Expiring soon": "Expiring Soon",
    Pending: "Pending",
    Rejected: "Rejected",
    Suspended: "Suspended",
    Revoked: "Revoked",
    Flagged: "Flagged",
    Expired: "Expired",
  };
  return map[value] || value || "Pending";
}

function normalizeDirectoryRows(payload) {
  const rows = Array.isArray(payload)
    ? payload
    : Array.isArray(payload?.results)
      ? payload.results
      : Array.isArray(payload?.nurses)
        ? payload.nurses
        : null;

  if (!rows) {
    throw new Error("The registry returned an unexpected nurse directory response.");
  }

  return rows.map((row) => {
    const name =
      row.full_name ||
      [row.first_name, row.last_name].filter(Boolean).join(" ") ||
      "Nurse record";
    const licenceStatus = displayLicence(row.licence_status);

    return {
      ...row,
      name,
      initials: name
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0])
        .join("")
        .toUpperCase(),
      nannmId: row.nanm_id || `REQ-${row.id}`,
      licenceStatus,
      status: licenceStatus,
      expiry: row.licence_expiry,
      photoUrl: row.photo_url || row.photo || "",
      employment:
        row.employment_status ||
        (row.employment_confirmed
          ? "Confirmed"
          : row.employer_rejected_at
            ? "Rejected"
            : "Pending"),
      employmentRejectionReason: row.employer_rejection_reason || "",
    };
  });
}

export default function HRDirectoryProvider({ children }) {
  const user = useAuthUser();
  const [nurses, setNurses] = useState([]);
  const [token] = useState(() => localStorage.getItem("token"));
  const [loading, setLoading] = useState(Boolean(token));
  const [error, setError] = useState("");
  const [loadAttempt, setLoadAttempt] = useState(0);
  const employers = user?.employers || [];

  useEffect(() => {
    if (!token) return undefined;
    let active = true;
    getHRNurses(token)
      .then((payload) => {
        if (!active) return;
        setNurses(normalizeDirectoryRows(payload));
        setError("");
      })
      .catch((err) => {
        if (active) setError(err.message || "Could not load hospital nurses.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [loadAttempt, token]);

  function retry() {
    setError("");
    setLoading(true);
    setLoadAttempt((attempt) => attempt + 1);
  }

  return (
    <HRDirectoryContext.Provider
    value={{ nurses, employers, loading, error, setNurses, token, retry }}
    >
      {children}
    </HRDirectoryContext.Provider>
  );
}
