/** Shown while money waits in Ready to Assign and nothing is assigned yet this month. */
export function AssignHint() {
  return (
    <p className="rounded-2xl bg-stone-900 px-4 py-3 text-sm text-white dark:bg-stone-100 dark:text-stone-900">
      <span aria-hidden>💡 </span>
      Start with what's due first, like rent, then give every other category its share.
    </p>
  );
}
