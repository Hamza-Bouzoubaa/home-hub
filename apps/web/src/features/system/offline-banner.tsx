import { useHealth } from "./use-health";

/** Phones have no sidebar for the health dot, so problems show as a slim banner instead. */
export function OfflineBanner() {
  const { data, isError } = useHealth();
  if (!isError && data?.db !== "down") return null;

  return (
    <p className="bg-amber-100 px-4 py-2 text-center text-sm text-amber-900 md:hidden dark:bg-amber-500/15 dark:text-amber-200">
      {isError ? "Can't reach Home Hub. Changes won't save." : "The database is offline."}
    </p>
  );
}
