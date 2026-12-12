import { Link } from "@tanstack/react-router";
import { Card } from "../../components/card";

type FirstRunCardProps = { named: boolean; hasPeople: boolean; hasCover: boolean };

/** "Make it yours": a short checklist until the household has a name and people. */
export function FirstRunCard({ named, hasPeople, hasCover }: FirstRunCardProps) {
  const steps = [
    { label: "Name your home", done: named },
    { label: "Add the people who live here", done: hasPeople },
    { label: "Add a cover photo", done: hasCover },
  ];

  return (
    <Card className="flex flex-col gap-3 bg-linear-160 from-(--accent-50) via-white via-60% p-4 dark:from-(--accent-500)/10 dark:via-stone-900">
      <div>
        <h2 className="text-lg font-semibold">✨ Make it yours</h2>
        <p className="text-sm text-stone-500">A few touches and this starts to feel like home.</p>
      </div>
      <ul className="flex flex-col gap-2 text-sm">
        {steps.map((step) => (
          <li key={step.label} className="flex items-center gap-2">
            <span
              className={`flex size-5.5 shrink-0 items-center justify-center rounded-full text-xs text-white ${step.done ? "bg-(--accent-500)" : "border-2 border-stone-300 dark:border-stone-600"}`}
            >
              {step.done && "✓"}
            </span>
            <span className={step.done ? "text-stone-400 line-through" : ""}>{step.label}</span>
          </li>
        ))}
      </ul>
      <Link
        to="/settings"
        className="inline-flex h-11 items-center justify-center rounded-xl bg-(--accent-600) px-4 text-sm font-medium text-white hover:bg-(--accent-700)"
      >
        Open Settings
      </Link>
    </Card>
  );
}
