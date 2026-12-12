/** Calendar date math and formatting — pure, no React; mirrors the role of plan-grid.ts. */

export type MonthCell = { iso: string; inMonth: boolean };

export const WEEKDAYS = [
  { iso: 1, letter: "M", name: "Monday" },
  { iso: 2, letter: "T", name: "Tuesday" },
  { iso: 3, letter: "W", name: "Wednesday" },
  { iso: 4, letter: "T", name: "Thursday" },
  { iso: 5, letter: "F", name: "Friday" },
  { iso: 6, letter: "S", name: "Saturday" },
  { iso: 7, letter: "S", name: "Sunday" },
] as const;

const MS_PER_DAY = 86_400_000;

/** Midnight UTC of a "YYYY-MM-DD" day: all calendar math stays in UTC. */
function utc(day: string) {
  return Date.parse(`${day}T00:00:00Z`);
}

export function addDays(iso: string, days: number) {
  return new Date(utc(iso) + days * MS_PER_DAY).toISOString().slice(0, 10);
}

/** The ISO weekday (1 = Monday … 7 = Sunday) of a "YYYY-MM-DD" day. */
export function weekdayOf(iso: string) {
  const day = new Date(utc(iso)).getUTCDay();
  return day === 0 ? 7 : day;
}

/** "Monday" → "Mon". */
export function weekdayShort(iso: number) {
  return (WEEKDAYS.find((day) => day.iso === iso)?.name ?? "").slice(0, 3);
}

/** The Monday of the week containing iso. */
export function weekStart(iso: string) {
  const weekday = weekdayOf(iso);
  return addDays(iso, 1 - weekday);
}

export function shiftWeek(iso: string, weeks: number) {
  return addDays(iso, weeks * 7);
}

/** The 42 cells of the month grid, Monday-first: always 6 rows, adjacent-month days included. */
export function monthGrid(month: string): MonthCell[] {
  const start = weekStart(`${month}-01`);
  const cells: MonthCell[] = [];
  for (let index = 0; index < 42; index += 1) {
    const iso = addDays(start, index);
    cells.push({ iso, inMonth: iso.startsWith(month) });
  }
  return cells;
}

/** The range covering the whole month grid — what the occurrences query asks for. */
export function monthRange(month: string) {
  const start = weekStart(`${month}-01`);
  return { from: start, to: addDays(start, 41) };
}

/** "Thursday, December 10". Built from parts, not Date.parse: "2026-12-10" parses as UTC. */
export function longDate(iso: string) {
  const [year = 0, month = 1, day = 1] = iso.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-CA", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

/** "9:00 am" — 12-hour, seconds stripped. */
export function formatTime(time: string) {
  const [hour = "0", minute = "00"] = time.split(":");
  const hourNumber = Number(hour);
  const display = hourNumber % 12 === 0 ? 12 : hourNumber % 12;
  return `${display}:${minute} ${hourNumber < 12 ? "am" : "pm"}`;
}

/** "9:00a" — the compact chip form. */
export function formatTimeChip(time: string) {
  const [hour = "0", minute = "00"] = time.split(":");
  const hourNumber = Number(hour);
  const display = hourNumber % 12 === 0 ? 12 : hourNumber % 12;
  return `${display}:${minute}${hourNumber < 12 ? "a" : "p"}`;
}

/** "7:30 – 8:30 pm" — one meridiem when both halves share it, both when they don't. */
export function formatTimeRange(start: string, end: string) {
  const [sh = "0", sm = "00"] = start.split(":");
  const [eh = "0", em = "00"] = end.split(":");
  const startNumber = Number(sh);
  const endNumber = Number(eh);
  if (startNumber < 12 === endNumber < 12) {
    const display = (hour: number) => (hour % 12 === 0 ? 12 : hour % 12);
    const meridiem = startNumber < 12 ? "am" : "pm";
    return `${display(startNumber)}:${sm} – ${display(endNumber)}:${em} ${meridiem}`;
  }
  return `${formatTime(start)} – ${formatTime(end)}`;
}

/** [1..5] → "Mon–Fri", [1,3,5] → "Mon, Wed, Fri", [6,7] → "Sat–Sun". */
export function weekdayRuns(weekdays: number[]) {
  const sorted = [...weekdays].sort((a, b) => a - b);
  const runs: string[] = [];
  let start = sorted[0] ?? 1;
  let end = start;
  for (const day of sorted.slice(1)) {
    if (day === end + 1) {
      end = day;
      continue;
    }
    runs.push(runLabel(start, end));
    start = day;
    end = day;
  }
  if (sorted.length > 0) runs.push(runLabel(start, end));
  return runs.join(", ");
}

function runLabel(start: number, end: number) {
  const from = weekdayShort(start);
  return start === end ? from : `${from}–${weekdayShort(end)}`;
}

/** "the 31st". */
export function ordinalDay(day: number) {
  const ones = day % 10;
  const teens = day % 100;
  const suffix =
    teens >= 11 && teens <= 13 ? "th" : ((["st", "nd", "rd"] as const)[ones - 1] ?? "th");
  return `the ${day}${suffix}`;
}

/** "Dec 8 – 14", "Dec 29 – Jan 4"; the year joins in when the week isn't this year. */
export function weekLabel(startIso: string, endIso: string) {
  const [sy = 0, sm = 1, sd = 1] = startIso.split("-").map(Number);
  const [ey = 0, em = 1, ed = 1] = endIso.split("-").map(Number);
  const monthDay = (year: number, month: number, day: number) =>
    new Date(year, month - 1, day).toLocaleDateString("en-CA", {
      month: "short",
      day: "numeric",
    });
  const start = monthDay(sy, sm, sd);
  const end = sy === ey && sm === em ? String(ed) : monthDay(ey, em, ed);
  const label = `${start} – ${end}`;
  return sy === new Date().getFullYear() ? label : `${label}, ${sy}`;
}
