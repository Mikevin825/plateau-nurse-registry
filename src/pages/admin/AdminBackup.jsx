import { useEffect, useRef, useState } from "react";
import { useToast } from "../../components/ui";
import {
  initiateBackup,
  checkBackupStatus,
  downloadBackup,
} from "../../apiService";
import {
  CloudDownload,
  Database,
  FileArchive,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import useTitle from "../../hooks/useTitle";

const getToken = () => localStorage.getItem("token");

const STATUS_LABELS = {
  pending: "Queued",
  running: "Generating backup",
  completed: "Ready to download",
  failed: "Backup failed",
};

function formatSize(bytes) {
  if (!bytes) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${value.toFixed(unit === 0 ? 0 : 1)} ${units[unit]}`;
}

function AdminBackup() {
  const { showToast } = useToast();
  const [backupId, setBackupId] = useState(null);
  const [status, setStatus] = useState(null);
  const [size, setSize] = useState(0);
  const [isStarting, setIsStarting] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [error, setError] = useState(null);
  const pollRef = useRef(null);

  const ready = status === "completed";
  const working = status === "pending" || status === "running";

  const stopPolling = () => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  };

  useEffect(() => () => stopPolling(), []);

  const startPolling = (id) => {
    stopPolling();
    pollRef.current = setInterval(async () => {
      try {
        const response = await checkBackupStatus(id, getToken());
        setStatus(response.status);
        setSize(response.size || 0);
        if (response.status === "completed") {
          stopPolling();
          showToast(
            "success",
            "Backup Ready",
            "Your backup is ready to download.",
          );
        } else if (response.status === "failed") {
          stopPolling();
          setError(response.error || "Backup generation failed.");
        }
      } catch (err) {
        stopPolling();
        setError(err.message || "Failed to check backup status.");
      }
    }, 2500);
  };

  const triggerBackup = async () => {
    setIsStarting(true);
    setError(null);
    setStatus("pending");
    setSize(0);
    try {
      const response = await initiateBackup(getToken());
      setBackupId(response.id);
      setStatus(response.status || "pending");
      startPolling(response.id);
    } catch (err) {
      setStatus(null);
      setError(err.message || "Failed to start backup.");
      showToast(
        "error",
        "Backup Failed",
        err.message || "Failed to start backup.",
      );
    } finally {
      setIsStarting(false);
    }
  };

  const handleDownload = async () => {
    if (!backupId || !ready) return;
    setIsDownloading(true);
    try {
      const blob = await downloadBackup(backupId, getToken());
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `nurse-registry-backup-${new Date()
        .toISOString()
        .split("T")[0]}.zip`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      showToast("success", "Backup Downloaded", "The backup ZIP was saved.");
    } catch (err) {
      setError(err.message || "Failed to download backup.");
      showToast(
        "error",
        "Download Failed",
        err.message || "Failed to download backup.",
      );
    } finally {
      setIsDownloading(false);
    }
  };

  const reset = () => {
    stopPolling();
    setBackupId(null);
    setStatus(null);
    setSize(0);
    setError(null);
  };

  useTitle("Backup Data");

  return (
    <div className="pnr-stack-lg">
      <header className="pnr-page-heading">
        <div className="pnr-stack-sm">
          <h1 className="pnr-title">
            Backup <span className="pnr-serif-accent">data.</span>
          </h1>
          <p className="pnr-lead">
            Create a downloadable ZIP of registry records and uploaded media for
            disaster recovery or migration.
          </p>
        </div>
      </header>

      {error && (
        <div className="pnr-alert tone-bad" role="alert">
          <span>{error}</span>
        </div>
      )}

      <div className="pnr-stack-md" style={{ maxWidth: 640 }}>
        <Card className="pnr-stack-md">
          <div style={{ display: "flex", gap: "var(--space-3)" }}>
            <ShieldCheck
              size={20}
              strokeWidth={1.8}
              aria-hidden="true"
              style={{ color: "var(--green-text)", flexShrink: 0, marginTop: 2 }}
            />
            <div className="pnr-stack-sm">
              <span className="pnr-mono-label">WHAT'S INCLUDED</span>
              <ul
                style={{
                  margin: 0,
                  padding: 0,
                  listStyle: "none",
                  display: "grid",
                  gap: 8,
                  fontSize: "var(--text-sm)",
                  color: "var(--ink-62)",
                }}
              >
                <li
                  style={{ display: "flex", alignItems: "center", gap: 8 }}
                >
                  <Database size={16} strokeWidth={1.8} aria-hidden="true" />
                  Registry database records
                </li>
                <li
                  style={{ display: "flex", alignItems: "center", gap: 8 }}
                >
                  <FileArchive size={16} strokeWidth={1.8} aria-hidden="true" />
                  Nurse photos and licence documents
                </li>
                <li
                  style={{ display: "flex", alignItems: "center", gap: 8 }}
                >
                  <ShieldCheck size={16} strokeWidth={1.8} aria-hidden="true" />
                  Backup manifest
                </li>
              </ul>
            </div>
          </div>

          {!backupId && (
            <Button
              onClick={triggerBackup}
              disabled={isStarting}
              fullWidth
              aria-busy={isStarting}
            >
              {isStarting ? (
                <>
                  <Loader2
                    size={16}
                    strokeWidth={1.8}
                    aria-hidden="true"
                    style={{ animation: "pnrSpin 0.9s linear infinite" }}
                  />
                  Starting backup…
                </>
              ) : (
                <>
                  <FileArchive
                    size={16}
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                  Create backup
                </>
              )}
            </Button>
          )}
        </Card>

        {backupId && (
          <Card className="pnr-stack-md">
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "var(--space-3)",
              }}
            >
              <div className="pnr-stack-sm">
                <span className="pnr-mono-label">STATUS</span>
                <span style={{ fontWeight: 600, color: "var(--ink)" }}>
                  {STATUS_LABELS[status] || status || "Queued"}
                </span>
              </div>
              {working && (
                <Loader2
                  size={20}
                  strokeWidth={1.8}
                  aria-hidden="true"
                  style={{
                    color: "var(--ink-40)",
                    animation: "pnrSpin 0.9s linear infinite",
                  }}
                />
              )}
              {ready && (
                <span className="pnr-status-badge tone-ok">
                  {formatSize(size)}
                </span>
              )}
            </div>

            {working && (
              <div className="pnr-stack-sm">
                <div
                  style={{
                    height: 6,
                    width: "100%",
                    borderRadius: 999,
                    background: "var(--bg-soft)",
                    overflow: "hidden",
                    border: "1px solid var(--line)",
                  }}
                  role="progressbar"
                  aria-label="Backup progress"
                >
                  <div
                    style={{
                      height: "100%",
                      width: "50%",
                      borderRadius: 999,
                      background:
                        "linear-gradient(90deg, var(--green) 25%, var(--green-dot) 50%, var(--green) 75%)",
                      backgroundSize: "200% 100%",
                      animation: "pnrShimmer 1.6s ease-in-out infinite",
                    }}
                  />
                </div>
                <p className="pnr-helper" style={{ margin: 0 }}>
                  This may take a few minutes. You can leave this page open.
                </p>
              </div>
            )}

            {ready && (
              <div className="pnr-registration-actions">
                <Button
                  onClick={handleDownload}
                  disabled={isDownloading}
                  aria-busy={isDownloading}
                >
                  {isDownloading ? (
                    <>
                      <Loader2
                        size={16}
                        strokeWidth={1.8}
                        aria-hidden="true"
                        style={{ animation: "pnrSpin 0.9s linear infinite" }}
                      />
                      Preparing download…
                    </>
                  ) : (
                    <>
                      <CloudDownload
                        size={16}
                        strokeWidth={1.8}
                        aria-hidden="true"
                      />
                      Download backup ZIP
                    </>
                  )}
                </Button>
                <Button variant="secondary" onClick={reset}>
                  Create another backup
                </Button>
              </div>
            )}

            {status === "failed" && (
              <div>
                <Button variant="secondary" onClick={reset}>
                  Try again
                </Button>
              </div>
            )}
          </Card>
        )}

        <p className="pnr-helper" style={{ margin: 0 }}>
          Backups are private. Only Super Admins can create and download them.
          Generated files are kept on the server for a short time and then
          cleaned up automatically.
        </p>
      </div>
    </div>
  );
}

export default AdminBackup;
