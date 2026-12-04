/** Simple inline illustrations for the sampling guide. Decorative: the steps carry the meaning. */
const C = { soil: '#7a5236', soilLight: '#c9a67f', leaf: '#2e7d4f', shoot: '#b7d96b', ink: '#12372a', sky: '#dfeef5', paper: '#fcefd0' }

export const ART = {
  zigzag: () => (
    <svg viewBox="0 0 240 150" role="img" aria-label="Field with a zig-zag path and sampling points">
      <rect width="240" height="150" rx="14" fill={C.soilLight} opacity=".45" />
      <rect x="14" y="14" width="212" height="122" rx="6" fill="#dcefdc" stroke={C.leaf} strokeWidth="2" />
      <path d="M30 28 L205 52 L30 76 L205 100 L30 124" fill="none" stroke={C.ink} strokeWidth="2" strokeDasharray="5 5" />
      {[[30, 28], [118, 40], [205, 52], [118, 64], [30, 76], [118, 88], [205, 100], [118, 112], [30, 124]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="6" fill={C.soil} stroke="#fff" strokeWidth="2" />)}
    </svg>
  ),
  vcut: () => (
    <svg viewBox="0 0 240 150" role="img" aria-label="Soil cross-section showing a V-shaped hole and a slice taken from its side">
      <rect width="240" height="150" rx="14" fill={C.sky} />
      <rect x="0" y="46" width="240" height="104" fill={C.soil} />
      <rect x="0" y="40" width="240" height="10" fill={C.leaf} />
      <path d="M70 46 L120 112 L170 46 Z" fill="#f6efe6" />
      <path d="M120 112 L170 46 L158 46 L116 104 Z" fill={C.soilLight} />
      <path d="M190 52 v52 M184 98 l6 8 l6 -8" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" />
      <text x="196" y="82" fill="#fff" fontSize="13" fontWeight="700">15 cm</text>
    </svg>
  ),
  mix: () => (
    <svg viewBox="0 0 240 150" role="img" aria-label="Soil spread in four parts, two opposite parts removed">
      <rect width="240" height="150" rx="14" fill={C.paper} />
      <circle cx="120" cy="75" r="54" fill={C.soilLight} />
      <path d="M120 21 V129 M66 75 H174" stroke="#fff" strokeWidth="4" />
      <path d="M120 75 L120 21 A54 54 0 0 1 174 75 Z" fill={C.soil} />
      <path d="M120 75 L120 129 A54 54 0 0 1 66 75 Z" fill={C.soil} />
      <path d="M120 75 L66 75 A54 54 0 0 1 120 21 Z" fill="none" /><text x="140" y="56" fill="#fff" fontSize="12" fontWeight="700">keep</text><text x="76" y="106" fill="#fff" fontSize="12" fontWeight="700">keep</text>
      <text x="82" y="56" fill={C.ink} fontSize="12" fontWeight="700">discard</text><text x="128" y="106" fill={C.ink} fontSize="12" fontWeight="700">discard</text>
    </svg>
  ),
  label: () => (
    <svg viewBox="0 0 240 150" role="img" aria-label="Sample bag with a label">
      <rect width="240" height="150" rx="14" fill="#f1f5ee" />
      <path d="M70 34 h100 l8 96 a8 8 0 0 1 -8 8 h-100 a8 8 0 0 1 -8 -8 Z" fill="#fff" stroke={C.ink} strokeWidth="3" />
      <path d="M66 34 h108" stroke={C.ink} strokeWidth="6" strokeLinecap="round" />
      <rect x="86" y="62" width="68" height="52" rx="5" fill={C.paper} stroke={C.soil} />
      {[74, 86, 98].map((y, i) => <path key={y} d={`M94 ${y} h${i === 2 ? 30 : 46}`} stroke={C.soil} strokeWidth="3" strokeLinecap="round" />)}
    </svg>
  ),
  lab: () => (
    <svg viewBox="0 0 240 150" role="img" aria-label="Building representing a soil testing lab or agriculture office">
      <rect width="240" height="150" rx="14" fill={C.sky} />
      <rect x="50" y="52" width="140" height="78" fill="#fff" stroke={C.ink} strokeWidth="3" />
      <path d="M40 54 L120 22 L200 54 Z" fill={C.leaf} />
      {[68, 108, 148].map((x) => <rect key={x} x={x} y="68" width="22" height="26" fill={C.sky} stroke={C.ink} strokeWidth="2" />)}
      <rect x="104" y="100" width="32" height="30" fill={C.soil} />
    </svg>
  ),
  phone: () => (
    <svg viewBox="0 0 240 150" role="img" aria-label="Phone showing soil values being entered">
      <rect width="240" height="150" rx="14" fill="#eef7ec" />
      <rect x="86" y="10" width="68" height="130" rx="12" fill={C.ink} />
      <rect x="92" y="22" width="56" height="106" rx="5" fill="#fff" />
      {[34, 54, 74, 94].map((y) => <g key={y}><rect x="98" y={y} width="44" height="12" rx="3" fill="#dcefdc" /><rect x="98" y={y} width="20" height="12" rx="3" fill={C.leaf} /></g>)}
      <circle cx="120" cy="134" r="2.5" fill="#fff" />
    </svg>
  ),
}
