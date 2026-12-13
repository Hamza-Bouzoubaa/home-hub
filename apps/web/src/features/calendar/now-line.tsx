import { useNow } from "./use-now";
import { HOUR_HEIGHT, type HourRange } from "./week-layout";

/** The rose line across today's column at the current time. */
export function NowLine({ range }: { range: HourRange }) {
  const now = useNow();
  const minutes = now.getHours() * 60 + now.getMinutes() - range.from * 60;
  if (minutes < 0 || minutes > (range.to - range.from) * 60) return null;

  return (
    <div
      aria-hidden
      style={{ top: (minutes / 60) * HOUR_HEIGHT }}
      className="pointer-events-none absolute right-0 -left-px z-10 h-0.5 bg-rose-500 before:absolute before:-top-1 before:-left-1 before:size-2.5 before:rounded-full before:bg-rose-500"
    />
  );
}
