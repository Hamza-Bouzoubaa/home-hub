import type { ComponentProps } from "react";

const variants = {
  primary: "bg-(--accent-600) text-white hover:bg-(--accent-700)",
  secondary:
    "bg-stone-100 text-stone-900 hover:bg-stone-200 dark:bg-stone-800 dark:text-stone-100 dark:hover:bg-stone-700",
  ghost: "text-stone-600 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800",
  danger: "bg-rose-600 text-white hover:bg-rose-700",
};

type ButtonProps = ComponentProps<"button"> & { variant?: keyof typeof variants };

/** Uses the surrounding accent colour (see `accentVars`). 44px tall: comfortable to tap. */
export function Button({ variant = "primary", className = "", ...props }: ButtonProps) {
  return (
    <button
      type="button"
      className={`inline-flex h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-medium transition disabled:pointer-events-none disabled:opacity-50 ${variants[variant]} ${className}`}
      {...props}
    />
  );
}
