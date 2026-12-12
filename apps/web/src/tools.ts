import type { LinkProps } from "@tanstack/react-router";
import type { ComponentType } from "react";
import { BudgetHomeWidget } from "./features/budget/budget-home-widget";
import type { Color } from "./lib/accent";

export type Tool = {
  id: string;
  name: string;
  description: string;
  emoji: string;
  /** Colour of the tool's icon tile, active nav item and buttons. */
  accent: Color;
  to: LinkProps["to"];
  /** Live summary shown in the tool's card on Home. */
  HomeWidget?: ComponentType;
};

export const budgetTool: Tool = {
  id: "budget",
  name: "Budget",
  description: "Envelopes, accounts and spending",
  emoji: "💰",
  accent: "emerald",
  to: "/budget",
  HomeWidget: BudgetHomeWidget,
};

// Every hub tool registers itself here; the navigation and Home render from this list.
export const tools: Tool[] = [budgetTool];
