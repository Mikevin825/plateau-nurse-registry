import { getStatusMeta } from "../../lib/status";

export default function StatusBadge({
  status,
  labelOverride,
  showLiveDot,
  className = "",
}) {
  const meta = getStatusMeta(status);
  const Icon = meta.Icon;
  const label = labelOverride || meta.label;
  const hasDot = showLiveDot ?? meta.liveDot;

  return (
    <span className={`pnr-status-badge tone-${meta.tone} ${className}`}>
      {hasDot ? (
        <span className="pnr-status-dot" aria-hidden="true" />
      ) : (
        <Icon size={15} strokeWidth={1.9} aria-hidden="true" />
      )}
      <span>{label}</span>
    </span>
  );
}
