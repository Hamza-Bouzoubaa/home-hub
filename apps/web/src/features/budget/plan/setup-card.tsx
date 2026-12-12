import { Link } from "@tanstack/react-router";
import { Card } from "../../../components/card";

const nextSteps = [
  ["Give every dollar a job", "Assign that balance to categories."],
  ["Add what you spend", "At the checkout, or later from the statement."],
];

/** A brand-new budget has no accounts: one clear first step. */
export function SetupCard() {
  return (
    <div className="mx-auto flex max-w-md flex-col gap-4">
      <div className="py-4 text-center">
        <p aria-hidden className="text-5xl">
          🌱🏡💰
        </p>
        <h2 className="mt-4 text-2xl font-semibold tracking-tight">Let's set up your budget</h2>
        <p className="mt-1 text-stone-500">Three small steps. Stop anytime; nothing is lost.</p>
      </div>
      <Card className="flex flex-col gap-4 p-5">
        <div className="flex gap-3">
          <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-(--accent-600) text-sm font-semibold text-white">
            1
          </span>
          <div>
            <p className="font-semibold">Add your main account</p>
            <p className="text-sm text-stone-500">Chequing or savings, with today's balance.</p>
          </div>
        </div>
        <Link
          to="/budget/accounts"
          className="flex h-12 items-center justify-center rounded-xl bg-(--accent-600) font-semibold text-white hover:bg-(--accent-700)"
        >
          + Add your first account
        </Link>
        {nextSteps.map(([title, detail], index) => (
          <div key={title} className="flex gap-3 text-stone-400">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-stone-100 text-sm font-semibold dark:bg-stone-800">
              {index + 2}
            </span>
            <div>
              <p className="font-medium text-stone-500">{title}</p>
              <p className="text-sm">{detail}</p>
            </div>
          </div>
        ))}
      </Card>
      <Card className="p-4">
        <p className="font-semibold">Starter categories are ready</p>
        <p className="text-sm text-stone-500">
          Bills · Everyday · Lifestyle · True expenses · Savings goals. Edit them anytime.
        </p>
      </Card>
    </div>
  );
}
