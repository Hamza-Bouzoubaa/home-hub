import type { ReactNode } from "react";
import { Card } from "../../components/card";

type SettingsSectionProps = {
  title: string;
  /** Who a change here affects. */
  scope: "Everyone" | "This device";
  description?: string;
  children: ReactNode;
};

export function SettingsSection({ title, scope, description, children }: SettingsSectionProps) {
  return (
    <Card className="p-4 md:p-5">
      <h2 className="flex items-center gap-2 font-semibold">
        {title}
        <span className="rounded-full bg-stone-100 px-2 py-0.5 text-xs font-medium text-stone-500 dark:bg-stone-800 dark:text-stone-400">
          {scope}
        </span>
      </h2>
      {description && <p className="mt-0.5 text-sm text-stone-500">{description}</p>}
      <div className="mt-3 divide-y divide-stone-100 dark:divide-stone-800">{children}</div>
    </Card>
  );
}
