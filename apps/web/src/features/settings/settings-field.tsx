import type { ReactNode } from "react";

type SettingsFieldProps = { label: string; children: ReactNode };

/** A labelled row: the control sits under its label on phones, beside it from 640px. */
export function SettingsField({ label, children }: SettingsFieldProps) {
  return (
    <div className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
      <span className="shrink-0 text-sm font-medium">{label}</span>
      {children}
    </div>
  );
}
