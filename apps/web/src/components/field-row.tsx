import type { ReactNode } from "react";

type FieldRowProps = { label: string; children: ReactNode; tone?: "attention" };

/** "Payee | Loblaws": one labelled row in a form's stacked list. */
export function FieldRow({ label, children, tone }: FieldRowProps) {
  const toneClass = tone === "attention" ? "bg-amber-50 dark:bg-amber-500/10" : "";
  return (
    <div className={`flex min-h-12 items-start gap-3 px-4 ${toneClass}`}>
      <span className="w-20 shrink-0 pt-3 text-sm text-stone-500">{label}</span>
      <div className="flex min-w-0 flex-1 items-center">{children}</div>
    </div>
  );
}
