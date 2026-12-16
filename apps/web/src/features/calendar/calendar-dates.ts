/** Calendar date math on "YYYY-MM-DD" strings. Pure, and all in UTC so DST never shifts a day. */

const MS_PER_DAY = 86_400_000;

function utc(day: string) {
  return Date.parse(`${day}T00:00:00Z`);
}

export function addDays(day: string, days: number) {
  return new Date(utc(day) + days * MS_PER_DAY).toISOString().slice(0, 10);
}

/** ISO weekday: 1 = Monday … 7 = Sunday. */
export function weekdayOf(day: string) {
  return new Date(utc(day)).getUTCDay() || 7;
}

/** The Monday of the week containing `day`. */
export function weekStart(day: string) {
  return addDays(day, 1 - weekdayOf(day));
}

/** The 7 days of the week starting on Monday `start`. */
export function weekDays(start: string) {
  return Array.from({ length: 7 }, (_, index) => addDays(start, index));
}

/**
 * Whether "YYYY-MM-DD" is a real day. 2026-02-31 isn't: Chrome rolls it over to March 3,
 * Safari can't parse it at all; neither survives the round trip.
 */
export function isRealDay(day: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return false;
  const time = utc(day);
  return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === day;
}

/**
 * The days of a month's grid, Monday-first, in whole weeks: only the weeks the month touches
 * (4 to 6), with the neighbouring months' days filling the first and last week.
 */
export function monthGrid(month: string) {
  const first = `${month}-01`;
  const start = weekStart(first);
  const nextMonth = addDays(first, 31).slice(0, 7);
  const last = addDays(`${nextMonth}-01`, -1);
  const weeks = Math.ceil(((utc(last) - utc(start)) / MS_PER_DAY + 1) / 7);
  return Array.from({ length: weeks * 7 }, (_, index) => {
    const day = addDays(start, index);
    return { day, inMonth: day.startsWith(month) };
  });
}

/** Minutes since midnight of "HH:MM[:SS]": where an event sits on the week's time grid. */
export function minutesOf(time: string) {
  const [hours = 0, minutes = 0] = time.split(":").map(Number);
  return hours * 60 + minutes;
}
