// Hero illustration: a student studying at a desk. Drawn as inline SVG
// and painted entirely with the site's design tokens (fill-accent,
// fill-surface, ...), so it follows the light/dark theme with no extra
// assets. The only fixed colors are skin and hair, which shouldn't
// change with the theme.
const SKIN = "#E7B38C";
const SKIN_SHADE = "#D49A72";
const HAIR = "#2B1E17";

export default function StudyIllustration() {
  return (
    <div className="relative mx-auto w-full max-w-md">
      <svg
        viewBox="0 0 520 440"
        role="img"
        aria-labelledby="study-illustration-title"
        className="h-auto w-full"
      >
        <title id="study-illustration-title">A student studying at a desk with books, a notebook and a laptop</title>

        {/* Backdrop */}
        <circle cx="260" cy="215" r="185" className="fill-accent/10" />
        <circle cx="260" cy="215" r="140" className="fill-accent/5" />

        {/* Circuit traces, matching the site background */}
        <g className="stroke-accent/30" strokeWidth="2" fill="none" strokeLinecap="round">
          <path d="M40 250 H90 L110 230 H150" />
          <path d="M480 180 H430 L410 160 H380" />
          <path d="M70 90 V130 L95 155" />
        </g>
        <g className="fill-accent/40">
          <circle cx="150" cy="230" r="4" />
          <circle cx="380" cy="160" r="4" />
          <circle cx="95" cy="155" r="4" />
        </g>

        {/* Chair back */}
        <rect x="196" y="186" width="128" height="150" rx="22" className="fill-surface-2 stroke-line" strokeWidth="2" />

        {/* Torso (sweater) */}
        <path d="M198 322 C198 272 218 248 260 248 C302 248 322 272 322 322 Z" className="fill-accent" />
        {/* Collar */}
        <path d="M244 249 L260 268 L276 249 Z" className="fill-surface" />

        {/* Neck */}
        <rect x="251" y="226" width="18" height="26" rx="6" fill={SKIN_SHADE} />

        {/* Head */}
        <circle cx="229" cy="206" r="7" fill={SKIN} />
        <circle cx="291" cy="206" r="7" fill={SKIN} />
        <circle cx="260" cy="203" r="31" fill={SKIN} />
        {/* Hair */}
        <path
          d="M228 204 C224 172 244 160 262 160 C284 160 298 176 292 204 C288 190 278 182 264 182 C252 182 242 186 236 196 C233 199 230 202 228 204 Z"
          fill={HAIR}
        />
        {/* Eyes looking down at the notebook */}
        <g stroke={HAIR} strokeWidth="2.5" fill="none" strokeLinecap="round">
          <path d="M244 207 q5 4 10 0" />
          <path d="M266 207 q5 4 10 0" />
        </g>
        {/* Glasses */}
        <g className="stroke-fg/70" strokeWidth="2" fill="none">
          <circle cx="249" cy="207" r="9" />
          <circle cx="271" cy="207" r="9" />
          <path d="M258 207 h4" />
        </g>
        {/* Smile */}
        <path d="M253 221 q7 5 14 0" stroke={SKIN_SHADE} strokeWidth="2.5" fill="none" strokeLinecap="round" />

        {/* Arms resting on the desk */}
        <g className="stroke-accent" strokeWidth="20" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M212 270 C196 292 198 312 222 316 L244 316" />
          <path d="M308 270 C322 290 320 306 300 310" />
        </g>
        {/* Notebook on the desk */}
        <path d="M196 312 L324 312 L334 324 L186 324 Z" className="fill-surface stroke-line" strokeWidth="2" />
        <path d="M260 312 V324" className="stroke-line" strokeWidth="2" />
        <g className="stroke-fg-subtle/60" strokeWidth="1.5">
          <path d="M206 316 H250" />
          <path d="M203 320 H248" />
          <path d="M270 316 H312" />
        </g>
        {/* Hands + pencil */}
        <circle cx="246" cy="314" r="9" fill={SKIN} />
        <path d="M296 312 L314 290" className="stroke-success" strokeWidth="5" strokeLinecap="round" />
        <circle cx="298" cy="309" r="9" fill={SKIN} />

        {/* Desk */}
        <rect x="46" y="324" width="428" height="16" rx="5" className="fill-fg/80" />
        <rect x="70" y="340" width="14" height="80" rx="4" className="fill-fg/60" />
        <rect x="436" y="340" width="14" height="80" rx="4" className="fill-fg/60" />

        {/* Book stack */}
        <rect x="74" y="304" width="96" height="20" rx="3" className="fill-success" />
        <rect x="82" y="286" width="84" height="18" rx="3" className="fill-accent" />
        <rect x="78" y="270" width="90" height="16" rx="3" className="fill-fg-subtle" />
        <g className="stroke-surface/80" strokeWidth="2">
          <path d="M86 314 H140" />
          <path d="M94 295 H134" />
          <path d="M90 278 H128" />
        </g>
        {/* Small plant on the books */}
        <path d="M112 270 L108 254 H136 L132 270 Z" className="fill-surface-2 stroke-line" strokeWidth="2" />
        <g className="fill-success">
          <ellipse cx="114" cy="242" rx="7" ry="13" transform="rotate(-25 114 242)" />
          <ellipse cx="130" cy="240" rx="7" ry="14" transform="rotate(22 130 240)" />
          <ellipse cx="122" cy="234" rx="6" ry="15" />
        </g>

        {/* Mug with steam */}
        <rect x="178" y="296" width="22" height="28" rx="4" className="fill-surface stroke-line" strokeWidth="2" />
        <path d="M200 302 h5 a6 6 0 0 1 0 12 h-5" fill="none" className="stroke-line" strokeWidth="3" />
        <g className="stroke-fg-subtle/60" strokeWidth="2" fill="none" strokeLinecap="round">
          <path d="M184 288 c-4 -6 4 -10 0 -16" />
          <path d="M194 288 c-4 -6 4 -10 0 -16" />
        </g>

        {/* Laptop (seen from behind) */}
        <path d="M348 240 H442 L448 314 H342 Z" className="fill-surface-2 stroke-line" strokeWidth="2" />
        <circle cx="395" cy="276" r="9" className="fill-accent/70" />
        <rect x="332" y="312" width="126" height="12" rx="4" className="fill-fg-subtle" />

        {/* Floating code card */}
        <g className="motion-safe:animate-float">
          <rect x="342" y="64" width="150" height="96" rx="14" className="fill-surface stroke-line" strokeWidth="2" />
          <circle cx="360" cy="82" r="4" className="fill-warn/70" />
          <circle cx="373" cy="82" r="4" className="fill-success/70" />
          <circle cx="386" cy="82" r="4" className="fill-accent/70" />
          <rect x="358" y="100" width="70" height="7" rx="3.5" className="fill-accent" />
          <rect x="370" y="116" width="92" height="7" rx="3.5" className="fill-fg-subtle/50" />
          <rect x="370" y="132" width="58" height="7" rx="3.5" className="fill-success" />
          <circle cx="470" cy="140" r="12" className="fill-success" />
          <path d="M464 140 l4 4 l8 -8" className="stroke-surface" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>

        {/* Floating complexity chip */}
        <g className="motion-safe:animate-float-slow">
          <rect x="28" y="160" width="118" height="38" rx="19" className="fill-surface stroke-line" strokeWidth="2" />
          <text
            x="87"
            y="184"
            textAnchor="middle"
            className="fill-accent font-mono"
            fontSize="15"
            fontWeight="600"
          >
            O(n log n)
          </text>
        </g>

        {/* Idea sparkles above the head */}
        <g className="fill-success">
          <path d="M318 132 l4 10 l10 4 l-10 4 l-4 10 l-4 -10 l-10 -4 l10 -4 Z" />
          <path d="M200 120 l3 7 l7 3 l-7 3 l-3 7 l-3 -7 l-7 -3 l7 -3 Z" />
        </g>
      </svg>
    </div>
  );
}
