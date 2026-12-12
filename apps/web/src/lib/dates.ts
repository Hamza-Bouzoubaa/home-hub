/** Today in the browser's time zone as "YYYY-MM-DD", the format of every `date` column. */
export function todayIso() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

/** The current budget month as "YYYY-MM". */
export function currentMonth() {
  return todayIso().slice(0, 7);
}

/** "2026-12" moved by `months`: shiftMonth("2026-12", 1) → "2027-01". */
export function shiftMonth(month: string, months: number) {
  const [year = 0, monthNumber = 1] = month.split("-").map(Number);
  const shifted = new Date(year, monthNumber - 1 + months);
  return `${shifted.getFullYear()}-${String(shifted.getMonth() + 1).padStart(2, "0")}`;
}

/** "2026-12" (or a "2026-12-31" date) → "December 2026", or "December" without the year. */
export function monthName(month: string, { year = true } = {}) {
  const [yearNumber = 0, monthNumber = 1] = month.split("-").map(Number);
  return new Date(yearNumber, monthNumber - 1).toLocaleDateString("en-CA", {
    month: "long",
    year: year ? "numeric" : undefined,
  });
}
