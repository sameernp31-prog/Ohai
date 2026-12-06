"use client";

import { useId, useState, type InputHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useMotionPrefs } from "@/lib/useMotionPrefs";

export type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "prefix"> & {
  label: string;
  hint?: string;
  error?: string;
  /** Shown before the value, e.g. "ohai.link/". */
  prefix?: ReactNode;
};

/**
 * Input (spec section 9). line fill, radius-sm, a label that floats up on
 * focus or when filled (dur-fast). Focus: 2px lime ring with a 2px surface gap.
 * Reduced motion: the label moves instantly.
 */
export function Input({
  label,
  hint,
  error,
  prefix,
  className,
  id,
  onFocus,
  onBlur,
  onChange,
  ...rest
}: InputProps) {
  const { reduced } = useMotionPrefs();
  const autoId = useId();
  const inputId = id ?? autoId;
  const hintId = `${inputId}-hint`;
  const [focused, setFocused] = useState(false);
  const [filled, setFilled] = useState(Boolean(rest.value ?? rest.defaultValue));
  const floated = focused || filled || Boolean(rest.value) || Boolean(prefix && focused);
  const showPrefix = prefix && floated;

  return (
    <div className={cn("w-full", className)}>
      <div
        data-focus-ring
        className={cn(
          "relative flex h-14 items-end rounded-sm border bg-line px-(--space-3) pb-(--space-2)",
          error ? "border-danger" : "border-transparent",
          "has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-lime",
        )}
      >
        <label
          htmlFor={inputId}
          className={cn(
            "pointer-events-none absolute top-1/2 left-(--space-3) origin-left -translate-y-1/2 text-body text-text-muted",
            !reduced && "transition-transform duration-(--dur-fast) ease-(--ease-out)",
            floated && "-translate-y-[22px] scale-75",
          )}
        >
          {label}
        </label>
        {showPrefix && <span className="text-body text-text-muted">{prefix}</span>}
        <input
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? hintId : undefined}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            setFilled(Boolean(e.target.value));
            onBlur?.(e);
          }}
          onChange={(e) => {
            setFilled(Boolean(e.target.value));
            onChange?.(e);
          }}
          className="h-6 min-w-0 flex-1 bg-transparent text-body text-text outline-none focus-visible:outline-none"
          {...rest}
        />
      </div>
      {(error || hint) && (
        <p
          id={hintId}
          className={cn(
            "mt-(--space-1) px-(--space-3) text-caption",
            error ? "text-danger" : "text-text-muted",
          )}
        >
          {error ?? hint}
        </p>
      )}
    </div>
  );
}
