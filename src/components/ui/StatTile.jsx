import { Link } from "react-router-dom";

export default function StatTile({
  label,
  value,
  caption,
  to,
  onClick,
  positive = true,
  className = "",
}) {
  const content = (
    <>
      <span className={`pnr-mono-label ${positive ? "is-positive" : ""}`}>
        {label}
      </span>
      <strong className="pnr-stat-value">{value}</strong>
      {caption && <span className="pnr-stat-caption">{caption}</span>}
    </>
  );

  if (to) {
    return (
      <Link to={to} className={`pnr-stat-tile ${className}`}>
        {content}
      </Link>
    );
  }

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={`pnr-stat-tile ${className}`}>
        {content}
      </button>
    );
  }

  return <article className={`pnr-stat-tile ${className}`}>{content}</article>;
}
