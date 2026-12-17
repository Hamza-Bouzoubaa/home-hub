import type { LinkProps } from "@tanstack/react-router";
import { type ComponentType, createElement, type ReactNode } from "react";
import { BudgetHomeWidget } from "./features/budget/budget-home-widget";
import { CalendarHomeWidget } from "./features/calendar/calendar-home-widget";
import { TasksHomeWidget } from "./features/tasks/tasks-home-widget";
import { TasksIcon } from "./features/tasks/tasks-icon";
import type { Color } from "./lib/accent";

export type Tool = {
  id: string;
  name: string;
  description: string;
  emoji: ReactNode;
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

export const calendarTool: Tool = {
  id: "calendar",
  name: "Calendar",
  description: "Work hours, gym and other repeating plans",
  emoji: "📅",
  accent: "sky",
  to: "/calendar",
  HomeWidget: CalendarHomeWidget,
};

export const tasksTool: Tool = {
  id: "tasks",
  name: "Tasks",
  description: "Who's doing what and when it's due",
  emoji: createElement(TasksIcon),
  accent: "indigo",
  to: "/tasks",
  HomeWidget: TasksHomeWidget,
};

// Every hub tool registers itself here; the navigation and Home render from this list.
export const tools: Tool[] = [budgetTool, calendarTool, tasksTool];
