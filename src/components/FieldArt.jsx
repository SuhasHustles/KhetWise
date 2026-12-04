/** Decorative terraced field plots seen from above, drawn as furrow lines. */
const ROWS = Array.from({ length: 15 }, (_, i) => i)

export default function FieldArt({ className = '' }) {
  return (
    <svg viewBox="0 0 600 220" preserveAspectRatio="xMidYMax slice" className={className} aria-hidden>
      <path d="M0 92C120 40 230 125 360 82S520 40 600 70V220H0Z" fill="#1b4a37" />
      <path d="M0 140C110 100 250 175 380 128S540 105 600 120V220H0Z" fill="#23663f" />
      <path d="M0 184C140 148 260 215 400 176S550 160 600 168V220H0Z" fill="#2e7d4f" />
      <g stroke="#b7d96b" strokeOpacity=".35" strokeWidth="1.5" fill="none">
        {ROWS.map((i) => <path key={i} d={`M${i * 46 - 60} 230Q${i * 40 + 20} 190 ${i * 34 + 90} 168`} />)}
      </g>
      <circle cx="505" cy="38" r="22" fill="#e3a72f" />
    </svg>
  )
}
