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
      showToast("error", "Backup Failed", err.message || "Failed to start backup.");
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
      showToast("error", "Download Failed", err.message || "Failed to download backup.");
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
    <main className="pnr-main">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Backup Data</h1>
        <p className="text-muted-foreground mt-1">
          Create a downloadable ZIP of registry records and uploaded media for
          disaster recovery or migration.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-4 p-4 rounded bg-error/10 text-error text-sm"
        >
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 max-w-2xl">
        <section className="p-5 rounded border border-border bg-surface">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 mt-0.5 text-primary" />
            <div>
              <h2 className="font-semibold">What's included</h2>
              <ul className="mt-2 text-sm text-muted-foreground space-y-1">
                <li className="flex items-center gap-2">
                  <Database className="w-4 h-4" /> Registry database records
                </li>
                <li className="flex items-center gap-2">
                  <FileArchive className="w-4 h-4" /> Nurse photos and licence
                  documents
                </li>
                <li className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4" /> Backup manifest
                </li>
              </ul>
            </div>
          </div>
        </section>

        {!backupId && (
          <Button
            onClick={triggerBackup}
            disabled={isStarting}
            fullWidth
            aria-busy={isStarting}
          >
            {isStarting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Starting backup…
              </>
            ) : (
              <>
                <FileArchive className="mr-2 h-4 w-4" />
                Create Backup
              </>
            )}
          </Button>
        )}

        {backupId && (
          <section className="p-5 rounded border border-border bg-surface">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm text-muted-foreground">Status</p>
                <p className="font-medium">
                  {STATUS_LABELS[status] || status || "Queued"}
                </p>
              </div>
              {working && (
                <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
              )}
              {ready && (
                <span className="text-xs rounded-full bg-success/10 text-success px-3 py-1">
                  {formatSize(size)}
                </span>
              )}
            </div>

            {working && (
              <>
                <div
                  className="mt-4 h-2 w-full overflow-hidden rounded-full bg-muted"
                  role="progressbar"
                  aria-label="Backup progress"
                >
                  <div className="h-full w-1/2 animate-pulse rounded-full bg-primary" />
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  This may take a few minutes. You can leave this page open.
                </p>
              </>
            )}

            {ready && (
              <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                <Button
                  onClick={handleDownload}
                  disabled={isDownloading}
                  aria-busy={isDownloading}
                >
                  {isDownloading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Preparing download…
                    </>
                  ) : (
                    <>
                      <CloudDownload className="mr-2 h-4 w-4" />
                      Download Backup ZIP
                    </>
                  )}
                </Button>
                <Button variant="secondary" onClick={reset}>
                  Create another backup
                </Button>
              </div>
            )}

            {status === "failed" && (
              <Button variant="secondary" className="mt-4" onClick={reset}>
                Try again
              </Button>
            )}
          </section>
        )}

        <p className="text-xs text-muted-foreground">
          Backups are private. Only Super Admins can create and download them.
          Generated files are kept on the server for a short time and then
          cleaned up automatically.
        </p>
      </div>
    </main>
  );
}

export default AdminBackup;
