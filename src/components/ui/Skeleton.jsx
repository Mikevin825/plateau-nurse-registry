export function Skeleton({ width = "100%", height = 18, radius = 10, style = {} }) {
  return (
    <div
      className="pnr-skeleton"
      aria-hidden="true"
      style={{ width, height, borderRadius: radius, ...style }}
    />
  );
}

export function PageSkeleton({ cards = 3 }) {
  return (
    <div style={{ display: "grid", gap: "var(--space-6)" }} aria-busy="true" aria-label="Loading content">
      <div style={{ display: "grid", gap: "var(--space-3)" }}>
        <Skeleton width="180px" height={14} />
        <Skeleton width="min(420px, 85%)" height={36} />
        <Skeleton width="min(320px, 70%)" height={18} />
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
          gap: "var(--space-4)",
        }}
      >
        {Array.from({ length: cards }).map((_, idx) => (
          <div key={idx} className="pnr-card" style={{ display: "grid", gap: 12 }}>
            <Skeleton width="45%" height={12} />
            <Skeleton width="35%" height={34} />
            <Skeleton width="70%" height={14} />
          </div>
        ))}
      </div>
    </div>
  );
}

export default Skeleton;
