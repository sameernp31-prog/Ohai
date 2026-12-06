"use client";

import { AnimatePresence, motion, type HTMLMotionProps } from "motion/react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { haptic } from "@/lib/haptics";
import { spring } from "@/lib/motion";
import { useMotionPrefs } from "@/lib/useMotionPrefs";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "md" | "lg";

export type ButtonProps = Omit<HTMLMotionProps<"button">, "children"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  icon?: ReactNode;
  children: ReactNode;
};

const VARIANTS: Record<ButtonVariant, string> = {
  primary: "bg-lime text-on-lime",
  secondary: "bg-line text-text",
  ghost: "bg-transparent text-text",
  danger: "bg-transparent text-danger border border-danger",
};

const SIZES: Record<ButtonSize, string> = {
  md: "h-11 px-(--space-4)",
  lg: "h-14 px-(--space-6)",
};

/**
 * Button (spec section 9). Primary is lime: one per screen.
 * Press scales to 0.96 with spring-snappy. Loading swaps the label for a
 * 3-dot pulse while keeping the button's width.
 */
export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  icon,
  children,
  className,
  disabled,
  onClick,
  type = "button",
  ...rest
}: ButtonProps) {
  const { allowTravel, transition } = useMotionPrefs();
  const inactive = disabled || loading;

  return (
    <motion.button
      type={type}
      disabled={disabled}
      aria-disabled={inactive || undefined}
      aria-busy={loading || undefined}
      whileTap={allowTravel && !inactive ? { scale: 0.96 } : undefined}
      transition={spring.snappy}
      onClick={(e) => {
        if (loading) return;
        if (variant === "primary") haptic("tap");
        onClick?.(e);
      }}
      className={cn(
        "relative inline-flex items-center justify-center gap-(--space-2) rounded-md text-label font-medium select-none",
        "disabled:opacity-50",
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
      {...rest}
    >
      <motion.span
        className="inline-flex items-center gap-(--space-2)"
        animate={{ opacity: loading ? 0 : 1, scale: loading && allowTravel ? 0.9 : 1 }}
        transition={transition("snappy")}
      >
        {icon}
        {children}
      </motion.span>
      <AnimatePresence>
        {loading && (
          <motion.span
            key="dots"
            className="absolute inset-0 flex items-center justify-center gap-(--space-1)"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={transition("snappy")}
          >
            <span className="sr-only">Loading</span>
            {[0, 1, 2].map((i) => (
              <motion.span
                key={i}
                aria-hidden="true"
                className="size-(--space-2) rounded-full bg-current"
                animate={{ opacity: [0.3, 1, 0.3] }}
                transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15, ease: "easeInOut" }}
              />
            ))}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}
