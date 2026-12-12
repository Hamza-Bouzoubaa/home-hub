/** The drawn house shown until the household uploads its own cover photo. */
export function PlaceholderScene({ className = "" }: { className?: string }) {
  return (
    <svg
      // Wide enough for a desktop banner; a phone crops in on the house in the middle.
      viewBox="-200 0 800 300"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden
      className={`dark:brightness-75 ${className}`}
    >
      <defs>
        <linearGradient id="placeholder-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fde68a" />
          <stop offset=".55" stopColor="#fecaca" />
          <stop offset="1" stopColor="#fbcfe8" />
        </linearGradient>
      </defs>
      <rect x="-200" width="800" height="300" fill="url(#placeholder-sky)" />
      <circle cx="180" cy="132" r="64" fill="#fff7ed" opacity=".5" />
      <circle cx="180" cy="132" r="24" fill="#fff7ed" />
      <path d="M-200 232 Q-100 212 0 236 T200 226 T400 220 T600 230 V300 H-200Z" fill="#fbe3d6" />
      <rect x="-118" y="206" width="6" height="34" rx="3" fill="#fdba74" />
      <circle cx="-115" cy="198" r="20" fill="#fdba74" />
      <rect x="458" y="196" width="6" height="40" rx="3" fill="#fdba74" />
      <circle cx="461" cy="186" r="24" fill="#fed7aa" />
      <path d="M-200 258 Q-60 246 60 260 T260 258 T600 252 V300 H-200Z" fill="#fffaf5" />
      <rect
        x="236"
        y="186"
        width="96"
        height="64"
        rx="6"
        fill="#fff"
        stroke="#fdba74"
        strokeWidth="3"
      />
      <polygon points="226,190 284,146 342,190" fill="#fb923c" />
      <rect
        x="252"
        y="202"
        width="20"
        height="18"
        rx="3"
        fill="#fde68a"
        stroke="#fdba74"
        strokeWidth="2"
      />
      <rect x="296" y="208" width="20" height="42" rx="3" fill="#fdba74" />
      <rect x="310" y="150" width="12" height="22" fill="#fb923c" />
      <circle cx="318" cy="136" r="6" fill="#fff" opacity=".9" />
      <circle cx="326" cy="124" r="8" fill="#fff" opacity=".7" />
      <circle cx="336" cy="110" r="10" fill="#fff" opacity=".5" />
    </svg>
  );
}
