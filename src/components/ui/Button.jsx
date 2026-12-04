import { useRef } from "react";
import { Link } from "react-router-dom";
import RollText from "./RollText";

export default function Button({
  children,
  variant = "primary",
  size = "default",
  fullWidth = false,
  positiveDot = false,
  loading = false,
  disabled = false,
  magnetic = false,
  to,
  href,
  type = "button",
  className = "",
  onClick,
  ...rest
}) {
  const ref = useRef(null);
  const isDisabled = disabled || loading;

  const classes = [
    "pnr-btn",
    `pnr-btn-${variant}`,
    size === "compact" ? "pnr-btn-compact" : "",
    fullWidth ? "pnr-btn-full" : "",
    !isDisabled ? "pnr-roll-trigger" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  function handleMouseMove(event) {
    if (!magnetic || isDisabled || !ref.current) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia?.("(hover: hover) and (pointer: fine)").matches) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = ((event.clientX - rect.left) / rect.width - 0.5) * rect.width * 0.22;
    const dy = ((event.clientY - rect.top) / rect.height - 0.5) * rect.height * 0.3;
    ref.current.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
  }

  function handleMouseLeave() {
    if (!ref.current) return;
    ref.current.style.transform = "";
  }

  const content = (
    <>
      {loading && <span className="pnr-spinner" aria-hidden="true" />}
      {!loading && positiveDot && (
        <span className="pnr-btn-dot" aria-hidden="true" />
      )}
      {loading ? (
        <span>{children}</span>
      ) : (
        <RollText>{children}</RollText>
      )}
    </>
  );

  if (to && !isDisabled) {
    return (
      <Link
        ref={ref}
        to={to}
        className={classes}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        {...rest}
      >
        {content}
      </Link>
    );
  }

  if (href && !isDisabled) {
    return (
      <a
        ref={ref}
        href={href}
        className={classes}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        {...rest}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      ref={ref}
      type={type}
      className={classes}
      disabled={isDisabled}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      {...rest}
    >
      {content}
    </button>
  );
}
