import { type ReactNode, useEffect, useRef } from "react";

type SheetProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  compact?: boolean;
  children: ReactNode;
};

/**
 * A bottom sheet on phones and a centred dialog from 768px up. Built on <dialog>, so focus
 * trapping and Escape come from the browser. Content mounts only while open, so forms start fresh.
 * Mark a field `data-autofocus` to focus it on open (React's autoFocus fires while still hidden).
 */
export function Sheet({ open, onClose, title, children, compact }: SheetProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog?.open) {
      dialog?.showModal();
      dialog?.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    }
    if (!open && dialog?.open) dialog.close();
  }, [open]);

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: the keyboard equivalent is Escape, built into <dialog>.
    <dialog
      ref={ref}
      aria-label={title}
      // React propagates a nested picker's close event to its parent form.
      onClose={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      // A click on the dialog element itself (not its content) is a click on the backdrop.
      onClick={(event) => event.target === event.currentTarget && onClose()}
      className={`m-0 mt-auto max-h-[92dvh] w-full max-w-full rounded-t-3xl bg-white text-stone-900 backdrop:bg-stone-950/40 md:m-auto md:rounded-3xl dark:bg-stone-900 dark:text-stone-100 dark:ring-1 dark:ring-white/10 ${compact ? "md:max-w-sm" : "md:max-w-lg"}`}
    >
      {open && (
        <div className="p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">{title}</h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="flex size-11 items-center justify-center rounded-full text-stone-500 outline-none hover:bg-stone-100 focus-visible:ring-2 focus-visible:ring-(--accent-500) dark:hover:bg-stone-800"
            >
              ✕
            </button>
          </div>
          {children}
        </div>
      )}
    </dialog>
  );
}
