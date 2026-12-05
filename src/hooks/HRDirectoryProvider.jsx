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

export default function HRDirectoryProvider({ children }) {
  const user = useAuthUser();
  const [nurses, setNurses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [token] = useState(() => localStorage.getItem("token"));
  const employers = user?.employers || [];

  useEffect(() => {
    if (loaded || !token) return undefined;
    let active = true;
    getHRNurses(token)
      .then((rows) => {
        if (!active) return;
        setNurses(
          rows.map((row) => ({
            ...row,
            name: row.full_name,
            initials: row.full_name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase(),
            nannmId: row.nanm_id || `REQ-${row.id}`,
            licenceStatus: displayLicence(row.licence_status),
            status: displayLicence(row.licence_status),
            expiry: row.licence_expiry,
            photoUrl: row.photo_url || row.photo || "",
            employment: row.employment_confirmed ? "Confirmed" : "Pending",
          })),
        );
        setError("");
        setLoaded(true);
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
  }, [loaded, token]);

  return (
    <HRDirectoryContext.Provider
      value={{ nurses, employers, loading, error, setNurses, token }}
    >
      {children}
    </HRDirectoryContext.Provider>
  );
}
