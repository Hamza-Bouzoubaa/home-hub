import type { UseQueryResult } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { Button } from "../../components/button";
import { EmptyState } from "../../components/empty-state";
import { Skeleton } from "../../components/skeleton";
import type { Occurrence } from "./use-occurrences";

type RangeStateProps = {
  query: UseQueryResult<Occurrence[]>;
  /** "December", "Dec 7 – 13". */
  period: string;
  /** The calendar itself, shown once the period has loaded (empty days say so themselves). */
  children: ReactNode;
};

/** Loading and error states of a month or week; otherwise its children. */
export function RangeState({ query, period, children }: RangeStateProps) {
  if (query.isPending) return <Skeleton className="h-96" />;
  if (query.isError) {
    return (
      <EmptyState
        title={`Couldn't load ${period}`}
        action={<Button onClick={() => query.refetch()}>Retry</Button>}
      >
        The server didn't answer. Your events are safe.
      </EmptyState>
    );
  }
  return children;
}
