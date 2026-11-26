import {memo} from 'react'
import './CafeScenery.css'
import {CAFE_TREE_POSITION} from '../shared/pet-cafe.mjs'

export const CAFE_GALLERY_POSITION={x:50,y:17}
const posters=[
 {id:'sql',x:365,label:'SQL',background:'#24463c',ink:'#aee1bf'},
 {id:'python',x:458,label:'PYTHON',background:'#253e46',ink:'#a4dcea'},
 {id:'dashboard',x:551,label:'DASHBOARD',background:'#f1f6eb',ink:'#39795c'},
] as const

function DataGallery(){
 return <g className="cafe-data-gallery">
  {posters.map(({id,x,label,background,ink})=><g key={id} data-data-poster={id} transform={`translate(${x} 89)`}>
   <rect x="2" y="4" width="84" height="62" rx="6" fill="#17382f"/>
   <rect width="84" height="62" rx="6" fill="#c9a46e" stroke="#1f483c" strokeWidth="1.5"/>
   <rect x="3" y="3" width="78" height="56" rx="4" fill={background}/>
   <text x="10" y="15" fill={ink} fontFamily="monospace" fontSize="7" fontWeight="700" letterSpacing="1">{label}</text>
   <path d="M10 21h64" stroke={ink} strokeWidth=".7" opacity=".45"/>
   {id==='sql'?<g stroke={ink} strokeWidth="1.7" fill="none">
    <ellipse cx="28" cy="30" rx="11" ry="4"/><path d="M17 30v15c0 5 22 5 22 0V30M17 37c0 5 22 5 22 0"/>
    <path d="M49 31h19m-19 7h13m-13 7h18" strokeLinecap="round"/>
   </g>:id==='python'?<g fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m27 33-6 6 6 6m30-12 6 6-6 6" stroke={ink}/><path d="m46 29-8 20" stroke="#efc779"/>
    <path d="M11 52h17m27 0h18" stroke="#739ba5" strokeWidth="1"/>
   </g>:<g fill="none">
    <path d="M12 29v22h59M12 37h59m-59 7h59" stroke="#c6d7c8" strokeWidth=".7"/>
    <path d="M19 47h8m4-6h8m4 2h8m5-9h8" stroke="#a6cda7" strokeWidth="4"/>
    <path d="m19 42 13-6 12 4 12-9 11-1" stroke={ink} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
   </g>}
  </g>)}
 </g>
}

const treeOrnaments=[
 [-9,-112,'#f5ca6d'],[12,-101,'#dd7e75'],[-22,-88,'#f8df9a'],[8,-85,'#f9d37e'],
 [29,-78,'#df8375'],[-31,-66,'#de8478'],[-12,-61,'#f5ce6b'],[17,-62,'#efd18c'],
 [36,-52,'#d8796e'],[-35,-45,'#e9c674'],[-7,-42,'#f4dc9d'],[17,-41,'#db8076'],
] as const

export function CafeChristmasTree(){
 return <svg className="pet-room-scenery" viewBox="0 0 1000 700" preserveAspectRatio="none" aria-hidden="true" style={{zIndex:Math.round(CAFE_TREE_POSITION.y)}}><g className="cafe-christmas-tree" transform={`translate(${CAFE_TREE_POSITION.x*10} ${CAFE_TREE_POSITION.y*7})`}>
  <ellipse cy="4" rx="66" ry="17" fill="#e6eee3" stroke="#d2ded1"/>
  <ellipse cy="7" rx="46" ry="10" fill="#315345" opacity=".15"/>
  <rect x="-7" y="-36" width="14" height="37" rx="4" fill="#8c6547"/>
  <path d="M-15-14h30l-3 16h-24Z" fill="#be8f69" stroke="#946746" strokeWidth="1.3"/>
  <g className="cafe-tree-crown">
  <path d="M-49-36Q-16-58 0-94q16 36 49 58-49 16-98 0Z" fill="#22614f" stroke="#204b3e" strokeWidth="2" strokeLinejoin="round"/>
  <path d="M-39-62Q-15-81 0-114q15 33 39 52-39 14-78 0Z" fill="#397c60" stroke="#245e4d" strokeWidth="1.8" strokeLinejoin="round"/>
  <path d="M-28-88Q-10-104 0-133q10 29 28 45-28 12-56 0Z" fill="#509773" stroke="#387960" strokeWidth="1.7" strokeLinejoin="round"/>
  <path d="M-15-100q15 10 32 4m-42 24q26 17 50 9m-60 12q33 20 67 11" fill="none" stroke="#f1cb79" strokeWidth="2.2" strokeLinecap="round"/>
  {treeOrnaments.map(([x,y,color])=><g key={x+':'+y}>
   <circle cx={x} cy={y} r="4.2" fill={color} stroke="#42624c" strokeWidth=".7"/>
   <circle className="cafe-tree-light" cx={x-1.1} cy={y-1.2} r="2" fill="#fff0c6" style={{animationDelay:`${(x+y)%6*.43}s`}}/>
  </g>)}
  <path className="cafe-tree-star" d="m0-151 3.7 8 8.7 1-6.4 6 1.6 8.7L0-131.5l-7.6 4.2 1.6-8.7-6.4-6 8.7-1Z" fill="#f3cb6e" stroke="#c09952" strokeWidth="1.2" strokeLinejoin="round"/>
  </g>
  <g transform="translate(-41 -16)">
   <rect width="24" height="19" rx="3" fill="#bc625d"/><path d="M10 0h4v19h-4Z" fill="#f5d48b"/><path d="M0 5h24" stroke="#f5d48b" strokeWidth="2"/>
  </g>
  <g transform="translate(21 -12)">
   <rect width="30" height="21" rx="3" fill="#dabe8d"/><path d="M13 0h4v21h-4Z" fill="#6f9a75"/><path d="M0 6h30" stroke="#6f9a75" strokeWidth="2"/>
  </g>
 </g></svg>
}

// Furniture, players and the scenery share the same 1000 × 700 world.
function CafeScenery(){return <svg className="pet-room-scenery" viewBox="0 0 1000 700" preserveAspectRatio="none" aria-hidden="true">
 <defs>
  <linearGradient id="cafe-modern-wall" x2="0" y2="1"><stop stopColor="#346455"/><stop offset="1" stopColor="#26483e"/></linearGradient>
  <linearGradient id="cafe-modern-glass" x2="0" y2="1"><stop stopColor="#9dbcc7"/><stop offset="1" stopColor="#d9e9e8"/></linearGradient>
  <pattern id="cafe-warm-tile" width="104" height="74" patternUnits="userSpaceOnUse">
   <rect width="104" height="74" fill="#eee4d6"/>
   <path d="M0 0h104M0 37h104M0 0v37m52 0v37" fill="none" stroke="#d7c6b2" strokeWidth=".75" opacity=".58"/>
  </pattern>
  <clipPath id="cafe-window-snow"><rect x="5" y="5" width="107" height="102" rx="7"/></clipPath>
  <pattern id="cafe-counter-slat" width="10" height="56" patternUnits="userSpaceOnUse"><rect width="10" height="56" fill="#bf9366"/><path d="M2 0v56" stroke="#dbb08a" strokeWidth="2"/></pattern>
 </defs>
 <rect width="1000" height="700" fill="#c3d3c5"/>
 <rect x="31" y="43" width="938" height="615" rx="28" fill="#597467" opacity=".23"/>
 <rect x="28" y="38" width="944" height="610" rx="24" fill="#668275" stroke="#4c6d5e" strokeWidth="2"/>
 <rect x="43" y="54" width="914" height="580" rx="16" fill="url(#cafe-warm-tile)"/>
 <path d="M44 219V71q0-17 17-17h878q17 0 17 17v148Z" fill="url(#cafe-modern-wall)"/>
 <path d="M45 218h910" stroke="#17392f" strokeWidth="10"/>
 <path d="M61 66h878" stroke="#acd3b1" strokeWidth="2" strokeLinecap="round"/>
 {[122,741].map(x=><g key={x} transform={`translate(${x} 83)`}>
  <rect width="117" height="112" rx="11" fill="#234237"/>
  <rect x="4" y="4" width="109" height="104" rx="8" fill="url(#cafe-modern-glass)"/>
  <path d="M5 79q21-18 42 0t66-6v27q0 8-8 8H13q-8 0-8-8Z" fill="#c5dbe1"/>
  <path d="M5 91q21-8 41-5 31 5 66-4v18q0 8-8 8H13q-8 0-8-8Z" fill="#eaf0ef"/>
  <g className="cafe-window-snow" clipPath="url(#cafe-window-snow)">
   {[11,20,29,38,47,56,65,74,83,93,104].map((flake,i)=><circle key={flake} className="cafe-snowflake" cx={flake} cy="0" r={i%3===0?2.1:1.35} fill="#fff" style={{animationDelay:`${-i*.83}s`,animationDuration:`${6+i%4}s`}}/>)}
  </g>
  <path d="M58 4v103M4 54h109" stroke="#557c6c" strokeWidth="3"/>
  <path d="m14 44 29-28m30 26 17-17" stroke="#f1faf0" strokeWidth="3" opacity=".8" strokeLinecap="round"/>
 </g>)}
 <g className="cafe-noel-garland">
  <path d="M293 68q53 27 102 0 53 32 105 0 52 32 105 0 49 27 102 0" fill="none" stroke="#83b98b" strokeWidth="3.2" strokeLinecap="round"/>
  {[313,337,362,420,448,475,525,552,580,638,663,687].map((x,i)=><circle key={x} className="cafe-garland-bulb" cx={x} cy={i%3===1?81:77} r="2.8" fill={i%3===0?'#e59081':'#f6d38a'} style={{animationDelay:`${-i*.29}s`}}/>)}
 </g>
 <DataGallery/>
 <g transform="translate(500 57)">
  <text textAnchor="middle" fill="#e6f4df" fontFamily="sans-serif" fontSize="10" fontWeight="700" letterSpacing="3">DUA DATA LAB</text>
 </g>
 <g transform="translate(326 144)">
  <rect x="-8" y="39" width="364" height="61" rx="9" fill="#315449" opacity=".22"/>
  <rect y="31" width="348" height="60" rx="6" fill="url(#cafe-counter-slat)" stroke="#90704e" strokeWidth="1.5"/>
  <rect x="13" y="39" width="322" height="4" rx="2" fill="#d5edac"/>
  <rect x="-9" y="18" width="366" height="17" rx="6" fill="#f3ecd9" stroke="#b8b6a0" strokeWidth="1.5"/>
  <rect x="17" y="-2" width="62" height="20" rx="4" fill="#314c45"/>
  <path d="M24 5h48m-39 3v8m28-8v8" stroke="#b7d0bd" strokeWidth="1.5" strokeLinecap="round"/>
  <path d="M92 11h26m-20 0v-8h13v8m-9-8V0m5 3V0" stroke="#a2815b" strokeWidth="1.5" fill="#fff4de"/>
  <rect x="250" y="-6" width="40" height="18" rx="4" fill="#314c45" stroke="#b8d0bc" strokeWidth="1"/>
  <path d="M259 1h22m-22 4h12m-1 7v5m-8 0h16" stroke="#add4b6" strokeWidth="1" strokeLinecap="round"/>
 </g>
 {[276,724].map(x=><g key={x}><path d={`M${x} 66v60`} stroke="#293e35" strokeWidth="1.6"/><rect x={x-17} y="124" width="34" height="7" rx="3.5" fill="#172f28"/><path d={`M${x-13} 130h26`} stroke="#f3df9a" strokeWidth="2" strokeLinecap="round"/></g>)}
 <rect x="432" y="619" width="136" height="24" rx="8" fill="#4c7466" stroke="#315549" strokeWidth="1.5"/>
 <text x="500" y="634" textAnchor="middle" fontFamily="sans-serif" fontSize="7" fontWeight="700" fill="#e4f2de" letterSpacing="2">TIỆM TRÀ DỨA</text>
 </svg>}

export default memo(CafeScenery)
