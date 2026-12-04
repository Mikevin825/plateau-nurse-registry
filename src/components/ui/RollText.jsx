export default function RollText({ children, className = "" }) {
  return (
    <span className={`pnr-roll ${className}`}>
      <span className="pnr-roll-track">
        <span className="pnr-roll-copy">{children}</span>
        <span className="pnr-roll-copy pnr-roll-clone" aria-hidden="true">
          {children}
        </span>
      </span>
    </span>
  );
}
