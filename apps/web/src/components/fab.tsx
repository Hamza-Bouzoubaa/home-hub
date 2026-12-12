type FabProps = { label: string; onClick: () => void };

/** Floating "+" for the page's main action. Phones only; sits above the tab bar. */
export function Fab({ label, onClick }: FabProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="fixed right-5 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-20 flex size-14 items-center justify-center rounded-2xl bg-(--accent-600) text-3xl text-white shadow-lg active:bg-(--accent-700) md:hidden"
    >
      +
    </button>
  );
}
