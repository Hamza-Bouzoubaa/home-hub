/** The single row an `insert … returning` (or an update of a known id) gives back. */
export function oneRow<Row>(rows: Row[]) {
  const [row] = rows;
  if (!row) throw new Error("Expected the statement to return a row");
  return row;
}
