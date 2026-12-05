import { RefreshCw } from "lucide-react";
import { Button } from "../ui";

export default function HRDirectoryError({ message, onRetry }) {
  if (!message) return null;

  return (
    <div
      className="pnr-alert tone-bad"
      role="alert"
      style={{ alignItems: "center", justifyContent: "space-between", flexWrap: "wrap" }}
    >
      <span>{message}</span>
      <Button
        variant="secondary"
        size="compact"
        onClick={onRetry}
        aria-label="Retry loading hospital nurses"
      >
        <RefreshCw size={15} strokeWidth={1.75} aria-hidden="true" />
        Retry
      </Button>
    </div>
  );
}
