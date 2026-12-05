import { useEffect, useState } from "react";
import { getAdminSummary } from "../apiService";
import AdminSummaryContext from "./AdminSummaryContext";

export default function AdminSummaryProvider({ children }) {
  const [token] = useState(() => localStorage.getItem("token"));
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(Boolean(token));
  const [loadAttempt, setLoadAttempt] = useState(0);

  useEffect(() => {
    if (!token) return undefined;
    let active = true;
    getAdminSummary(token)
      .then((data) => {
        if (!active) return;
        setSummary(data);
        setError("");
      })
      .catch((err) => {
        if (active) setError(err.message || "Could not load registry summary.");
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
    <AdminSummaryContext.Provider value={{ summary, error, loading, retry }}>
      {children}
    </AdminSummaryContext.Provider>
  );
}
