import type { ButtonHTMLAttributes, ReactNode } from "react";

export function EditorialButton({
  children,
  className = "",
  trailing,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { trailing?: ReactNode }) {
  return (
    <button className={`editorial-button ${className}`.trim()} {...props}>
      <span className="editorial-button__icon" aria-hidden="true">
        ↗
      </span>
      <span>{children}</span>
      {trailing ? <span className="editorial-button__trailing">{trailing}</span> : null}
    </button>
  );
}
