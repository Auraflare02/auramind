import React from "react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  pill?: boolean;
}

export function Input({
  label,
  hint,
  pill = false,
  id,
  className = "",
  ...rest
}: InputProps) {
  return (
    <div className="form-group">
      {label && (
        <label htmlFor={id} className="form-label">
          {label}
          {hint && <span className="form-hint">{hint}</span>}
        </label>
      )}
      <input
        id={id}
        className={["am-input", pill ? "am-input-pill" : "", className]
          .filter(Boolean)
          .join(" ")}
        {...rest}
      />
    </div>
  );
}

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  hint?: string;
}

export function Textarea({
  label,
  hint,
  id,
  className = "",
  ...rest
}: TextareaProps) {
  return (
    <div className="form-group">
      {label && (
        <label htmlFor={id} className="form-label">
          {label}
          {hint && <span className="form-hint">{hint}</span>}
        </label>
      )}
      <textarea
        id={id}
        className={["am-textarea", className].filter(Boolean).join(" ")}
        {...rest}
      />
    </div>
  );
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  hint?: string;
}

export function Select({
  label,
  hint,
  id,
  className = "",
  children,
  ...rest
}: SelectProps) {
  return (
    <div className="form-group">
      {label && (
        <label htmlFor={id} className="form-label">
          {label}
          {hint && <span className="form-hint">{hint}</span>}
        </label>
      )}
      <select
        id={id}
        className={["am-select", className].filter(Boolean).join(" ")}
        {...rest}
      >
        {children}
      </select>
    </div>
  );
}
