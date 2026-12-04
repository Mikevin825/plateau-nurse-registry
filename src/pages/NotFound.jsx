import { FileQuestion } from "lucide-react";
import { AppHeader, EmptyState } from "../components/ui";

export default function NotFound() {
  return (
    <div className="pnr-plain-page">
      <AppHeader
        brandTo="/"
        links={[
          { label: "Verify a nurse", to: "/verify" },
          { label: "Nurse sign in", to: "/nurse/login" },
          { label: "Hospital HR", to: "/hospital/login" },
        ]}
        cta={{ label: "Verify a nurse", to: "/verify" }}
      />
      <main className="pnr-main pnr-shell-narrow">
        <EmptyState
          icon={FileQuestion}
          title="Page not found"
          description="The page you requested does not exist or may have moved."
          actionLabel="Return home"
          actionTo="/"
        />
      </main>
    </div>
  );
}
