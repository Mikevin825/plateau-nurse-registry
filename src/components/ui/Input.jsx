import { useId } from "react";
import { AlertCircle } from "lucide-react";

export function Field({
  id,
  label,
  optional = false,
  helper,
  error,
  children,
  className = "",
}) {
  const autoId = useId();
  const fieldId = id || autoId;
  const helperId = helper ? `${fieldId}-helper` : undefined;
  const errorId = error ? `${fieldId}-error` : undefined;
  const describedBy = [errorId, helperId].filter(Boolean).join(" ") || undefined;

  return (
    <div className={`pnr-field ${className}`}>
      {label && (
        <label htmlFor={fieldId} className="pnr-label">
          <span>{label}</span>
          {optional && <span className="pnr-label-optional">Optional</span>}
        </label>
      )}
      {typeof children === "function"
        ? children({ fieldId, describedBy, hasError: Boolean(error) })
        : children}
      {error && (
        <p id={errorId} className="pnr-field-error" role="alert">
          <AlertCircle size={15} strokeWidth={1.9} aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{error}</span>
        </p>
      )}
      {helper && (
        <p id={helperId} className="pnr-helper">
          {helper}
        </p>
      )}
    </div>
  );
}

export function Input({
  id,
  label,
  optional = false,
  helper,
  error,
  leadingIcon,
  trailingAction,
  pill = false,
  className = "",
  inputClassName = "",
  ...rest
}) {
  return (
    <Field
      id={id}
      label={label}
      optional={optional}
      helper={helper}
      error={error}
      className={className}
    >
      {({ fieldId, describedBy, hasError }) => (
        <div className="pnr-input-shell">
          {leadingIcon && (
            <span className="pnr-input-icon-left" aria-hidden="true">
              {leadingIcon}
            </span>
          )}
          <input
            id={fieldId}
            aria-invalid={hasError || undefined}
            aria-describedby={describedBy}
            className={[
              "pnr-control",
              pill ? "is-pill" : "",
              leadingIcon ? "has-leading" : "",
              trailingAction ? "has-trailing" : "",
              inputClassName,
            ]
              .filter(Boolean)
              .join(" ")}
            {...rest}
          />
          {trailingAction}
        </div>
      )}
    </Field>
  );
}

export function Select({
  id,
  label,
  optional = false,
  helper,
  error,
  children,
  className = "",
  selectClassName = "",
  ...rest
}) {
  return (
    <Field
      id={id}
      label={label}
      optional={optional}
      helper={helper}
      error={error}
      className={className}
    >
      {({ fieldId, describedBy, hasError }) => (
        <select
          id={fieldId}
          aria-invalid={hasError || undefined}
          aria-describedby={describedBy}
          className={`pnr-control ${selectClassName}`}
          {...rest}
        >
          {children}
        </select>
      )}
    </Field>
  );
}

export function Textarea({
  id,
  label,
  optional = false,
  helper,
  error,
  className = "",
  textareaClassName = "",
  ...rest
}) {
  return (
    <Field
      id={id}
      label={label}
      optional={optional}
      helper={helper}
      error={error}
      className={className}
    >
      {({ fieldId, describedBy, hasError }) => (
        <textarea
          id={fieldId}
          aria-invalid={hasError || undefined}
          aria-describedby={describedBy}
          className={`pnr-control ${textareaClassName}`}
          {...rest}
        />
      )}
    </Field>
  );
}
