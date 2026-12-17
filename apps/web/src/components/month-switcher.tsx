import { currentMonth, monthName, shiftMonth } from "../lib/dates";
import { PeriodSwitcher } from "./period-switcher";

type MonthSwitcherProps = {
  /** "YYYY-MM" */
  month: string;
  onChange: (month: string) => void;
};

/** Previous / next month around the month's name, and a way back to this month. */
export function MonthSwitcher({ month, onChange }: MonthSwitcherProps) {
  const today = currentMonth();
  return (
    <PeriodSwitcher
      label={monthName(month)}
      unit="month"
      value={month}
      onPick={onChange}
      onPrevious={() => onChange(shiftMonth(month, -1))}
      onNext={() => onChange(shiftMonth(month, 1))}
      onToday={month === today ? undefined : () => onChange(today)}
    />
  );
}
