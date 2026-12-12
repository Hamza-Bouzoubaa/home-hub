import { CoverSheet } from "../move/cover-sheet";
import { MoveMoneySheet } from "../move/move-money-sheet";
import type { MoveEnd } from "../move/move-options";
import { AssignSheet } from "./assign-sheet";
import { CategorySheet } from "./category-sheet";
import { GroupSheet } from "./group-sheet";
import type { PlanCategory, PlanGroup, PlanMonth } from "./use-plan-month";

/** The one sheet open on the Plan, and what it was opened for. */
export type PlanSheet =
  | { kind: "assign"; category: PlanCategory }
  | { kind: "move"; from?: MoveEnd; to?: MoveEnd; amount?: number }
  | { kind: "cover"; category: PlanCategory }
  | { kind: "edit-category"; category: PlanCategory }
  | { kind: "add-category"; groupId: number }
  | { kind: "group"; group?: PlanGroup };

type PlanSheetsProps = {
  sheet: PlanSheet | null;
  plan: PlanMonth;
  month: string;
  onOpen: (sheet: PlanSheet | null) => void;
};

/** Sheets mount only while open, so each starts fresh. */
export function PlanSheets({ sheet, plan, month, onOpen }: PlanSheetsProps) {
  const close = () => onOpen(null);

  switch (sheet?.kind) {
    case "assign":
      return (
        <AssignSheet
          category={sheet.category}
          month={month}
          readyToAssign={plan.readyToAssign}
          onClose={close}
        />
      );
    case "move":
      return (
        <MoveMoneySheet
          plan={plan}
          month={month}
          from={sheet.from}
          to={sheet.to}
          amount={sheet.amount}
          onClose={close}
        />
      );
    case "cover":
      return (
        <CoverSheet
          plan={plan}
          month={month}
          category={sheet.category}
          onClose={close}
          onMoveInstead={() =>
            onOpen({ kind: "move", to: sheet.category.id, amount: -sheet.category.available })
          }
        />
      );
    case "edit-category":
      return <CategorySheet category={sheet.category} onClose={close} />;
    case "add-category":
      return <CategorySheet groupId={sheet.groupId} onClose={close} />;
    case "group":
      return <GroupSheet group={sheet.group} onClose={close} />;
    default:
      return null;
  }
}
