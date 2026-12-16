type StreakStatsProps = { streak: number; last30: { done: number; total: number } };

const card =
  "rounded-2xl border border-(--accent-100) bg-(--accent-50) px-3.5 py-2.5 dark:border-(--accent-500)/20 dark:bg-(--accent-500)/10";
const number = "text-2xl font-bold tracking-tight text-(--accent-700) dark:text-(--accent-200)";

/** The two numbers at the top of an event's history. */
export function StreakStats({ streak, last30 }: StreakStatsProps) {
  return (
    <div className="grid grid-cols-2 gap-2.5">
      <div className={card}>
        <p className={number}>{streak}</p>
        <p className="text-xs text-stone-500">in a row 🔥</p>
      </div>
      <div className={card}>
        <p className={number}>
          {last30.done} of {last30.total}
        </p>
        <p className="text-xs text-stone-500">done, last 30 days</p>
      </div>
    </div>
  );
}
