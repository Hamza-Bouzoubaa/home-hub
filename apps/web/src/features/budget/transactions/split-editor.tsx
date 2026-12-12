import { Button } from "../../../components/button";
import { formatCents } from "../../../lib/money";
import { SplitLineRow } from "./split-line-row";
import { newSplitLine, type SplitLine } from "./transaction-draft";

type SplitEditorProps = {
  lines: SplitLine[];
  /** What the lines still need to add up to: zero when the split is complete. */
  remaining: number;
  onChange: (lines: SplitLine[]) => void;
};

/** One payment, several categories. */
export function SplitEditor({ lines, remaining, onChange }: SplitEditorProps) {
  const last = lines.at(-1);
  const canPutOnLast = last && remaining !== 0 && last.cents + remaining > 0;

  return (
    <div className="flex flex-col gap-2">
      {lines.map((line) => (
        <SplitLineRow
          key={line.key}
          line={line}
          onChange={(changed) => onChange(lines.map((l) => (l.key === line.key ? changed : l)))}
          onRemove={() => onChange(lines.filter((l) => l.key !== line.key))}
        />
      ))}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button variant="ghost" onClick={() => onChange([...lines, newSplitLine()])}>
          + Add line
        </Button>
        <p
          className={`text-sm font-medium ${remaining === 0 ? "text-emerald-700 dark:text-emerald-400" : "text-amber-700 dark:text-amber-400"}`}
        >
          {remaining === 0 ? "✓ " : ""}Remaining{" "}
          <span className="tabular-nums">{formatCents(remaining)}</span>
        </p>
      </div>
      {canPutOnLast && (
        <Button
          variant="secondary"
          onClick={() =>
            onChange(lines.map((l) => (l === last ? { ...l, cents: l.cents + remaining } : l)))
          }
        >
          Put {formatCents(remaining)} on the last line
        </Button>
      )}
    </div>
  );
}
