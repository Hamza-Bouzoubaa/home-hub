import { createRootRoute, createRoute, createRouter, redirect } from "@tanstack/react-router";
import { AccountsPage } from "./features/budget/accounts/accounts-page";
import { RegisterPage } from "./features/budget/accounts/register-page";
import { BudgetLayout } from "./features/budget/budget-layout";
import { PlanPage } from "./features/budget/plan/plan-page";
import { isRealDay } from "./features/calendar/calendar-dates";
import { CalendarLayout } from "./features/calendar/calendar-layout";
import { MonthPage } from "./features/calendar/month-page";
import { WeekPage } from "./features/calendar/week-page";
import { HomePage } from "./features/home/home-page";
import { SettingsPage } from "./features/settings/settings-page";
import { AppShell } from "./features/shell/app-shell";
import { TasksPage } from "./features/tasks/tasks-page";
import { currentMonth, todayIso } from "./lib/dates";

// Every page is registered here. Children render inside their parent's <Outlet />.
const rootRoute = createRootRoute({ component: AppShell });

const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: HomePage,
});

const budgetRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/budget",
  component: BudgetLayout,
});

const budgetIndexRoute = createRoute({
  getParentRoute: () => budgetRoute,
  path: "/",
  beforeLoad: () => {
    throw redirect({ to: "/budget/$month", params: { month: currentMonth() } });
  },
});

const planRoute = createRoute({
  getParentRoute: () => budgetRoute,
  path: "$month",
  // Anything that isn't a real "YYYY-MM" month goes to this month instead.
  beforeLoad: ({ params }) => {
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(params.month)) {
      throw redirect({ to: "/budget/$month", params: { month: currentMonth() } });
    }
  },
  component: PlanPage,
});

const accountsRoute = createRoute({
  getParentRoute: () => budgetRoute,
  path: "accounts",
  component: AccountsPage,
});

const registerRoute = createRoute({
  getParentRoute: () => budgetRoute,
  path: "accounts/$accountId",
  component: RegisterPage,
});

const calendarRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/calendar",
  component: CalendarLayout,
});

// The calendar opens on this week.
const calendarIndexRoute = createRoute({
  getParentRoute: () => calendarRoute,
  path: "/",
  beforeLoad: () => {
    throw redirect({ to: "/calendar/week/$date", params: { date: todayIso() } });
  },
});

const calendarMonthRoute = createRoute({
  getParentRoute: () => calendarRoute,
  path: "$month",
  // Anything that isn't a real "YYYY-MM" month goes to this month instead.
  beforeLoad: ({ params }) => {
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(params.month)) {
      throw redirect({ to: "/calendar/$month", params: { month: currentMonth() } });
    }
  },
  component: MonthPage,
});

const calendarWeekRoute = createRoute({
  getParentRoute: () => calendarRoute,
  path: "week/$date",
  // Anything that isn't a real day (2026-02-31 included) goes to this week instead.
  beforeLoad: ({ params }) => {
    if (!isRealDay(params.date)) {
      throw redirect({ to: "/calendar/week/$date", params: { date: todayIso() } });
    }
  },
  component: WeekPage,
});

const tasksRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/tasks",
  component: TasksPage,
});

const settingsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/settings",
  component: SettingsPage,
});

const routeTree = rootRoute.addChildren([
  homeRoute,
  budgetRoute.addChildren([budgetIndexRoute, planRoute, accountsRoute, registerRoute]),
  calendarRoute.addChildren([calendarIndexRoute, calendarMonthRoute, calendarWeekRoute]),
  tasksRoute,
  settingsRoute,
]);

export const router = createRouter({ routeTree });

// Makes <Link to="..."> and navigate() type-check against the routes above.
declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
