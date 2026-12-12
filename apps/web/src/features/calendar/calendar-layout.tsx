import { Outlet, useParams } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "../../components/button";
import { Fab } from "../../components/fab";
import { IconTile } from "../../components/icon-tile";
import { SubNavLink } from "../../components/sub-nav-link";
import { currentMonth, todayIso } from "../../lib/dates";
import { calendarTool } from "../../tools";
import { EventSheet } from "./event-sheet";

/** Frame of every Calendar page: title, the Month / Week tabs and "add an event". */
export function CalendarLayout() {
  // Link to the view being browsed, so the tabs stay active while navigating.
  const { month, date } = useParams({ strict: false });
  const [adding, setAdding] = useState(false);

  return (
    <div className="mx-auto max-w-5xl">
      <header className="mb-6 flex flex-wrap items-center gap-3">
        <IconTile emoji={calendarTool.emoji} color={calendarTool.accent} />
        <h1 className="text-2xl font-semibold tracking-tight">{calendarTool.name}</h1>
        <nav className="flex w-full rounded-xl bg-stone-100 p-1 md:ml-4 md:w-auto dark:bg-stone-800">
          <SubNavLink to="/calendar/$month" params={{ month: month ?? currentMonth() }}>
            Month
          </SubNavLink>
          <SubNavLink to="/calendar/week/$date" params={{ date: date ?? todayIso() }}>
            Week
          </SubNavLink>
        </nav>
        <div className="ml-auto hidden md:block">
          <Button onClick={() => setAdding(true)}>+ Event</Button>
        </div>
      </header>
      <Outlet />
      <Fab label="Add event" onClick={() => setAdding(true)} />
      <EventSheet open={adding} onClose={() => setAdding(false)} />
    </div>
  );
}
