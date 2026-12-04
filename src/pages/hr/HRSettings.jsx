import { useEffect, useState } from "react";
import { changePassword, getCurrentUser } from "../../apiService";
import { Button, Card, Input, PageSkeleton, useToast } from "../../components/ui";

export default function HRSettings() {
  const token = localStorage.getItem("token");
  const { showToast } = useToast();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [passwords, setPasswords] = useState({ current_password: "", new_password: "", confirm: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    getCurrentUser(token)
      .then((value) => {
        if (active) setUser(value);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token]);

  async function submit(event) {
    event.preventDefault();
    setError("");
    if (passwords.new_password !== passwords.confirm) {
      setError("New passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      const result = await changePassword(
        { current_password: passwords.current_password, new_password: passwords.new_password },
        token,
      );
      setPasswords({ current_password: "", new_password: "", confirm: "" });
      showToast(result?.detail || "Password updated.");
    } catch (err) {
      setError(err.message || "Password could not be updated.");
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <PageSkeleton cards={2} />;

  const employers = user?.employers || [];

  return (
    <div className="pnr-stack-lg" style={{ maxWidth: 720, marginInline: "auto" }}>
      <header className="pnr-stack-sm">
        <span className="pnr-mono-label is-positive">ACCOUNT</span>
        <h1 className="pnr-title">
          Hospital <span className="pnr-serif-accent">settings.</span>
        </h1>
        <p className="pnr-lead">
          Review your HR account details and update your password.
        </p>
      </header>

      <Card className="pnr-stack-md">
        <h2 style={{ margin: 0, fontSize: "1.25rem", fontWeight: 600 }}>HR account</h2>

        {user ? (
          <dl style={{ margin: 0, display: "grid", gap: "var(--space-3)", fontSize: "0.9375rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", paddingBottom: 10, borderBottom: "1px solid var(--line)" }}>
              <dt style={{ color: "var(--ink-62)" }}>Account name</dt>
              <dd style={{ margin: 0, fontWeight: 500 }}>
                {[user.first_name, user.last_name].filter(Boolean).join(" ") || "Not recorded"}
              </dd>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", paddingBottom: 10, borderBottom: "1px solid var(--line)" }}>
              <dt style={{ color: "var(--ink-62)" }}>Email</dt>
              <dd style={{ margin: 0, fontWeight: 500 }}>{user.email}</dd>
            </div>
            {employers.map((employer) => (
              <div key={employer.id} style={{ display: "flex", justifyContent: "space-between", paddingBottom: 10, borderBottom: "1px solid var(--line)" }}>
                <dt style={{ color: "var(--ink-62)" }}>Assigned institution</dt>
                <dd style={{ margin: 0, fontWeight: 500 }}>
                  {employer.name}
                  {employer.lga ? ` · ${employer.lga}` : ""}
                </dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="pnr-helper">Account details unavailable.</p>
        )}

        <p className="pnr-helper">
          Institution assignments are managed by NANNM registry administrators.
        </p>
      </Card>

      <Card className="pnr-stack-md">
        <h2 style={{ margin: 0, fontSize: "1.25rem", fontWeight: 600 }}>Update password</h2>

        <form onSubmit={submit} className="pnr-stack-md">
          <Input
            id="hr-cur-pw"
            label="Current password"
            type="password"
            autoComplete="current-password"
            value={passwords.current_password}
            onChange={(e) => setPasswords((p) => ({ ...p, current_password: e.target.value }))}
            required
          />
          <Input
            id="hr-new-pw"
            label="New password"
            type="password"
            minLength={8}
            autoComplete="new-password"
            helper="At least 8 characters."
            value={passwords.new_password}
            onChange={(e) => setPasswords((p) => ({ ...p, new_password: e.target.value }))}
            required
          />
          <Input
            id="hr-conf-pw"
            label="Confirm new password"
            type="password"
            minLength={8}
            autoComplete="new-password"
            value={passwords.confirm}
            onChange={(e) => setPasswords((p) => ({ ...p, confirm: e.target.value }))}
            error={error}
            required
          />
          <div>
            <Button type="submit" loading={busy}>
              {busy ? "Updating…" : "Update password"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
