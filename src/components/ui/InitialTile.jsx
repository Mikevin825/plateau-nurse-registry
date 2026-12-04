import { formatInitials } from "../../lib/format";

// Allowed gradients per DESIGN.md (never coral, orange, red, or yellow)
const TILE_GRADIENTS = [
  "linear-gradient(180deg, #9B6BFF 0%, #5C33E6 100%)", // violet
  "linear-gradient(180deg, #4CC3FF 0%, #138CE6 100%)", // sky
  "linear-gradient(180deg, #35DCCB 0%, #0EA898 100%)", // teal
  "linear-gradient(180deg, #FF86CF 0%, #E8449F 100%)", // pink
  "linear-gradient(180deg, #4BE07A 0%, #17A84A 100%)", // green
];

function hashName(name) {
  const value = String(name || "PNR");
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
  }
  return hash % TILE_GRADIENTS.length;
}

export default function InitialTile({
  name = "PNR",
  label,
  size = 40,
  className = "",
}) {
  const text = label || formatInitials(name).slice(0, size <= 28 ? 1 : 2);
  const radius = Math.round(size * 0.28);
  const fontSize = Math.max(12, Math.round(size * 0.44));
  const background = TILE_GRADIENTS[hashName(name)];

  return (
    <span
      className={`pnr-initial-tile ${className}`}
      aria-hidden="true"
      style={{
        width: size,
        height: size,
        borderRadius: radius,
        fontSize,
        background,
      }}
    >
      {text}
    </span>
  );
}
