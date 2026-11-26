import './NoelArt.css'

export const noelOutfits: Record<string, string> = {
  santa: '#bd5a59', rudolph: '#b58766', elf: '#659378', snowman: '#eff6f5',
  gingerbread: '#bd885e', nutcracker: '#a64f5c', angel: '#f2e5bd', 'ice-queen': '#a4a9d9',
}

export function NoelBackdrop({ role }: { role: string }) {
  if (role === 'rudolph') return <g strokeLinejoin="round" strokeLinecap="round">
    <path d="M49 53Q30 40 32 20m8 25 4-13m-10 4-10-5M111 53q19-13 17-33m-8 25-4-13m10 4 10-5"
      stroke="#916b53" strokeWidth="4"/>
    <g className="noel-ear noel-ear-left">
      <path d="M49 54Q37 42 21 45q0 12 21 13Z" fill="#d5a381" stroke="#916b53" strokeWidth="1.4"/>
      <path d="M27 47q8 0 15 7" stroke="#e9ba9a" strokeWidth="2"/>
    </g>
    <g className="noel-ear noel-ear-right">
      <path d="M111 54q12-12 28-9 0 12-21 13Z" fill="#d5a381" stroke="#916b53" strokeWidth="1.4"/>
      <path d="M133 47q-8 0-15 7" stroke="#e9ba9a" strokeWidth="2"/>
    </g>
  </g>
  if (role === 'angel') return <g fill="#fff6df" stroke="#c9b483" strokeWidth="1.4">
    <path className="noel-wing noel-wing-left" d="M58 124Q18 122 18 91Q32 92 43 104Q36 89 33 81Q55 84 65 115Z"/>
    <path className="noel-wing noel-wing-right" d="M102 124Q142 122 142 91Q128 92 117 104Q124 89 127 81Q105 84 95 115Z"/>
  </g>
  if (role === 'ice-queen') return <path d="M58 97Q42 111 33 136Q80 151 127 136Q118 111 102 97Z" fill="#d7def6" stroke="#949bc7" strokeWidth="1.4"/>
  return null
}

export function NoelHeadwear({ role }: { role: string }) {
  switch (role) {
    case 'santa': return <g strokeWidth="1.5" strokeLinejoin="round">
      <path d="M44 53Q44 35 65 23Q81 13 103 21Q119 24 129 46L119 51Q110 35 102 38L113 53Z" fill="#c45c5c" stroke="#974846"/>
      <path d="M102 38q-7-7-16-7" stroke="#9e484b" strokeLinecap="round"/>
      <path d="M43 53Q77 42 113 51Q118 53 117 60Q116 64 111 63Q78 54 46 65Q41 66 39 61Q38 56 43 53Z" fill="#fff7e6" stroke="#cbb8a2"/>
      <circle className="noel-santa-pom" cx="127" cy="49" r="7" fill="#fff7e6" stroke="#cbb8a2"/>
    </g>
    case 'elf': return <g className="noel-elf-hat" strokeWidth="1.3" strokeLinejoin="round">
      <path d="M44 55Q55 26 81 25Q105 15 124 39L105 28Q108 42 116 53L101 49L93 58L80 50L66 58L55 49Z" fill="#689675" stroke="#486b51"/>
      <path d="m44 55 11-6 11 9 14-8 13 8 8-9 15 4 2 7-17-4-8 9-13-8-14 8-11-9-11 6Z" fill="#b85559" stroke="#9c4d4e"/>
      <circle cx="123" cy="39" r="5" fill="#efcc78" stroke="#ac8641"/>
    </g>
    case 'snowman': return <g className="noel-snow-hat" stroke="#554c55" strokeWidth="1.4">
      <path d="m55 50 3-24 42-3 8 26Z" fill="#64606b"/>
      <path d="m56 44 48-4 3 8-52 6Z" fill="#c56a67" stroke="none"/>
      <path d="M47 53q31-9 68-4" strokeWidth="6" strokeLinecap="round"/>
    </g>
    case 'gingerbread': return <g className="noel-chef-hat" fill="#fff2de" stroke="#c79e7b" strokeWidth="1.4">
      <path d="M57 49 55 40Q41 34 50 24q8-8 18-4 10-12 23-2 13-3 18 6 7 10-5 16l-3 9Z"/>
      <path d="M61 43q18-5 38 0" stroke="#d9b7a0"/>
    </g>
    case 'nutcracker': return <g className="noel-soldier-hat" stroke="#654e57" strokeWidth="1.4">
      <path d="m52 51-2-27q31-9 61 0l-3 27Z" fill="#625260"/>
      <path d="M52 47q29 7 56 0M63 29q17-4 34 0" stroke="#e9c27b"/>
      <path d="M48 53q32 7 64-1" strokeWidth="5" strokeLinecap="round"/>
      <path d="m80 27 5 6-5 6-5-6Z" fill="#edc67c" stroke="none"/>
    </g>
    case 'angel': return <ellipse className="noel-halo" cx="80" cy="6" rx="23" ry="4.5" stroke="#d6b267" strokeWidth="3"/>
    case 'ice-queen': return <g className="noel-crown" strokeLinejoin="round">
      <path d="m48 46-4-15 18 9 8-12 10-13 10 13 8 12 18-9-4 15q-31 12-64 0Z" fill="#c4d6f3" stroke="#7889b8" strokeWidth="1.4"/>
      <path d="m80 25 5 10-5 8-5-8Z" fill="#f8f2ff" stroke="#a197ce"/>
    </g>
    default: return null
  }
}

const winterMittens = '#fff3de'
const pineappleHands = '#ffdb87'

function Mittens({ left = 58, right = 102, y = 123, color = pineappleHands }: {
  left?: number; right?: number; y?: number; color?: string
}) {
  return <g fill={color} stroke="#c49d6e" strokeWidth="1.1">
    <ellipse cx={left} cy={y} rx="6.5" ry="7" transform={`rotate(-22 ${left} ${y})`}/>
    <ellipse cx={right} cy={y} rx="6.5" ry="7" transform={`rotate(22 ${right} ${y})`}/>
  </g>
}

export function SantaBeard(){
 return <>
      <path d="M54 89Q65 93 80 89q15 4 26 0-3 18-15 19-5 6-11 4-7 2-12-4-11-2-14-19Z" fill="#fff8ea" stroke="#d6c0a6" strokeWidth="1.2"/>
      <path d="M80 90q-6-6-12-1l-5 2q9 5 17-1 8 6 17 1l-5-2q-6-5-12 1Z" fill="#f5e6d1" stroke="#d4bea4" strokeWidth=".8"/>
      <path d="M77 96q3 3 6 0" stroke="#a36e61" strokeWidth="1.3"/>
 </>
}

export function NoelDetails({ role }: { role: string }) {
  return <g aria-hidden="true" strokeLinejoin="round" strokeLinecap="round">
    {role === 'santa' && <>
      <SantaBeard/>
      <g className="noel-santa-gift">
        <path d="m57 115 10 9m36-9-10 9" stroke="#a75154" strokeWidth="9"/>
        <rect x="64" y="116" width="32" height="22" rx="4" fill="#65936f" stroke="#446d53" strokeWidth="1.2"/>
        <path d="M80 117v20m-15-13h30m-15-7q-13-1-9-6 4-4 9 6 6-10 10-6 3 5-10 6" stroke="#f5d58a" strokeWidth="2"/>
        <Mittens left={66} right={94} y={127} color={winterMittens}/>
      </g>
    </>}
    {role === 'rudolph' && <>
      <g className="noel-nose"><ellipse cx="80" cy="86" rx="8" ry="6" fill="#c95e61"/><circle cx="78" cy="84" r="2" fill="#ffe4cc"/></g>
      <path d="M71 117q9-13 18 0l2 8H69Z" fill="#ebc878" stroke="#a78654"/>
      <circle cx="80" cy="128" r="3" fill="#b18750"/>
      <Mittens color="#f2d1aa"/>
    </>}
    {role === 'elf' && <>
      <ellipse cx="58" cy="124" rx="6.5" ry="7" fill={winterMittens} stroke="#c49d6e"/>
      <g className="noel-candy">
        <path d="M96 116q7 4 7 10" stroke="#587f66" strokeWidth="9"/>
        <path d="M102 140v-25q0-12 8-12 7 0 7 7" stroke="#b65a5b" strokeWidth="8"/>
        <path d="M102 140v-25q0-12 8-12 7 0 7 7" stroke="#fff4e5" strokeWidth="4" strokeDasharray="4 6"/>
        <path d="M99 123q4-3 8 1 2 5-1 7l-6-1q-4-2-1-7Z" fill={winterMittens} stroke="#c49d6e"/>
      </g>
    </>}
    {role === 'snowman' && <>
      <path d="m77 84 22 6-22 3Z" fill="#e8a16c" stroke="#bc8156"/>
      <path d="M55 109q25 8 50 0" stroke="#be6264" strokeWidth="8"/>
      <path className="noel-scarf-tail" d="m92 111 11 0 5 21-11 2Z" fill="#bb5c63" stroke="#984d59"/>
      <circle cx="80" cy="125" r="3" fill="#716371"/><circle cx="80" cy="135" r="2.5" fill="#716371"/>
      <Mittens color="#f7f8ed"/>
    </>}
    {role === 'gingerbread' && <>
      <path d="M60 132q10-6 20 0t20 0" stroke="#fff0d7" strokeWidth="2" opacity=".85"/>
      <ellipse cx="58" cy="123" rx="6.5" ry="7" fill={pineappleHands} stroke="#c49d6e"/>
      <g className="noel-whisk">
        <path d="M94 119l10 8" stroke="#a67856" strokeWidth="9"/>
        <path d="m103 137 4-15m0 0q-7-8 3-15 8 7-3 15Zm0 0 3-15" stroke="#846753" strokeWidth="2"/>
        <path d="M99 125q5-3 8 0l2 4q-2 4-7 3-4-2-3-7Z" fill={pineappleHands} stroke="#c49d6e"/>
      </g>
    </>}
    {role === 'nutcracker' && <>
      <path d="M58 121h44m-38 8h32" stroke="#f0ce85" strokeWidth="2"/>
      <ellipse cx="58" cy="125" rx="6.5" ry="7" fill={winterMittens} stroke="#c49d6e"/>
      <g className="noel-sceptre">
        <path d="M97 118l12 7" stroke="#934452" strokeWidth="9"/>
        <path d="m106 140 10-28" stroke="#ac8357" strokeWidth="3"/>
        <circle cx="117" cy="108" r="6" fill="#94b69b" stroke="#c6a063" strokeWidth="2"/>
        <path d="M106 122q5-2 8 1 1 5-2 8l-6-1q-3-4 0-8Z" fill={winterMittens} stroke="#c49d6e"/>
      </g>
    </>}
    {role === 'angel' && <>
      <path d="m59 118 15 11m27-11-15 11" stroke="#d9c796" strokeWidth="8"/>
      <rect x="74" y="117" width="12" height="20" rx="2" fill="#fff8dc" stroke="#d0b77b"/>
      <path className="noel-candle" d="M80 118q-7-5 1-13 5 10-1 13Z" fill="#eeb771"/>
      <Mittens left={73} right={87} y={130}/>
    </>}
    {role === 'ice-queen' && <>
      <path d="m80 111 9 12-9 12-9-12Z" fill="#e8edff" stroke="#8c90c9"/>
      <Mittens color="#e4e8fc"/>
      <g className="noel-snowflakes" stroke="#8389bd" strokeWidth="1.5"><path d="M24 62v16m-7-12 14 8m-14 0 14-8M133 53v14m-6-10 12 6m-12 0 12-6M123 88v10m-5-5h10"/></g>
    </>}
  </g>
}

export function NoelBoxArt() {
  return <svg viewBox="0 0 240 250" role="img" aria-label="Hộp Dứa Đêm Noel với ruy băng vàng">
    <ellipse cx="120" cy="225" rx="83" ry="10" fill="#233e2c22"/>
    <path d="m48 80 142 1-5 132H54Z" fill="#a94f55" stroke="#794047" strokeWidth="2"/>
    <path d="m190 81 23-22-7 132-21 22Z" fill="#793b45" stroke="#68333d" strokeWidth="2"/>
    <path d="m48 80 25-23 140 2-23 22Z" fill="#bb6263" stroke="#794047" strokeWidth="2"/>
    <path d="m48 81 142 1-1 27H49Z" fill="#315f4c"/>
    <path d="m190 82 23-23-2 27-22 23Z" fill="#244d40"/>
    <path d="M107 58h24v155h-24Z" fill="#e4b976"/>
    <path d="M119 58Q74 56 84 39q12-17 35 19 22-36 37-23 12 16-37 23Z" fill="#efcb88" stroke="#ac7f4e" strokeWidth="2"/>
    <rect x="70" y="119" width="95" height="69" rx="9" fill="#f8efd6" stroke="#d4a967" strokeWidth="2"/>
    <path d="M118 128v27m-12-20 24 14m-24 0 24-14" stroke="#557c64" strokeWidth="2.5" strokeLinecap="round"/>
    <text x="118" y="174" textAnchor="middle" fontSize="13" fontWeight="800" fill="#814c4c">DỨA ĐÊM NOEL</text>
    <path d="m64 190 3 5 5 3-5 3-3 5-2-5-5-3 5-3Zm109-67 3 5 5 3-5 3-3 5-2-5-5-3 5-3Z" fill="#efcb88"/>
  </svg>
}
