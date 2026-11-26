import type {ReactNode} from 'react'

const star = 'M0-10 3-3 10 0 3 3 0 10-3 3-10 0-3-3Z'
const moon = 'M5-16A16 16 0 1 0 15 10 15 15 0 0 1 5-16Z'
const cloud = 'M-17 7a6 6 0 0 1 0-12q2 0 4 1a9 9 0 0 1 17-3 7 7 0 0 1 11 4 5 5 0 0 1 0 10Z'

export function DreamerBackdrop({role,color}:{role:string;color?:string}){
 return <g>
  <circle cx="80" cy="76" r="55" fill={color} opacity=".56"/>
  <path d={star} transform="translate(31 103) scale(.45)" fill="#fff5cb" stroke="#a28abb" strokeWidth="1"/>
  {role==='wish'&&<ellipse cx="80" cy="77" rx="64" ry="55" stroke="#9bbca0" strokeDasharray="2 5"/>}
 </g>
}

export function DreamerClothes({role,front}:{role:string;front:boolean}){
 const garments:Record<string,ReactNode>={
  stars:<><path fill="#493785" d="M54 102h52l12 32q-38 15-76 0Z"/><path d="M50 130q30 12 60 0" stroke="#f8d785"/><path d={star} transform="translate(58 126) scale(.4)" fill="#ffe79c"/></>,
  moon:<><path fill="#7293d1" d="M56 102h48l8 14-8 6v17H56v-17l-8-6Z"/><path d="m64 105 16 10 16-10m-16 10v23m-17-9h9" stroke="#f1eaff"/><circle cx="86" cy="132" r="2" fill="#fff3c4"/></>,
  cloud:<><path fill="#c36599" d="M59 103h42l13 31q-34 16-68 0Z"/><path d="M51 126q7 8 14 1 8 9 15 2 7 7 15-2 7 7 14-1" stroke="#ffe0ef"/><path d="M67 111h26" stroke="#ffd1e6" strokeWidth="4"/></>,
  memory:<><path fill="#966149" d="M57 102h46l9 17-7 5v15H55v-15l-7-5Z"/><path d="m64 104 16 13 16-13m-16 13v22m-18-12h11m15 0h10" stroke="#ffdfad"/><path d="m86 110-21 26" stroke="#dab07f" strokeWidth="3"/></>,
  tears:<><path fill="#347c9d" d="M55 104h50l8 15-7 5v15H54v-15l-7-5Z"/><path d="M55 132h50m-40-26 15 10 15-10" stroke="#ace9ee"/><circle cx="72" cy="123" r="2" fill="#e9fbff"/><circle cx="72" cy="130" r="2" fill="#e9fbff"/></>,
  worries:<><path fill="#51416e" d="M55 102h50l15 33-23-4-17 10-17-10-23 4Z"/><path d="m58 112 22 13 22-13m-54 18 14-4m36 0 14 4" stroke="#cfabe4"/><circle cx="80" cy="121" r="4" fill="#e6c4ff"/></>,
  dawn:<><path fill="#bf6347" d="M55 103h50l8 15-8 6v15H55v-15l-8-6Z"/><path d="m62 105 18 14 18-14m-18 14v20M58 133h14m16 0h14" stroke="#ffe2a6"/><path d="M58 119h11m22 0h11" stroke="#f5a65b" strokeWidth="4"/></>,
  wish:<><path fill="#397658" d="M57 101h46l13 31q-36 18-72 0Z"/><path d="M53 125q12 9 27 8 15 1 27-8m-39-22 12 13 12-13" stroke="#d6edac"/><path d="M56 125q9-10 17 3-13 3-17-3Zm48 0q-9-10-17 3 13 3 17-3Z" fill="#8ec68c"/></>,
 }
 return <g stroke="#58435c" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
  {garments[role]}
  {!front&&<path d="M80 113v20" stroke="#fff9ef" opacity=".55"/>}
 </g>
}

export function DreamerAccessory({role,front}:{role:string;front:boolean}){
 const accessories:Record<string,ReactNode>={
  stars:<><rect x="96" y="46" width="13" height="4" rx="2" fill="#e9ac54" transform="rotate(-27 102 48)"/><path d={star} transform="translate(107 45) scale(.8)" fill="#ffda65"/></>,
  moon:<><path d="M42 56q3-23 20-27 12-4 20 16-20-5-40 11Z" fill="#637fba"/><path d="M41 56q17-11 42-12" stroke="#dce6ff" strokeWidth="4"/><circle cx="48" cy="35" r="5" fill="#fff2b7"/></>,
  cloud:<><path d="M103 51q-11-18-16-11-4 7 13 14-11 10-4 14 7 2 9-12 18 8 20 0 2-7-17-4 8-15 1-16-7-1-6 15Z" fill="#ec8ab9"/><circle cx="105" cy="53" r="4" fill="#ffe4ee"/></>,
  memory:<><g transform="rotate(18 107 49)"><rect x="101" y="43" width="12" height="12" rx="2" fill="#fff7df"/><path d="m103 51 3-3 2 2 2-2 2 3" stroke="#ad765a"/><circle cx="109" cy="46" r="1" fill="#d19860" stroke="none"/></g>{front&&<><circle cx="64" cy="76" r="10" fill="none"/><circle cx="96" cy="76" r="10" fill="none"/><path d="M74 76q6-5 12 0m-32 0h-5m57 0h5"/></>}</>,
  tears:<><path d="M38 58q11-18 32-17 29-6 50 17-22-7-41-6-22-1-41 6Z" fill="#59b2c2"/><path d="M112 57q-7 10 0 13 7-3 0-13Z" fill="#bcf4ff"/></>,
  worries:<><path d="M38 62q1-23 23-27l8 7q-15 5-31 20Zm84 0q-1-23-23-27l-8 7q15 5 31 20Z" fill="#51416e"/>{front&&<path d="M49 70q13-10 31 0 18-10 31 0-1 20-15 20-10 0-16-8-6 8-16 8-14 0-15-20Zm7 6a8 8 0 1 0 16 0 8 8 0 1 0-16 0Zm32 0a8 8 0 1 0 16 0 8 8 0 1 0-16 0Z" fill="#6d5288" fillRule="evenodd"/>}</>,
  dawn:<><path d="M52 53q28-13 56 0" stroke="#bd6749" strokeWidth="4"/><path d="M92 52a10 10 0 0 1 20 0Z" fill="#ffc253"/><path d="M102 39v-4m-10 7-3-3m23 3 3-3" stroke="#d08044" strokeWidth="2"/></>,
  wish:<><path d="M51 59q26-24 58 0" stroke="#427856" strokeWidth="4"/><path d="M56 55q-15-3-13-12 11 0 13 12Zm48 0q15-3 13-12-11 0-13 12Z" fill="#9ed58c"/><path d={star} transform="translate(80 47) scale(.8)" fill="#fff095"/><circle cx="61" cy="51" r="4" fill="#ffdfed"/><circle cx="99" cy="51" r="4" fill="#ffdfed"/></>,
 }
 return <g stroke="#72526d" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">{accessories[role]}</g>
}

export function DreamerProp({role}:{role:string}){
 const props:Record<string,React.ReactNode>={
  stars:<><path d={star} fill="#ffe48e"/></>,
  moon:<path d={moon} fill="#fff0b8"/>,
  cloud:<><path d={cloud} fill="#ffd1e5"/><path d="m-8 4 7-7m0 8 7-7" stroke="#d286aa"/></>,
  memory:<><rect x="-15" y="-12" width="30" height="24" rx="4" fill="#ffe7c9"/><path d="M-9-12v24m4-8 5-5 4 3 5-6 4 8" /></>,
  tears:<><path d="M-8-9h16v5q5 3 5 9v4q0 5-13 5t-13-5V5q0-6 5-9Z" fill="#d6f4ff"/><path d="M0-3c-2 4-5 6-5 9a5 5 0 0 0 10 0c0-3-3-5-5-9Z" fill="#7bc6e8"/><path d="M-9-9H9v-4H-9Z" fill="#edc594"/></>,
  worries:<><path d="m-6-7-4-7h20L6-7q9 7 9 15T0 15q-15 0-15-7t9-15Z" fill="#c1a3df"/><path d="M-6-7H6m-9 4 3-4 3 4" stroke="#fff2bd"/></>,
  dawn:<><path d="M-18 8H18M-12 8a12 12 0 0 1 24 0Z" fill="#ffc979"/><path d="M0-7v-4m-9 8-3-3m21 3 3-3" stroke="#cc854a"/></>,
  wish:<><path d="M-12 5H12L8 15H-8Z" fill="#f1caa0"/><path d="M0 5V-6m0 3q-9 0-9-8 8 0 9 8Zm0-3q8 0 9-8-8 0-9 8Z" fill="#9bd5a6" stroke="#5a966e"/><path d={star} transform="translate(0 -15) scale(.35)" fill="#fff0a1"/></>,
 }
 return <g transform="translate(80 123)" stroke="#826992" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">{props[role]}</g>
}

export function DreamersBoxArt(){
 return <svg viewBox="0 0 240 250" role="img" aria-label="Túi mù Những kẻ mộng mơ màu tím chàm">
  <ellipse cx="120" cy="222" rx="77" ry="9" fill="#574383" opacity=".17"/>
  <path d="M46 43 62 29h148l-18 14Z" fill="#a88cce"/>
  <path d="M192 43 210 29l-10 166-14 14Z" fill="#705995" stroke="#46366c" strokeWidth="1.5"/>
  <path d="M46 43h146l-6 166H52Z" fill="#40336d" stroke="#302553" strokeWidth="2"/>
  <path d="M52 56h134M56 196h126" stroke="#c1a6df" strokeDasharray="3 4"/>
  <circle cx="119" cy="105" r="37" fill="#765eaa"/>
  <path d={moon} transform="translate(119 101) scale(1.8)" fill="#ffeba9"/>
  <path d={cloud} transform="translate(128 126) scale(1.3)" fill="#f9c8e2"/>
  <path d={star} transform="translate(79 86) scale(.6)" fill="#fff3ca"/>
  <path d={star} transform="translate(154 93) scale(.8)" fill="#fff3ca"/>
  <rect x="59" y="149" width="120" height="39" rx="5" fill="#f5e3f4"/>
  <text x="119" y="166" textAnchor="middle" fill="#3f3068" fontSize="9.5" fontWeight="850">NHỮNG KẺ MỘNG MƠ</text>
  <text x="119" y="180" textAnchor="middle" fill="#5d477e" fontSize="8" letterSpacing="1.3">THE DREAMERS</text>
 </svg>
}
