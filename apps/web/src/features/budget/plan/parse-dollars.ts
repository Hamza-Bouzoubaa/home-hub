/** "1,234.5", "$80" → cents. null when the text isn't a positive amount of dollars. */
export function parseDollars(text: string) {
  const cleaned = text.replace(/[$,\s]/g, "");
  if (!/^(\d+\.?\d{0,2}|\.\d{1,2})$/.test(cleaned)) return null;
  return Math.round(Number(cleaned) * 100);
}
