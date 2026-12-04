import Button from "./Button";

export default function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionTo,
  onAction,
}) {
  return (
    <div className="pnr-card pnr-empty">
      {Icon && (
        <div className="pnr-empty-icon" aria-hidden="true">
          <Icon size={24} strokeWidth={1.75} />
        </div>
      )}
      <div style={{ maxWidth: "42ch" }}>
        <h3 style={{ margin: 0, fontSize: "1.125rem", fontWeight: 600, letterSpacing: "-0.02em" }}>
          {title}
        </h3>
        {description && (
          <p className="pnr-helper" style={{ marginTop: 6, fontSize: "0.9375rem" }}>
            {description}
          </p>
        )}
      </div>
      {actionLabel && (actionTo || onAction) && (
        <Button
          variant="secondary"
          size="compact"
          to={actionTo}
          onClick={onAction}
        >
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
