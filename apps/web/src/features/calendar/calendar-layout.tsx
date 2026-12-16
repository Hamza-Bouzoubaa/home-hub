import { Outlet, useParams } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "../../components/button";
import { Fab } from "../../components/fab";
import { IconTile } from "../../components/icon-tile";
import { SubNavLink } from "../../components/sub-nav-link";
import { currentMonth, todayIso } from "../../lib/dates";
import { calendarTool } from "../../tools";
import { EventSheet } from "./event-sheet";
import { PeopleLegend } from "./people-legend";

/** Frame of every Calendar page: title, Month / Week tabs, who's who, and "add an event". */
export function CalendarLayout() {
  // Keep the tabs on the period being browsed: Month ↔ Week stay in the same place.
  const { month, date } = useParams({ strict: false });
  const viewedMonth = month ?? date?.slice(0, 7) ?? currentMonth();
  const viewedDay = date ?? (viewedMonth === currentMonth() ? todayIso() : `${viewedMonth}-01`);
  const [adding, setAdding] = useState(false);

  return (
    <div className="mx-auto max-w-6xl pb-20 md:pb-0">
      <header className="mb-6 flex flex-wrap items-center gap-3">
        <IconTile emoji={calendarTool.emoji} color={calendarTool.accent} />
        <h1 className="text-2xl font-semibold tracking-tight">{calendarTool.name}</h1>
        <nav className="order-last flex w-full rounded-xl bg-stone-100 p-1 md:order-none md:ml-4 md:w-auto dark:bg-stone-800">
          <SubNavLink to="/calendar/$month" params={{ month: viewedMonth }}>
            Month
          </SubNavLink>
          <SubNavLink to="/calendar/week/$date" params={{ date: viewedDay }}>
            Week
          </SubNavLink>
        </nav>
        <div className="ml-auto flex items-center gap-4">
          {/* Phones have no room for it next to the title. */}
          <div className="hidden md:flex">
            <PeopleLegend />
          </div>
          {/* Phones use the floating + instead. */}
          <div className="hidden md:block">
            <Button onClick={() => setAdding(true)}>+ Event</Button>
          </div>
        </div>
      </header>
      <Outlet />
      <Fab label="Add event" onClick={() => setAdding(true)} />
      <EventSheet open={adding} onClose={() => setAdding(false)} />
    </div>
  );
}
