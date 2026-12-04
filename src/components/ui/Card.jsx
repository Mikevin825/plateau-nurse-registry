export default function Card({
  children,
  soft = false,
  as: Component = "section",
  className = "",
  ...rest
}) {
  return (
    <Component
      className={`pnr-card ${soft ? "pnr-card-soft" : ""} ${className}`}
      {...rest}
    >
      {children}
    </Component>
  );
}
