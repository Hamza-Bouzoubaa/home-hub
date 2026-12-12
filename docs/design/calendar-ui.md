# Calendar UI — design spec

Design spec for the Calendar tool. Ready to implement; every decision below is final unless a row
says otherwise. The app code patterns it leans on are real files — reuse them, don't reinvent them.

Ground rules (from the rest of the app, apply everywhere here):

- Mobile first: sheets and the FAB on phones, sidebar from 768px. Tailwind 4 + the existing
  accent palette only — no new colours, no new visual language.
- Every tool owns an accent; `AppShell` sets `--accent-*` from `useActiveTool()` (matches on
  `tool.to` prefix), so calendar pages style with `bg-(--accent-600)` etc. and dark mode comes
  from the existing `dark:` classes.
- Destructive actions use `window.confirm` + a ghost Button (see
  `features/budget/transactions/transaction-form.tsx:86`). There is no custom confirm dialog.
- API errors are 400/404 `{ error }`; display with `errorMessage()` from `lib/error-message.ts`
  in one rose line above the form actions.
- Mutations invalidate `["calendar"]`; range queries use `placeholderData: keepPreviousData`
  (pattern: `features/budget/plan/use-plan-month.ts`).

---

## 1. Tool registration

`apps/web/src/tools.ts` gains a second tool, mirroring `budgetTool`:

```ts
export const calendarTool: Tool = {
  id: "calendar",
  name: "Calendar",
  description: "Work hours, gym and other repeating plans",
  emoji: "📅",
  accent: "sky",
  to: "/calendar",
  HomeWidget: CalendarHomeWidget, // from features/calendar/calendar-home-widget.tsx
};

export const tools: Tool[] = [budgetTool, calendarTool];
```

- **Accent: `sky`.** The hub mockup (`docs/design/hub.html`) already casts Calendar as the sky
  tool (`ac-sky`), and it's the only calm mid-blue left: `teal` is the household default on Home,
  `emerald` is Budget, `amber`/`rose` are money-attention semantics. Registration is all it takes:
  `TabBar`, `Sidebar` and `useActiveTool()` render from `tools`, so the phone tab bar becomes
  Home · Budget · Calendar · Settings automatically (4 tabs fit; the mockup's "More" overflow is
  not implemented anywhere yet).
- **Emoji: 📅** — the mockup's icon.
- **Routes** (registered in `src/router.tsx`, children of a `/calendar` layout — see §2):

| Path | Screen |
| --- | --- |
| `/calendar` | redirect → `/calendar/$month` for `currentMonth()` (same as `/budget`) |
| `/calendar/$month` | Month view; `$month` is `YYYY-MM`, validated in `beforeLoad` with the budget regex, bad values redirect to the current month |
| `/calendar/week/$date` | Week view; `$date` is `YYYY-MM-DD`, **any** day of the week (validated; bad → redirect to `/calendar`). The page normalises to the Monday of that week; no URL canonicalisation (same spirit as budget's month routes) |

Sheet state is component state, never URLs (budget precedent).

---

## 2. Layout: `CalendarLayout`

New `features/calendar/calendar-layout.tsx`, structurally a copy of
`features/budget/budget-layout.tsx`:

```
<div className="mx-auto max-w-5xl">
  <header className="mb-6 flex flex-wrap items-center gap-3">
    <IconTile emoji={calendarTool.emoji} color={calendarTool.accent} />
    <h1 className="text-2xl font-semibold tracking-tight">{calendarTool.name}</h1>
    <nav className="flex w-full rounded-xl bg-stone-100 p-1 md:ml-4 md:w-auto dark:bg-stone-800">
      <SubNavLink to="/calendar/$month" params={{ month }}>Month</SubNavLink>
      <SubNavLink to="/calendar/week/$date" params={{ date }}>Week</SubNavLink>
    </nav>
    <div className="ml-auto hidden md:block">
      <Button onClick={() => setAdding(true)}>+ Event</Button>
    </div>
  </header>
  <Outlet />
  <Fab label="Add event" onClick={() => setAdding(true)} />
  <EventSheet open={adding} onClose={() => setAdding(false)} />   {/* new event, date defaults to today */}
</div>
```

- Month/Week tabs are real links (`SubNavLink`), same segmented row as Budget's Plan/Accounts.
  Param derivation (layout reads both params via `useParams({ strict: false })` like
  `BudgetLayout` does): `month` = `params.month ?? (params.date ? params.date.slice(0,7) : currentMonth())`;
  `date` = `params.date ?? (params.month ? `${params.month}-01` : todayIso())`. So switching
  Month→Week shows the week containing the 1st of the month you were browsing, and Week→Month
  returns to the week's month.
- The layout-level FAB + desktop button own the **"new event"** sheet (no date prefilled).
  Pages own their own sheets (§9) — a modal `<dialog>` blocks everything behind it, so two sheets
  can never be open at once (same arrangement Budget has between layout and pages).
- FAB sits above the tab bar automatically (`Fab` is fixed, phone-only). Pages that end near the
  bottom add `pb-20 md:pb-0` (accounts-page precedent) so the FAB never covers the last row.

---

## 3. Month view — `features/calendar/month-page.tsx`

Route `/calendar/$month`. Data: `useOccurrences(from, to)` where the range covers the full
6×7 grid (`monthRange(month)` in `calendar-dates.ts`, §A).

### Grid

- Weekday header row above the grid: `grid grid-cols-7`, cells
  `text-center text-xs font-medium text-stone-400 py-1` reading **Mon Tue Wed Thu Fri Sat Sun**
  (Monday-first, matching ISO weekdays 1–7).
- The grid itself: `grid grid-cols-7` inside a `Card` (`className="p-2"`). **Always exactly
  6 rows (42 cells)** — leading/trailing days from adjacent months included — so the height never
  jumps between months.
- Pure builder `monthGrid(month): MonthCell[]` (42 × `{ iso, inMonth }`) lives in
  `features/calendar/calendar-dates.ts` (mirrors `plan-grid.ts` as feature-local pure math).

### Day cell anatomy

One `<button>` per in-month day — the cell is the single tap target (chips and "+n" are `<span>`s
inside it; no nested interactive elements):

```
<button
  className="flex min-h-[4.5rem] flex-col gap-0.5 rounded-xl p-1 text-left
             hover:bg-stone-100 md:min-h-24 dark:hover:bg-stone-800"
  aria-label={`${longDate(cell.iso)}, ${count} ${count === 1 ? "event" : "events"}`}  // or "Nothing"
>
  {/* date number: size-6 circle, top-left */}
  <span className={`flex size-6 items-center justify-center rounded-full text-xs font-medium ${numberClasses}`}>
    {dayNumber}
  </span>
  {/* up to 2 occurrence chips, then overflow */}
</button>
```

- **Date number** (`size-6` circle, `text-xs font-medium`):
  - normal: `text-stone-600 dark:text-stone-300`, no fill;
  - **today**: solid `bg-(--accent-600) text-white` — the one "you are here" mark (mirrors how
    `TabBarItem`/`Avatar` use a filled accent circle);
  - **selected** (day sheet open/last tapped on it): add `ring-2 ring-(--accent-500)` to the
    *button*; selection is a `useState<string | null>(null)` in the page, set on tap, cleared when
    the month changes.
- **Leading/trailing (out-of-month) cells**: plain `<div>`, not a button, not tappable, no chips.
  Number only, `text-stone-300 dark:text-stone-600`, same `size-6` slot for alignment.
- **Occurrence chips — how many fit: 2.** Sorted by start time. Chip =

  ```
  <span className="flex items-center gap-1 rounded-full bg-(--accent-500)/15 px-1.5 py-0.5
                   text-[10px] leading-none text-(--accent-700) dark:text-(--accent-200)">
    {ownerDot}
    <span className="font-medium tabular-nums">{formatTimeChip(o.startTime)}</span>   {/* "9:00a" */}
    <span className="truncate">{o.title}</span>
  </span>
  ```

  - Tint `bg-(--accent-500)/15` + text `--accent-700`/`dark:--accent-200` are exactly the
    active-tab colours from `TabBarItem` — events wear the tool's colour.
  - **Owner dot**: when `ownerId` is set, a `size-1.5 rounded-full` span first in the chip,
    `style={{ backgroundColor: \`var(--color-${member.color}-500)\` }}` (same mechanism as
    `Avatar`), member resolved via `useMembers()`. Household events (`ownerId: null`) get no dot.
    Owner detail lives here + in the day sheet; chips stay owner-agnostic otherwise.
  - Time in the chip uses the compact 12-hour form `formatTimeChip` → `"9:00a"`, `"6:30p"`
    (lower-case a/p, no dot, no space) — 4–5 glyphs fit a ~51px phone cell; the long form
    `"9:00 am"` would not. Both helpers live in `calendar-dates.ts` (§A). All other surfaces use
    `formatTime` → `"9:00 am"`.
- **Overflow**: when a day has more than 2 occurrences, a trailing
  `<span className="pl-1.5 text-[10px] leading-none text-stone-400">+{n} more</span>`. Not a
  button — tapping the cell already opens the day sheet with everything.
- Days with 0 events: just the number; cell still tappable (day sheet explains the emptiness).

### Month switcher

Existing `MonthSwitcher` as-is: `<MonthSwitcher month={month} onChange={(next) => navigate({ to: "/calendar/$month", params: { month: next } })} />` —
identical wiring to `PlanPage` (arrows + month name + "Today" pill). Above the grid, page container
is `flex flex-col gap-4 pb-20 md:pb-0` (FAB clearance).

### States

- **Loading (first ever load)**: `if (isPending) return <Skeleton className="h-96" />;` — the
  PlanPage precedent. Month-to-month switching shows no flash thanks to `keepPreviousData`.
- **Error**: `EmptyState` with `title={\`Couldn't load ${monthName(month)}\`}`,
  `action={<Button onClick={() => refetch()}>Retry</Button>}`, children `errorMessage(error)`
  (accounts-page pattern).
- **Empty calendar (zero rules)**: `EmptyState` title `"No events yet"`, children
  `"Add work hours, the gym, or anything the household repeats."`, action
  `<Button onClick={openNew}>+ Add first event</Button>` (accounts-page pattern). Rendered instead
  of the grid; FAB/sheet machinery unchanged.
- **A month with no occurrences**: no special state — the grid renders; each tapped day's sheet
  says "Nothing on this day".

---

## 4. Week view — `features/calendar/week-page.tsx`

Route `/calendar/week/$date`. `weekStart(iso)` (Monday of that week) + `shiftWeek` in
`calendar-dates.ts`. Range query = Monday..Sunday of the shown week.

### What it is: a week *agenda*, not a time grid

Rows are ordered lists per day — **no hour axis, no positioned blocks, and deliberately no
current-time indicator.** A "now" line only earns its complexity on a proportional time grid;
here it would be pure decoration. "Where am I in the week" is answered by today's highlighted day
header instead (same mechanism as the month grid). This also keeps the visual language identical
to the rest of the app (lists, dividers, cards).

### Layout

- One `Card` wrapping all seven days. Phone (<768px): vertical list of 7 day sections,
  `divide-y divide-stone-200 dark:divide-stone-800` (the transaction-form stacked-list treatment).
  Desktop (md+): `md:grid md:grid-cols-7 md:divide-y-0 md:divide-x` — seven columns.
- **Day header** — a button, taps through to the day sheet (§5), same as tapping a month cell:

  ```
  <button className="flex w-full items-center gap-2 px-4 pt-3 pb-1 text-left">
    <span className={`text-sm ${isToday ? "font-semibold text-(--accent-700) dark:text-(--accent-200)" : "font-medium text-stone-700 dark:text-stone-300"}`}>
      {weekdayName}                     {/* "Mon" */}
    </span>
    <span className={`flex size-6 items-center justify-center rounded-full text-xs ${isToday ? "bg-(--accent-600) text-white font-medium" : "text-stone-500"}`}>
      {dayNumber}
    </span>
  </button>
  ```

- **Occurrence row** (sorted by start; phone: one line, mirroring `RegisterRow`'s anatomy):

  ```
  <button className="flex w-full items-center gap-3 px-4 py-1.5 text-left
                     md:flex-col md:items-start md:gap-0.5"
          aria-label={`${formatTime(o.startTime)} to ${formatTime(o.endTime)}, ${o.title}`}>
    <span className="w-28 shrink-0 text-sm tabular-nums text-stone-500 md:w-auto md:text-xs">
      {formatTimeRange(o.startTime, o.endTime)}      {/* "7:30 – 8:30 pm" */}
    </span>
    {owner && <Avatar name={owner.name} color={owner.color} size="sm" />}
    <span className="min-w-0 flex-1 truncate font-medium md:w-full">{o.title}</span>
  </button>
  ```

  No memo line here (keeps rows one line); memo appears in the day sheet and edit sheet.
  Tap → edit sheet for the rule (§6).
- **Days with no events**: header only (the divide-y line gives the week its rhythm; no filler
  text, no per-day add button — the FAB and the day sheet cover adding).
- Scroll: none special — the page scrolls in `AppShell`'s main. No inner scroll containers, no
  scroll-to-now.

### Week switcher

`MonthSwitcher` is month-specific (month name, `shiftMonth`, month-based Today pill) and weeks
cross month boundaries, so it gets a sibling, **feature-local** `features/calendar/week-switcher.tsx`
(one consumer → not `components/`), same anatomy and arrow classes copied from `MonthSwitcher`:

```
‹   Dec 8 – 14   ›   [Today]
```

- Label: `{start} – {end}` where each side is `Mon D` short form (`shortDate`-style), the end side
  dropping the month when both days share one: `"Dec 8 – 14"`, `"Dec 29 – Jan 4"`; append
  `", YYYY"` when the start's year isn't the current year.
- "Today" pill (same classes as `MonthSwitcher`'s) shown when the displayed week ≠ the current
  week; `onChange` navigates to `/calendar/week/$date` with the shifted/this-week's Monday.

### States

Same trio as month view: `Skeleton className="h-96"` while pending; `EmptyState` + Retry +
`errorMessage` on error (`title={"Couldn't load the week of " + weekLabel(...)}`); the shared
"No events yet" EmptyState when the calendar has zero rules.

---

## 5. Day sheet — `features/calendar/day-sheet.tsx`

Opens on tapping a month cell or a week day header. `Sheet` with the long date as title:
**`"Thursday, December 10"`** (`toLocaleDateString("en-CA", { weekday: "long", month: "long", day: "numeric" })`
— same format as `CoverHero`).

### Occurrence rows

Sorted by start. Same row anatomy as the week rows, in a bordered stack
(`rounded-2xl border border-stone-200 divide-y divide-stone-200 dark:border-stone-800 dark:divide-stone-800`):

```
<button className="flex w-full items-center gap-3 px-4 py-3 text-left">
  <span className="w-28 shrink-0 text-sm tabular-nums text-stone-500">{formatTimeRange(...)}</span>
  {owner && <Avatar name={owner.name} color={owner.color} size="sm" />}
  <span className="min-w-0 flex-1">
    <span className="block truncate font-medium">{o.title}</span>
    {(pill || o.memo) && (
      <span className="flex min-w-0 items-center gap-2 text-sm text-stone-500">
        {pill && <span className="rounded-full bg-stone-100 px-2 py-0.5 text-xs font-medium dark:bg-stone-800">{pill}</span>}
        {o.memo && <span className="truncate">{o.memo}</span>}
      </span>
    )}
  </span>
</button>
```

- Time range: `formatTimeRange` — meridiem shared when equal (`"7:30 – 8:30 pm"`), both shown when
  different (`"11:30 pm – 12:15 am"`).
- Owner: `Avatar` size `sm` right after the time (household events show nothing — matches
  budget's "empty owner = Joint" silence).
- **Recurrence pill** (the register's flag treatment — `features/budget/accounts/register-row.tsx`):
  - `none` → no pill;
  - `weekly` → weekday-run shorthand: consecutive runs collapse with an en dash, others comma
    lists — `[1..5]` → `"Mon–Fri"`, `[1,3,5]` → `"Mon, Wed, Fri"`, `[6,7]` → `"Sat–Sun"`;
  - `monthly` → ordinal of the rule's day: `"the 1st"`, `"the 15th"`, `"the 31st"`.
- Tap → edit sheet for that **rule** (§6). The rule object comes from `useEvents()` keyed by
  `eventId` (the occurrences query carries ids; the rules list carries the pattern fields).

### Adding from the sheet

- Empty day: `EmptyState` title `"Nothing on this day"` (no action inside).
- Always (empty or not), below the stack:

  ```
  <Button variant="secondary" className="w-full" onClick={addForThisDate}>+ Add event</Button>
  ```

  which swaps the page's sheet state to `{ kind: "new", date }` (§9) — the form opens with the
  date prefilled. One sheet is mounted at a time, so this is a replace, not a stack.

---

## 6. Event form sheet — `event-sheet.tsx` + `event-form.tsx`

`EventSheet` wraps `Sheet` exactly like `TransactionSheet` wraps `TransactionForm`:

```tsx
<Sheet open={open} onClose={onClose} title={rule ? "Edit event" : "New event"}>
  <EventForm rule={rule} date={prefillDate} onDone={onClose} />
</Sheet>
```

One form for both modes; `rule` present → edit (PATCH + Delete), absent → create (POST). The
form body mirrors `TransactionForm`: `flex flex-col gap-4`, draft state via `useState` +
`update(patch)`.

### Field order

1. **Edit-only note** (edit mode only, first line of the form):
   `<p className="text-sm text-stone-500">Editing changes every occurrence of this event.</p>`
   — the required "affects all occurrences" disclosure, plus the confirm() wording below.
2. **Repeat** — existing `SegmentedControl`:
   `[{ value: "none", label: "Once" }, { value: "weekly", label: "Weekly" }, { value: "monthly", label: "Monthly" }]`.
   Defaults on new events: `"none"`, date = `todayIso()`.
   - Switching to `"weekly"` preselects **Mon–Fri** (`[1,2,3,4,5]` — the canonical work example,
     gives the user something to edit); switching to `"monthly"` preselects day **1**; switching
     back to `"none"` keeps the date if it has one, else today.
3. **Field stack** — the transaction form's bordered list
   (`divide-y divide-stone-200 rounded-2xl border border-stone-200 dark:divide-stone-800 dark:border-stone-800`),
   rows are `FieldRow` (imported from `features/budget/shared/field-row.tsx`; it's generic despite
   living in budget — promoting it to `components/` later is a clean-up, not this spec's job):
   - `Title` → `TextInput` `required maxLength={60}` placeholder `"e.g. Work"` `className="my-0.5 w-full"`.
   - `Date` (**once only**) → `TextInput type="date" required className="my-0.5 w-full"` —
     the transaction form's date treatment, native picker.
   - `Days` (**weekly only**) → `WeekdayChips` (below).
   - `Day` (**monthly only**) → `DayOfMonthGrid` (below) + hint.
   - `Starts` → `TextInput type="time" required className="my-0.5"` (natural width, not `w-full`).
   - `Ends` → `TextInput type="time" required className="my-0.5"`.
   - `Owner` → `SegmentedControl` with member names + `{ value: "everyone", label: "Everyone" }`;
     value `ownerId ?? "everyone"`. **Deliberately not reusing `OwnerPicker`**: its last option
     says "Joint", which is budget vocabulary; calendar's null means "whole household" → "Everyone".
     Same component, correct word.
   - `Memo` → `TextInput` `maxLength={200}` placeholder `"Optional note"` `className="my-0.5 w-full"`.
4. **Error line**: `{error && <p className="text-sm text-rose-600 dark:text-rose-400">{errorMessage(error)}</p>}`
   with `const error = save.error ?? remove.error` — the app's single-error-line convention; the
   API's `{ error }` strings ("End time must be after start time", "Time must look like 18:30")
   surface verbatim through `errorMessage()`.
5. **Actions**: edit mode adds the ghost Delete first (transaction-form pattern):

   ```
   <div className="flex gap-2">
     {rule && <Button variant="ghost" onClick={deleteEvent} disabled={remove.isPending}>Delete</Button>}
     <Button type="submit" disabled={!canSave || save.isPending} className="flex-1">Save</Button>
   </div>
   ```

### WeekdayChips (new, feature-local inside `event-form.tsx`)

`SegmentedControl` is single-select, so a 7-way toggle needs its own small control — feature-local
because nothing else will ever use it:

```
<div className="flex w-full gap-1 py-1" role="group" aria-label="Days of the week">
  {WEEKDAYS.map(({ iso, letter, name }) => (        // iso 1..7, letter M T W T F S S
    <button type="button" aria-pressed={selected.includes(iso)} aria-label={name}
      className={`flex size-10 items-center justify-center rounded-full text-sm font-medium ${
        selected.includes(iso)
          ? "bg-(--accent-600) text-white"                       // Button primary / FAB fill
          : "bg-stone-100 text-stone-500 dark:bg-stone-800 dark:text-stone-400"}`}>
      {letter}
    </button>
  ))}
</div>
```

7 × `size-10` + gaps ≈ 316px — fits a 390px phone sheet without wrapping. Tapping toggles
membership in a `number[]`. Zero selected is invalid (§below).

### DayOfMonthGrid (new, feature-local inside `event-form.tsx`)

A native `<select>`/number input is worse on mobile and breaks the visual language; 31 explicit
buttons are 5 rows of clear taps:

```
<div className="w-full py-1">
  <div className="grid grid-cols-7 gap-1" role="group" aria-label="Day of month">
    {days1to31.map(d => (
      <button type="button" aria-pressed={d === value} aria-label={`Day ${d}`}
        className={`h-9 rounded-lg text-sm font-medium ${d === value
          ? "bg-(--accent-600) text-white"
          : "bg-stone-100 text-stone-600 hover:bg-stone-200 dark:bg-stone-800 dark:text-stone-300"}`}>
        {d}
      </button>
    ))}
  </div>
  {value >= 29 && <p className="mt-2 text-xs text-stone-500">Shorter months use their last day.</p>}
</div>
```

The hint appears exactly when clamping is in play (29–31) and mirrors the API/schema rule
(31 → Feb 28/29).

### Time entry: native inputs, NOT a keypad — decision + justification

**Use `<input type="time">` via `TextInput` inside FieldRows.** `AmountKeypad` was studied and
rejected for times:

- `AmountKeypad` encodes *cents*: digits fill right-to-left, `00` inserts whole dollars, max
  `99_999_999_99`. Times are fixed-width `HH:MM` base-60 with a colon position — none of that
  machinery transfers; a keypad would be a new component with colon-aware insertion, 59-minute
  clamps and an am/pm toggle, i.e. a lot of new UI.
- The app's precedent for calendar-ish input is native: the transaction form uses
  `TextInput type="date"`. `type="time"` is its sibling — same component, same FieldRow, platform
  pickers on iOS/Android, keyboard support on desktop, zero new components, free localisation.
- The only real validation (end > start) is client-gated in `canSave` and enforced by the API with
  the message shown via the error line.

### Validation & submission

`canSave` (drives the disabled Save, like `disabled={!input}` in `TransactionForm`):

- title non-empty (HTML `required` backs this up),
- weekly ⇒ ≥ 1 weekday,
- monthly ⇒ day chosen (always is, grid preselects nothing only if user clears — they can't; grid
  always has a value),
- `endTime > startTime` (string compare on `HH:MM` works),
- once ⇒ date non-empty.

Submit builds the API's discriminated-union input **in full** (PATCH replaces completely —
pattern fields that don't apply are omitted, `ruleColumns` nulls them server-side):
`{ recurrence, title, memo: memo || null, ownerId: ownerId ?? null, startTime, endTime, ...pattern }`
with `startTime/endTime` as `"HH:MM"` (the API regex; Postgres echoes `"HH:MM:SS"` back — all
formatters strip seconds). Mutations: `useSaveEvent` (POST/PATCH on id), `useDeleteEvent` —
`use-events.ts`, plain `useMutation` + `invalidateQueries({ queryKey: ["calendar"] })` (the
`use-members.ts` pattern; one key covers events + all occurrence ranges).

### Delete

`if (!rule || !confirm("Delete this event and all its occurrences?")) return;` →
`remove.mutate(rule.id, { onSuccess: onDone })`. `window.confirm` + ghost Button — exactly the
transaction form's destructive pattern, with the all-occurrences scope in the message.

---

## 7. Home widget — `features/calendar/calendar-home-widget.tsx`

Registered as `calendarTool.HomeWidget`; renders inside `ToolWidget`'s card, which links the whole
card to `/calendar` (tap-through is the card link — no extra wiring; any inner link needs
`relative`, per `ToolWidget`'s docs).

Data: `useOccurrences(todayIso(), addDays(todayIso(), 6))` — a 7-day window covers "today" and
"next up". Mirrors `BudgetHomeWidget`'s state ladder exactly:

```tsx
if (isPending) return <Skeleton className="h-16" />;
if (isError) return <p className="text-sm text-stone-500">Couldn't load the calendar.</p>;
```

Content (matches the hub mockup's card: label "Today", main row `7:30 pm · Dinner at Maya's`,
muted second row):

- **Today has occurrences** — label `"Today"` (`text-xs text-stone-500`):
  - main row `text-sm`: `<span className="tabular-nums text-stone-500">{formatTime(start)}</span> · <span className="font-medium">{title}</span>` (+ ` ({member.name})` when owned — the mockup's "Dentist (Alex)" voice; members via `useMembers()`),
  - if >1 today, muted second row: `"+{n} more today"`.
- **Today empty, something within 7 days** — label `"Next up"`:
  - one muted row: `{dayLabel} · {title}`, `dayLabel` = `"Tomorrow"`, else the short weekday
    (`"Fri"`), else `shortDate`-style `"Dec 15"` (all ≤ 7 days out, so weekday is enough).
- **Nothing in the window**: `text-sm text-stone-500` `"Nothing on the calendar yet."` +
  `<Link to="/calendar" className="relative text-sm font-medium text-sky-700 dark:text-sky-300">+ Add an event</Link>`
  — the budget widget's "Add an account" arrangement (`relative` beats the card-wide link; sky
  because that's this tool's colour, where budget hard-codes emerald).

---

## 8. States & feedback matrix

| Surface | Loading | Empty | Error |
| --- | --- | --- | --- |
| Month page | `Skeleton className="h-96"` (first load); `keepPreviousData` = no flash when switching | calendar has no rules → `EmptyState` "No events yet" + `+ Add first event` Button; month with no occurrences → normal grid | `EmptyState` `Couldn't load {monthName}` + `errorMessage` child + Retry Button |
| Week page | same | same | same, title `Couldn't load the week of {label}` |
| Day sheet | (data already loaded — page range query) | `EmptyState` "Nothing on this day" + bottom `+ Add event` Button | n/a |
| Event form | n/a (draft state) | n/a | rose `errorMessage` line above actions; Save disabled while `!canSave \|\| isPending` |
| Home widget | `Skeleton className="h-16"` | "Nothing on the calendar yet." + `+ Add an event` link | `Couldn't load the calendar.` |
| Offline | — | — | `OfflineBanner` (already in `AppShell`) shows the global amber banner; failed mutations surface through the form's error line (`errorMessage` fallback covers network errors) |

No calendar-specific offline UI — the banner is the app's answer, and the form error line is the
per-action answer.

---

## 9. Component mapping

Existing components are reused untouched; the only new *shared* component is none — everything new
is either a feature file or feature-local markup.

| Screen element | Component / file | Status |
| --- | --- | --- |
| App frame, accent vars, tab bar, sidebar | `features/shell/app-shell.tsx`, `tab-bar.tsx`, `sidebar.tsx` | existing, automatic via `tools` |
| Tool card on Home | `features/home/tool-widget.tsx` + `IconTile` | existing, automatic |
| Calendar layout header (tile, title, Month/Week tabs) | `IconTile`, `SubNavLink`, `Button`, header pattern of `budget-layout.tsx` | existing |
| FAB | `components/fab.tsx` | existing |
| Desktop "+ Event" button | `components/button.tsx` | existing |
| Month switcher | `components/month-switcher.tsx` | existing, as-is |
| Week switcher | `features/calendar/week-switcher.tsx` | **new, feature-local** — `MonthSwitcher` is month-bound (month name, `shiftMonth`, month Today pill) and weeks cross months; single consumer, so not `components/`. Same anatomy/classes. |
| Month grid, day cells, chips, "+n more" | plain markup in `month-page.tsx` (+ `Card`) | new markup, no shared component needed |
| Week agenda, day headers, rows | plain markup in `week-page.tsx` (+ `Card`, `Avatar`) | new markup |
| Day sheet | `components/sheet.tsx`, `EmptyState`, `Button`, `Avatar` | existing |
| Recurrence pill | plain span (register-row flag classes) | new markup |
| Event sheet frame | `components/sheet.tsx` (via `event-sheet.tsx`, transaction-sheet pattern) | existing |
| Repeat control | `components/segmented-control.tsx` | existing |
| Owner control | `components/segmented-control.tsx` with "Everyone" | existing (`OwnerPicker` deliberately NOT reused — its "Joint" label is budget vocabulary) |
| Field rows | `features/budget/shared/field-row.tsx` | existing (imported cross-feature; generic despite its home) |
| Title / date / memo / time inputs | `components/text-input.tsx` (`type=text`, `type=date`, `type=time`) | existing |
| Weekday chip row | `WeekdayChips` local to `event-form.tsx` | **new, feature-local** — multi-select; `SegmentedControl` is single-select |
| Day-of-month picker | `DayOfMonthGrid` local to `event-form.tsx` | **new, feature-local** — 31 buttons beat native select/number on mobile and match the app's chip/tile language |
| Time entry | native `type="time"` (see §6 justification) | existing; no keypad |
| Error line | `lib/error-message.ts` + rose `<p>` (transaction-form pattern) | existing |
| Home widget | `features/calendar/calendar-home-widget.tsx` | **new** — the `HomeWidget` slot itself is new per tool by design (`BudgetHomeWidget` precedent) |
| Skeletons | `components/skeleton.tsx` | existing |
| Empty states | `components/empty-state.tsx` | existing |
| Owner avatars | `components/avatar.tsx` (+ `useMembers`) | existing |
| Offline banner | `features/system/offline-banner.tsx` | existing, global |
| Destructive confirm | `window.confirm` (transaction-form precedent) | existing pattern |

Files NOT touched: anything in `components/`, all budget/household/home feature code (except
`tools.ts` + `router.tsx` registration).

---

## 10. Interaction flows

1. **FAB → create**: FAB (phones) or desktop "+ Event" → `EventSheet` (new mode, date = today,
   times default `09:00`–`10:00`, repeat `none`) → Save → POST → invalidate `["calendar"]` →
   sheet closes (`onDone`), grid/week refresh in place.
2. **Day → sheet**: tap month cell or week day header → page sets sheet state
   `{ kind: "day", date }` → `DaySheet` lists that day's occurrences (from the already-loaded range
   query, filtered by date — no extra request).
3. **Occurrence → edit**: tap a row in the day sheet or week agenda → page sets
   `{ kind: "edit", rule }` (rule from `useEvents()` by `eventId`) → `EventSheet` edit mode:
   "Editing changes every occurrence" note, all fields prefilled, Delete ghost button. Save →
   PATCH (full input) → invalidate → close. Delete → `confirm("Delete this event and all its
   occurrences?")` → DELETE → invalidate → close.
4. **Day sheet → add**: "+ Add event" swaps the same page sheet state to `{ kind: "new", date }`
   (replace, not stack) → form with that date prefilled.
5. **Page sheet state** (each page owns one union, `PlanSheet` pattern):

   ```ts
   type CalendarSheet =
     | { kind: "day"; date: string }
     | { kind: "edit"; rule: EventRule }
     | { kind: "new"; date?: string };   // FAB/layout sheet lives in CalendarLayout without date
   ```

6. **Month/Week switch**: layout's `SubNavLink`s (§2 param derivation); in-view navigation via
   `MonthSwitcher` / `WeekSwitcher` → `navigate` → new range query with `keepPreviousData`.
   Today pill in either switcher jumps to the current month / week.
7. **Selected-day highlight**: tapping a cell sets `selected` (ring); cleared on month change.
   purely cosmetic orientation while the sheet's backdrop is up.

---

## Appendix A — new files & pure helpers

New: `features/calendar/{calendar-layout,month-page,week-page,day-sheet,event-sheet,event-form,week-switcher,calendar-home-widget}.tsx`,
`features/calendar/{use-events,use-occurrences}.ts`, `features/calendar/calendar-dates.ts`.
Modified: `src/tools.ts` (+`calendarTool`), `src/router.tsx` (+layout & 3 routes).

`calendar-dates.ts` (pure, no React — mirrors `plan-grid.ts`'s role):

- `monthGrid(month: string): MonthCell[]` — 42 cells `{ iso, inMonth }`, Monday-first.
- `monthRange(month): { from, to }` — first/last cell iso (the query range).
- `weekStart(iso): string`, `shiftWeek(iso, weeks): string`, `weekLabel(startIso, endIso): string`.
- `addDays(iso, n): string`.
- `formatTime(t)` → `"9:00 am"` (strip `:SS`, 12-hour, lower-case `am`/`pm`).
- `formatTimeChip(t)` → `"9:00a"` (same, compact).
- `formatTimeRange(start, end)` → `"7:30 – 8:30 pm"` / `"11:30 pm – 12:15 am"`.
- `weekdayRuns(weekdays: number[])` → `"Mon–Fri"` / `"Mon, Wed, Fri"`.
- `ordinalDay(n)` → `"the 31st"`.

Query keys: `["calendar","events"]`; `["calendar","occurrences",from,to]`. Mutations invalidate
`["calendar"]`. Types via `InferResponseType`/`InferRequestType` on
`api.calendar.events.$get`, `api.calendar.events[":id"].$patch/$delete`,
`api.calendar.occurrences.$get` (hono client, `parseResponse`) — the routes are already mounted in
`apps/api/src/app.ts`.

## Appendix B — accessibility checklist

- Day cells: single button per day, `aria-label` = long date + event count; chips/+n are spans.
- Weekday chips & day-of-month buttons: `aria-pressed` toggles inside labelled `role="group"`.
- Week/day rows: buttons with time-range + title in `aria-label`.
- Sheets: `<dialog>` gives focus trap + Escape (built into `Sheet`).
- All times `tabular-nums`; today is announced via cell labels (colour is not the only signal).