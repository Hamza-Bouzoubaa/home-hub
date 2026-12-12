import { Link } from "@tanstack/react-router";
import { AvatarStack } from "../../components/avatar-stack";
import { CoverImage } from "../household/cover-image";
import type { Household } from "../household/use-household";
import type { Member } from "../household/use-members";
import { SeasonalOverlay } from "./seasonal-overlay";

/** From the device clock: 5–11 morning, 12–16 afternoon, 17–21 evening, otherwise night. */
function greetingFor(date: Date) {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) return "Good morning";
  if (hour >= 12 && hour < 17) return "Good afternoon";
  if (hour >= 17 && hour < 22) return "Good evening";
  return "Good night";
}

type CoverHeroProps = {
  /** undefined while loading: the greeting shows right away, the picture once it is known. */
  household: Household | undefined;
  members: Member[];
  me: Member | undefined;
};

/** The top of Home: cover photo, household name, a greeting by name, today's date. */
export function CoverHero({ household, members, me }: CoverHeroProps) {
  const now = new Date();
  const hasPhoto = Boolean(household?.coverImage);
  // Light text with a shade over a photo; dark text on the pale drawn house.
  const glass = hasPhoto
    ? "border-white/30 bg-white/20 text-white"
    : "border-white/80 bg-white/60 text-orange-900";

  return (
    <section
      className={`relative -mx-4 -mt-6 flex h-80 flex-col justify-between overflow-hidden rounded-b-3xl bg-stone-200 p-5 md:mx-0 md:mt-0 md:h-72 md:rounded-3xl md:p-7 dark:bg-stone-800 ${hasPhoto ? "text-white" : "text-orange-950"}`}
    >
      {household && <CoverImage coverImage={household.coverImage} />}
      <SeasonalOverlay date={now} />
      {hasPhoto && (
        <div className="absolute inset-0 bg-linear-to-t from-stone-900/60 via-stone-900/5 to-stone-900/25" />
      )}

      <div className="relative flex items-center justify-between gap-3">
        <span
          className={`truncate rounded-full border px-3 py-1.5 text-sm font-semibold backdrop-blur ${glass}`}
        >
          🏡 {household?.name ?? "Our home"}
        </span>
        <div className="flex items-center gap-3">
          <Link
            to="/settings"
            className={`hidden h-9 items-center rounded-xl border px-3 text-sm font-medium backdrop-blur md:inline-flex ${glass}`}
          >
            📷 Change cover
          </Link>
          <Link to="/settings" aria-label="People">
            <AvatarStack people={members} />
          </Link>
        </div>
      </div>

      <div className="relative">
        <h1 className="text-3xl font-bold tracking-tight drop-shadow-sm md:text-4xl">
          {greetingFor(now)}
          {me && (
            <>
              ,<br className="md:hidden" /> {me.name}
            </>
          )}
        </h1>
        <p className="mt-1 text-sm opacity-90">
          {now.toLocaleDateString("en-CA", { weekday: "long", month: "long", day: "numeric" })}
        </p>
      </div>
    </section>
  );
}
