import { useEffect, useId, useRef, useState } from "react";
import { AlertCircle, Camera, FileText, RefreshCw, Upload } from "lucide-react";
import { compressImageFile } from "../../lib/format";
import Button from "./Button";

export default function FileUpload({
  id,
  name,
  label,
  accept,
  capture,
  file,
  onChange,
  helper = "PDF, JPG or PNG up to 10 MB",
  error,
  required = false,
  buttonLabel = "Choose file",
  cameraLabel = "Take photo",
  showCameraOption = false,
}) {
  const autoId = useId();
  const inputId = id || autoId;
  const galleryRef = useRef(null);
  const cameraRef = useRef(null);
  const [previewState, setPreviewState] = useState({ file: null, url: "" });
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (!file || !file.type?.startsWith("image/")) {
      return undefined;
    }
    const url = URL.createObjectURL(file);
    let active = true;
    Promise.resolve().then(() => {
      if (active) setPreviewState({ file, url });
    });
    return () => {
      active = false;
      URL.revokeObjectURL(url);
    };
  }, [file]);

  const previewUrl =
    file && file.type?.startsWith("image/") && previewState.file === file
      ? previewState.url
      : "";

  async function handlePicked(event) {
    const picked = event.target.files?.[0] || null;
    if (!picked) {
      onChange?.(null);
      return;
    }
    setProcessing(true);
    try {
      const processed = await compressImageFile(picked);
      onChange?.(processed);
    } finally {
      setProcessing(false);
    }
  }

  return (
    <div className="pnr-field">
      <label htmlFor={inputId} className="pnr-label">
        <span>{label}</span>
      </label>

      <input
        ref={galleryRef}
        id={inputId}
        name={name}
        type="file"
        accept={accept}
        capture={!showCameraOption ? capture : undefined}
        required={required && !file}
        onChange={handlePicked}
        className="sr-only"
      />

      {showCameraOption && (
        <input
          ref={cameraRef}
          type="file"
          accept={accept || "image/*"}
          capture={capture || "environment"}
          onChange={handlePicked}
          className="sr-only"
          tabIndex={-1}
          aria-hidden="true"
        />
      )}

      {file ? (
        <div className="pnr-upload-preview">
          {previewUrl ? (
            <img
              src={previewUrl}
              alt={`${label} preview`}
              className="pnr-upload-thumb"
            />
          ) : (
            <div className="pnr-upload-icon-wrap" aria-hidden="true">
              <FileText size={20} strokeWidth={1.75} />
            </div>
          )}

          <div style={{ flex: 1, minWidth: 0, textAlign: "left" }}>
            <div
              style={{
                fontWeight: 500,
                fontSize: "0.9375rem",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {file.name}
            </div>
            <div className="pnr-helper">
              {(file.size / (1024 * 1024)).toFixed(2)} MB
            </div>
          </div>

          <Button
            variant="secondary"
            size="compact"
            onClick={() => galleryRef.current?.click()}
            disabled={processing}
          >
            <RefreshCw size={15} strokeWidth={1.75} aria-hidden="true" />
            Replace
          </Button>
        </div>
      ) : (
        <div className={`pnr-upload-zone ${error ? "has-error" : ""}`}>
          <div className="pnr-upload-icon-wrap" aria-hidden="true">
            <Upload size={20} strokeWidth={1.75} />
          </div>
          <div>
            <div style={{ fontWeight: 500, fontSize: "0.9375rem" }}>
              {processing ? "Preparing image…" : label}
            </div>
            <p className="pnr-helper" style={{ marginTop: 4 }}>
              {helper}
            </p>
          </div>
          <div className="pnr-upload-actions">
            {showCameraOption && (
              <Button
                variant="secondary"
                size="compact"
                onClick={() => cameraRef.current?.click()}
                disabled={processing}
              >
                <Camera size={16} strokeWidth={1.75} aria-hidden="true" />
                {cameraLabel}
              </Button>
            )}
            <Button
              variant="secondary"
              size="compact"
              onClick={() => galleryRef.current?.click()}
              disabled={processing}
            >
              {buttonLabel}
            </Button>
          </div>
        </div>
      )}

      {error && (
        <p className="pnr-field-error" role="alert">
          <AlertCircle size={15} strokeWidth={1.9} aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}
