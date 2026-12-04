import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { changePassword, getCurrentUser } from "../apiService";
import { AppHeader, Button, Card, Input, useToast } from "../components/ui";

export default function AccountSecurity() {
  const token = localStorage.getItem("token");
  const { showToast } = useToast();
  const [backPath, setBackPath] = useState("/nurse/dashboard");
  const [form, setForm] = useState({ current_password: "", new_password: "", confirm: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    getCurrentUser(token)
      .then((user) => {
        if (!active) return;
        if (user.role === "hr") setBackPath("/hr/settings");
        else if (["super_admin", "supervisor"].includes(user.role)) setBackPath("/admin/dashboard");
        else setBackPath("/nurse/profile");
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [token]);

  async function submit(event) {
    event.preventDefault();
    setError("");
    if (form.new_password !== form.confirm) {
      setError("New passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      const result = await changePassword(
        { current_password: form.current_password, new_password: form.new_password },
        token,
      );
      setForm({ current_password: "", new_password: "", confirm: "" });
      showToast(result?.detail || "Password updated.");
    } catch (err) {
      setError(err.message || "Could not update password.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="pnr-plain-page">
      <AppHeader
        brandTo={backPath}
        statusLabel="ACCOUNT SECURITY"
        cta={{ label: "Back to portal", to: backPath }}
      />

      <main className="pnr-main pnr-shell-narrow">
        <div className="pnr-stack-lg">
          <div className="pnr-stack-sm">
            <div>
              <Button to={backPath} variant="ghost" size="compact">
                <ArrowLeft size={16} strokeWidth={1.75} aria-hidden="true" />
                Back
              </Button>
            </div>
            <h1 className="pnr-title">Account security</h1>
            <p className="pnr-lead">
              Update the password for your registry account.
            </p>
          </div>

          <Card>
            <form onSubmit={submit} className="pnr-stack-md">
              <Input
                id="sec-current-password"
                label="Current password"
                type="password"
                autoComplete="current-password"
                value={form.current_password}
                onChange={(e) => setForm((v) => ({ ...v, current_password: e.target.value }))}
                required
              />
              <Input
                id="sec-new-password"
                label="New password"
                type="password"
                minLength={8}
                autoComplete="new-password"
                helper="At least 8 characters."
                value={form.new_password}
                onChange={(e) => setForm((v) => ({ ...v, new_password: e.target.value }))}
                required
              />
              <Input
                id="sec-confirm-password"
                label="Confirm new password"
                type="password"
                minLength={8}
                autoComplete="new-password"
                value={form.confirm}
                onChange={(e) => setForm((v) => ({ ...v, confirm: e.target.value }))}
                error={error}
                required
              />
              <Button type="submit" fullWidth loading={busy}>
                {busy ? "Updating…" : "Update password"}
              </Button>
            </form>
          </Card>
        </div>
      </main>
    </div>
  );
}
