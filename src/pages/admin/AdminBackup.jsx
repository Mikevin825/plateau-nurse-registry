import { useEffect, useState } from "react";
import { useToast } from "../../components/ui";
import { initiateBackup, checkBackupStatus, downloadBackup } from "../../apiService";
import { CloudDownload, Loader2 } from "lucide-react";
import Button from "../../components/ui/Button";
import useTitle from "../../hooks/useTitle";

function AdminBackup() {
  const { showToast } = useToast();
  const [backupId, setBackupId] = useState(null);
  const [status, setStatus] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [backupReady, setBackupReady] = useState(false);
  const [canDownload, setCanDownload] = useState(false);
  const [error, setError] = useState(null);

  const triggerBackup = async () => {
    setIsGenerating(true);
    setError(null);
    try {
      const response = await initiateBackup();
      setBackupId(response.id);
      setStatus(response.status);
      setBackupReady(false);
      setCanDownload(false);
    } catch (err) {
      setError(err.message || "Failed to initiate backup");
      showToast("error", "Backup Failed", err.message || "Failed to initiate backup");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = async () => {
    if (!backupId || !canDownload) return;
    setIsGenerating(true);
    try {
      const blob = await downloadBackup(backupId);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `nurse-registry-backup-${new Date().toISOString().split("T")[0]}.zip`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      showToast("success", "Backup Downloaded", "Your backup has been downloaded");
    } catch (err) {
      setError(err.message || "Failed to download backup");
      showToast("error", "Download Failed", err.message || "Failed to download backup");
    } finally {
      setIsGenerating(false);
    }
  };

  useEffect(() => {
    if (!backupId) return;
    const interval = setInterval(async () => {
      try {
        const response = await checkBackupStatus(backupId);
        setStatus(response.status);

        if (response.status === "completed") {
          setBackupReady(true);
          setCanDownload(true);
        } else if (response.status === "failed") {
          setError("Backup generation failed");
        }
      } catch (err) {
        setError(err.message || "Failed to check backup status");
      }
    }, 3000);
    return () => clearInterval(interval);
  }, [backupId]);

  useTitle("Backup Data");

  if (isGenerating && !backupId) {
    return (
      <main className="pnr-main">
        <div className="pnr-flex">
          <Loader2 className="w-6 h-6 mx-auto" />
          <span className="ml-2">Generating backup...</span>
        </div>
      </main>
    );
  }

  if (backupId && !backupReady) {
    return (
      <main className="pnr-main">
        <h1 className="text-2xl font-bold mb-6">Backup in Progress</h1>
        <p>Your data backup is being generated. This may take a few minutes.</p>
        <div className="mt-4">
          <span className="font-medium">Status: {status || "pending"}</span>
        </div>
      </main>
    );
  }

  if (backupReady && !canDownload) {
    return (
      <main className="pnr-main">
        <h1 className="text-2xl font-bold mb-6">Backup Ready</h1>
        <p>Your backup has been generated and is ready for download.</p>
        <Button onClick={handleDownload} disabled={!canDownload}>
          <CloudDownload className="mr-2" /> Download Backup
        </Button>
      </main>
    );
  }

  return (
    <main className="pnr-main">
      <h1 className="text-2xl font-bold mb-6">Backup Data</h1>
      <p className="text-muted-foreground mb-6">
        Create a backup of the registry data for disaster recovery or migration.
      </p>

      {error && (
        <div className="mb-4 p-4 rounded bg-error/10 text-error text-sm">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 max-w-2xl">
        {!backupId && !isGenerating && (
          <Button onClick={triggerBackup} fullWidth>
            <Loader2 className="mr-2" /> Create Backup
          </Button>
        )}

        {backupId && isGenerating && (
          <Button fullWidth disabled>
            <Loader2 className="mr-2" /> Generating backup...
          </Button>
        )}

        {backupId && !backupReady && (
          <div className="p-4 rounded bg-muted/50">
            <p className="text-sm font-medium">Status: {status || "pending"}</p>
            <p className="text-xs text-muted-foreground">
              Backup ID: {backupId}
            </p>
          </div>
        )}

        {backupReady && (
          <Button onClick={handleDownload} fullWidth disabled={!canDownload}>
            <CloudDownload className="mr-2" /> Download Backup
          </Button>
        )}

        {canDownload && (
          <p className="text-sm text-muted-foreground mt-2">
            Click below to download your backup file.
          </p>
        )}
      </div>
    </main>
  );
}

export default AdminBackup;