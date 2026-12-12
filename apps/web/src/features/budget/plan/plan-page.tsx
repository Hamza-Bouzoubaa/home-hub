import { useNavigate, useParams } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "../../../components/button";
import { EmptyState } from "../../../components/empty-state";
import { MonthSwitcher } from "../../../components/month-switcher";
import { Skeleton } from "../../../components/skeleton";
import { Switch } from "../../../components/switch";
import { monthName } from "../../../lib/dates";
import { AssignHint } from "./assign-hint";
import { CategoryGroup } from "./category-group";
import { planGrid } from "./plan-grid";
import { type PlanSheet, PlanSheets } from "./plan-sheets";
import { ReadyToAssignBanner } from "./ready-to-assign-banner";
import { SetupCard } from "./setup-card";
import { usePlanMonth } from "./use-plan-month";

/** The month view: Ready to Assign on top, then every category's money. */
export function PlanPage() {
  const { month } = useParams({ from: "/budget/$month" });
  const navigate = useNavigate();
  const { data: plan, isPending, isError, refetch } = usePlanMonth(month);
  const [sheet, setSheet] = useState<PlanSheet | null>(null);
  const [collapsed, setCollapsed] = useState<number[]>([]);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [showHidden, setShowHidden] = useState(false);

  if (isPending) return <Skeleton className="h-96" />;
  if (isError) {
    return (
      <EmptyState
        title={`Couldn't load ${monthName(month)}`}
        action={<Button onClick={() => refetch()}>Retry</Button>}
      />
    );
  }
  if (!plan.hasAccounts) return <SetupCard />;

  const categories = plan.groups.flatMap((group) => group.categories);
  const hiddenCount = categories.filter((category) => category.hidden).length;
  // Fix it: take the over-assigned money back from whichever category has the most.
  const richest = categories.toSorted((a, b) => b.available - a.available)[0];

  return (
    <div className="flex flex-col gap-4">
      <MonthSwitcher
        month={month}
        onChange={(next) => navigate({ to: "/budget/$month", params: { month: next } })}
      />
      <ReadyToAssignBanner
        cents={plan.readyToAssign}
        month={month}
        onAssign={() => setSheet({ kind: "move", from: "ready_to_assign" })}
        onFix={() =>
          setSheet({
            kind: "move",
            from: richest?.id,
            to: "ready_to_assign",
            amount: -plan.readyToAssign,
          })
        }
      />
      {plan.readyToAssign > 0 && categories.every((category) => category.assigned === 0) && (
        <AssignHint />
      )}
      <div
        className={`hidden px-4 text-xs font-medium tracking-wide text-stone-500 uppercase ${planGrid}`}
      >
        <span>Category</span>
        <span className="pr-3 text-right">Assigned</span>
        <span className="text-right">Activity</span>
        <span className="pr-2.5 text-right">Available</span>
      </div>
      {plan.groups.map((group) => (
        <CategoryGroup
          key={group.id}
          group={group}
          categories={group.categories.filter((category) => showHidden || !category.hidden)}
          month={month}
          collapsed={collapsed.includes(group.id)}
          onToggle={() =>
            setCollapsed((ids) =>
              ids.includes(group.id) ? ids.filter((id) => id !== group.id) : [...ids, group.id],
            )
          }
          expandedId={expandedId}
          onExpand={setExpandedId}
          onOpen={setSheet}
        />
      ))}
      {/* Left-aligned: the phone + button floats over the right side. */}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <Button variant="ghost" onClick={() => setSheet({ kind: "group" })}>
          + Add group
        </Button>
        {hiddenCount > 0 && (
          <Switch
            checked={showHidden}
            onChange={setShowHidden}
            label={`Show ${hiddenCount} hidden`}
          />
        )}
      </div>
      <PlanSheets sheet={sheet} plan={plan} month={month} onOpen={setSheet} />
    </div>
  );
}
