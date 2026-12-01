import type {ReactNode} from 'react'

const ink='#60485d'
const gold='#dfb876'
const cloakColors:Record<string,string>={
 king:'#934d5e',time:'#6d5486',knowledge:'#534258',fate:'#813f5d',
 painter:'#8f7a8d',angel:'#e7d9e7',knight:'#827b98',heart:'#5d416e',
}
const diamond='M0-6 4 0 0 6-4 0Z'
const brokenHeart='M0 11-12-1q-4-5 0-9 4-4 12 2 8-6 12-2 4 4 0 9Z'

export function FallenBackdrop({role,color}:{role:string;color?:string}){
 return <g strokeLinecap="round" strokeLinejoin="round">
  <circle className="bb-portrait-wash" cx="80" cy="83" r="63" fill={color} opacity=".65"/>
  {role==='angel'&&<g fill="#7f6888" stroke={ink} strokeWidth="1.3">
   <path d="M51 116Q29 74 14 86q-5 19 2 42l5-8 3 14 6-7 7 10 7-10Z"/>
   <path d="M109 116q22-42 37-30 5 19-2 42l-5-8-3 14-6-7-7 10-7-10Z"/>
   <path d="M19 93q10 16 26 31m96-31q-10 16-26 31" stroke="#b49cb9" fill="none"/>
  </g>}
  {role==='heart'&&<ellipse cx="80" cy="81" rx="64" ry="31" transform="rotate(15 80 81)" stroke="#ad87a8" opacity=".8"/>}
  <path d={diamond} transform="translate(21 69)" fill="#b597bd"/>
  <path d={diamond} transform="translate(137 54) scale(.75)" fill="#fbebbf"/>
 </g>
}

export function FallenClothes({role,front}:{role:string;front:boolean}){
 return <g fill={cloakColors[role]} stroke={ink} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
  <path d={role==='knight'?'M50 105h60l9 19-13 5 3 10H51l3-10-13-5Z':'M55 99h50q4 21 20 37l-16 7-13-5-16 6-16-6-13 5-16-7q16-16 20-37Z'}/>
  <path d="M55 113 44 135m61-22 11 22m-43-13-5 16m19-16 5 16" stroke={role==='knight'?'#d6ccd7':gold} opacity=".8"/>
  {front&&<>
   <path d="M49 103q12-11 31 1 19-12 31-1l-13 13-18-6-18 6Z" fill={role==='king'?'#f5e6e7':role==='knight'?'#a65260':role==='angel'?'#f8ecdc':'#483750'}/>
   {['king','angel','heart','fate','time'].includes(role)&&<path d={diamond} transform="translate(80 111) scale(.85)" fill={gold}/>}
   {role==='knight'&&<><path d="M60 116h40l-4 20-16 7-16-7Z" fill="#c5bdcc"/><path d="m92 117-10 8 6 6-10 8" stroke="#86798d"/></>}
  </>}
 </g>
}

const headwear:Record<string,ReactNode>={
 king:<g transform="rotate(-11 72 47)">
  <path d="m43 40 12 7 7-13 11 9 6-17 7 12 8-3-5 21H45Z" fill="#f4ca73"/>
  <path d="m85 33-7 9 4 4-7 9" stroke="#9a6758"/>
  <path d="M45 51H70" stroke="#fff0b9" strokeWidth="2.5"/>
 </g>,
 time:<g transform="rotate(10 80 48)">
  <path d="M40 53q6-12 20-14 12-12 27-17 18-7 25 7l7 17-14-10-1 13 18 9q-13 9-82 0Z" fill="#725780"/>
  <path d="M57 45q24-5 48 4" stroke="#c69fc3" strokeWidth="4"/>
  <circle cx="91" cy="43" r="10" fill="#f8e7bb"/><path d="M91 37v6l3 3" stroke="#9b6c62"/>
 </g>,
 fate:<g transform="rotate(14 95 49)">
  <path d="M90 35q-1-17 16-20-4 13-10 21" fill="#ad637f"/>
  <path d="M75 33h40l-3 22H79Z" fill="#66425c"/>
  <path d="M79 48h33" stroke={gold} strokeWidth="4"/>
  <ellipse cx="96" cy="56" rx="27" ry="5" fill="#513a56"/>
 </g>,
 painter:<g transform="rotate(-15 61 49)">
  <path d="M39 55q-2-15 13-19 21-5 30 7 3 5-2 9l-8 2-2 7-5-6-9 5-4-4-8 3Z" fill="#89788a"/>
  <path d="m57 35 3-5" strokeWidth="3"/>
  <path d="m71 49-8 2-1 5" stroke="#c3b2c0" strokeWidth="3"/>
 </g>,
 angel:<g transform="rotate(-13 79 40)" fill="none">
  <path d="M82 33q-31-2-38 9-4 9 28 9m19-17q28 4 22 11-4 4-21 5" stroke="#9a7264" strokeWidth="5"/>
  <path d="M82 32q-31-2-38 9-4 9 28 9m19-17q28 4 22 11-4 4-21 5" stroke="#f4d390" strokeWidth="3"/>
 </g>,
 heart:<path d="M34 87Q44 49 80 32q36 17 46 55l-13-9q-13-29-33-34-20 5-33 34Z" fill="#634a76" stroke={gold} strokeWidth="2"/>,
}

export function FallenFace({role,front,showHeadwear}:{role:string;front:boolean;showHeadwear:boolean}){
 return <g stroke={ink} strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" fill="none">
  {showHeadwear&&headwear[role]}
  {front&&role==='knowledge'&&<><circle cx="96" cy="76" r="12" stroke="#8f644e" strokeWidth="3"/><circle cx="96" cy="76" r="10" stroke={gold}/><path d="M106 83q7 12-4 15" stroke="#a48154" strokeDasharray="2 2"/></>}
  {front&&role==='knight'&&<path d="m99 65 7-9m-3 5 6 1" stroke="#b46a72" strokeWidth="1.7"/>}
  {front&&role==='heart'&&<g>
   <path d="M81 52q23-10 30 7 7 25-17 43l-13-8 4-12-4-10 5-13Z" fill="#faf0f0"/>
   <path d="m104 54-6 12 6 10-7 9 5 8m-4-27 10 2" stroke="#a18395"/>
   <path d="M90 75q7-5 15-2-2 9-10 7Z" fill={ink}/>
  </g>}
 </g>
}

export function FallenExpression({role,mood}:{role:string;mood:string}){
 const smile=mood==='happy'||mood==='petted'||role==='fate'
 const tired=['time','angel','painter'].includes(role)
 return <g stroke="#715746" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.4" fill="none">
  {mood==='happy'||mood==='petted'?<path d="M57 76q6-7 13 0m20 0q6-7 13 0"/>:tired?
   <path d="M57 75q7 5 13 0m20 0q7 5 13 0"/>:
   <><path d="m56 73 14 3m20 0 14-3"/><path d="M60 76q4 9 8 1m25 0q4 8 8-1" fill="#715746"/></>}
  <path d={smile?'M76 91q5 5 10-1':role==='painter'?'M77 93h7':'M76 94q4-4 8 0'}/>
  {!smile&&['time','angel'].includes(role)&&<path d="M94 81q-5 8 0 10 5-2 0-10Z" fill="#dbe4fb" stroke="#ad8fa2" strokeWidth="1"/>}
 </g>
}

const props:Record<string,ReactNode>={
 king:<><path d="m108 138 16-43" stroke="#a77952" strokeWidth="4"/><path d="m118 94 2-9 6 3 8-3-1 10-9 6Z" fill={gold}/><path d={diamond} transform="translate(126 92) scale(.65)" fill="#b46d82"/></>,
 time:<><path d="m49 137-10-36" stroke="#976a59" strokeWidth="4"/><g transform="translate(39 94) rotate(-15)"><path d="M-10-14h20l-2 8-5 6 5 6 2 7h-20l2-7 5-6-5-6Z" fill="#e9dbf1"/><path d="m-6 7 6-5 6 5-3 4h-6Zm-1-16h14L0-3Z" fill="#ad83be"/><path d="M-11-14h22m-22 27h22" stroke="#b58762" strokeWidth="3"/><path d="m7-10-5 4 4 4" stroke="#a67e9c"/></g></>,
 knowledge:<><rect x="63" y="107" width="37" height="32" rx="4" fill="#735879"/><path d="M69 108v29m-4-30 28-5 6 6" stroke="#e6d0b0"/><path d={diamond} transform="translate(83 117)" stroke={gold}/><path d="M62 120q17 16 38 3m-38 6q20-10 37 2" stroke="#e5cbb5" strokeDasharray="4 2" strokeWidth="2.5"/><rect x="80" y="126" width="8" height="9" rx="2" fill={gold}/></>,
 fate:<><path d="M103 112h40m-34 0 5 12m23-12-8 15m-7-15v10" stroke="#b44f69"/><g fill="#e5beac"><circle cx="122" cy="126" r="6"/><path d="m117 132-4 8 5 1 1 7m8-16 5 8-5 1-1 7m-7-16h6v9h-6Z"/></g><path d="m119 125 2 2m3-2 2 2" stroke="#aa746f"/></>,
 painter:<><path d="m55 139-16-36" stroke="#8b675e" strokeWidth="4"/><path d="M33 104q-8-8-2-16 1 6 8 6 6 4 0 12Z" fill="#8a8191"/><path d="M115 108q17-8 21 8 4 14-12 19-16 3-16-12 0-8 7-15Z" fill="#ded4dd"/><path d="M119 115h2m8 5h1m-10 9h1" stroke="#8c7b8d" strokeWidth="4"/></>,
 knight:<><path d="m106 118 11-16 5 3-9 17" fill="#9f7790"/><path d="m101 116 16 9" stroke={gold} strokeWidth="4"/><path d="m105 118-8 14 6-1-1 9 10-15Z" fill="#e2dbe5"/><path d="m96 135-5 9 8-3" fill="#cac1ce"/></>,
 heart:<><path d={brokenHeart} transform="translate(80 122) scale(.88)" fill="#432b56" stroke="#f3cbf6"/><path d="m79 116-5 5 7 3-2 6" stroke="#bda0d7"/></>,
}

export function FallenProp({role}:{role:string}){
 return <g fill="none" stroke={ink} strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round">{props[role]}</g>
}

export function FallenBoxArt(){
 return <svg viewBox="0 0 240 250" role="img" aria-label="Túi mù Những kẻ phản diện màu tím mận và vàng nhạt">
  <ellipse cx="120" cy="222" rx="77" ry="9" fill="#614266" opacity=".17"/>
  <path d="M44 44 62 28h148l-19 16Z" fill="#a176a1"/>
  <path d="M191 44 210 28l-11 166-14 15Z" fill="#674867" stroke="#49344d" strokeWidth="1.5"/>
  <path d="M44 44h147l-6 165H51Z" fill="#533752" stroke="#3f2c41" strokeWidth="2"/>
  <path d="M50 57h134M56 196h123" stroke="#bd91b1" strokeDasharray="3 4"/>
  <circle cx="117" cy="109" r="38" fill="#6e496b" stroke="#b68d9e"/>
  <path d="m91 100 13 8 10-20 12 14 16-6-8 28H98Z" fill="#e6bc79" stroke="#f9dfa9" strokeWidth="1.8" strokeLinejoin="round"/>
  <path d="m120 94-7 13 6 6-7 10" fill="none" stroke="#805367" strokeWidth="2"/>
  <path d={diamond} transform="translate(69 117)" fill="#f8e0ac"/>
  <path d={diamond} transform="translate(165 85)" fill="#f8e0ac"/>
  <rect x="58" y="150" width="119" height="38" rx="5" fill="#f4e7eb"/>
  <text x="117" y="166" textAnchor="middle" fill="#61425e" fontSize="8.6" fontWeight="850">NHỮNG KẺ PHẢN DIỆN</text>
  <text x="117" y="180" textAnchor="middle" fill="#77546d" fontSize="8" letterSpacing="1.4">THE FALLEN</text>
 </svg>
}
