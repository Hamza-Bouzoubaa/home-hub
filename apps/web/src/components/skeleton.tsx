/** Grey placeholder shown while data loads. Size it with `className`. */
export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-xl bg-stone-200 dark:bg-stone-800 ${className}`} />;
}
