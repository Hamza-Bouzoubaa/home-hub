import { createLink } from "@tanstack/react-router";
import type { ComponentProps } from "react";

function SubNavAnchor({ className = "", ...props }: ComponentProps<"a">) {
  return (
    <a
      className={`flex h-9 flex-1 items-center justify-center rounded-lg px-4 text-sm font-medium text-stone-600 data-[status=active]:bg-white data-[status=active]:text-stone-900 data-[status=active]:shadow-sm md:flex-none dark:text-stone-400 dark:data-[status=active]:bg-stone-950 dark:data-[status=active]:text-stone-100 ${className}`}
      {...props}
    />
  );
}

/**
 * A segmented-control tab that is a real link (typed `to`, `params`).
 * Put several inside a `rounded-xl bg-stone-100 p-1` row.
 */
export const SubNavLink = createLink(SubNavAnchor);
