// Four layers of flakes. The tile heights must match the snowfall keyframes in styles.css.
const snow = {
  backgroundImage: [
    "radial-gradient(circle at 12% 18%, #fff 1.4px, transparent 2.2px)",
    "radial-gradient(circle at 63% 41%, #fff 1.1px, transparent 1.9px)",
    "radial-gradient(circle at 37% 72%, rgb(255 255 255 / .8) 1.6px, transparent 2.4px)",
    "radial-gradient(circle at 86% 9%, rgb(255 255 255 / .9) 1.2px, transparent 2px)",
  ].join(", "),
  backgroundSize: "140px 120px, 110px 130px, 170px 150px, 90px 100px",
};

const winterMonths = [11, 0, 1];

/** Snow over the cover from December to February. It only falls when motion is welcome. */
export function SeasonalOverlay({ date }: { date: Date }) {
  if (!winterMonths.includes(date.getMonth())) return null;
  return (
    <div
      aria-hidden
      style={snow}
      className="pointer-events-none absolute inset-0 opacity-80 motion-safe:animate-snowfall"
    />
  );
}
