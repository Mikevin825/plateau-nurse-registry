import { useContext } from "react";
import AdminSummaryContext from "./AdminSummaryContext";

export default function useAdminSummary() {
  const summary = useContext(AdminSummaryContext);
  if (!summary) {
    throw new Error("useAdminSummary must be used within AdminSummaryProvider.");
  }
  return summary;
}
