import type {ReactNode} from 'react'

const ink='#69514d'
const gold='#eac379'
const star='M0-6Q1-1 6 0 1 1 0 6-1 1-6 0-1-1 0-6Z'
const tones:Record<string,string>={
 crossroads:'#9b7660',coin:'#62526e',letter:'#ba7d8c',upstream:'#658078',
 missed:'#8d6879',door:'#547d73',rewrite:'#86739b',self:'#776595',
}

function Key({x,y,angle=0}:{x:number;y:number;angle?:number}){
 return <g transform={`translate(${x} ${y}) rotate(${angle})`} fill="none" stroke={gold} strokeWidth="3">
  <circle cx="0" cy="-6" r="4"/><path d="M0-2v14m0-4h4m-4 3h3"/>
 </g>
}

export function ChoiceBackdrop({role,color}:{role:string;color?:string}){
 return <g strokeLinecap="round" strokeLinejoin="round">
  <circle className="bb-portrait-wash" cx="80" cy="82" r="62" fill={color} opacity=".68"/>
  {role==='door'&&<g stroke="#b79962" strokeWidth="1.4">
   <path d="M101 126V58a21 21 0 0 1 42 0v68Z" fill="#fff0ba"/>
   <path className="choice-door-light" d="M106 124V58a16 16 0 0 1 32 0v66Z" fill="#fff8d8" stroke="none"/>
   <path d="M122 44v79m-16-58h32" stroke="#d6b679"/>
   <circle cx="130" cy="91" r="2" fill="#b69153"/>
  </g>}
  {role==='crossroads'&&<g fill="#c9a782" stroke="#9a785d" strokeWidth="1.4">
   <path d="m114 43 6-1 14 76h-7Z"/>
   <path d="m109 52 24-10 9 5-5 9-24 8Zm7 18 26-4 7 7-7 7-24 4Z"/>
  </g>}
  {role==='upstream'&&<path d="m11 108 27-53 26 39 23-32 31 42 18-20 16 24Z" fill="#a4b9cf" stroke="#7d99b3" strokeWidth="1.2"/>}
  {role==='self'&&<circle cx="80" cy="80" r="65" fill="none" stroke="#fff2b6" strokeWidth="3"/>}
  <path d={star} transform="translate(24 65)" fill="#aa96bd"/>
  <path d={star} transform="translate(139 55)" fill="#ffe7a8"/>
 </g>
}

export function ChoiceClothes({role,front}:{role:string;front:boolean}){
 return <g stroke={ink} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
  <path d={['missed','self','door','upstream'].includes(role)?'M57 100h46q3 21 24 36-17 8-32 2l-15 7-15-7q-16 5-31-2 20-16 23-36Z':'M54 103h52l10 18-9 8 3 10H50l3-10-9-8Z'} fill={tones[role]}/>
  {front&&<path d="m63 106 17 12 17-12m-17 12v18" fill="none" stroke="#f1d7a3"/>}
  {front&&role==='coin'&&<path d="m68 108 12 4 12-4-2 11-10-4-10 4Z" fill="#c88683"/>}
  {role==='upstream'&&<><path d="M38 121q7-13 20-11 20 6 48-7l2 10q-24 13-45 8-14 0-26 12Z" fill="#c77f72"/><path d="m59 118-8 2 2-4m-2 4 4 2" stroke="#f0ce9e" fill="none"/></>}
  {role==='letter'&&<path d="M52 134q9 6 15 1 11 8 21 0 13 6 20-1" fill="none" stroke="#f7dcce" strokeWidth="3"/>}
 </g>
}

const hats:Record<string,ReactNode>={
 crossroads:<g transform="rotate(-12 77 48)"><path d="M49 54q5-23 28-23 19 0 27 23Z" fill="#c39b70"/><path d="M39 55q42-12 75 0" fill="none" stroke="#b18a63" strokeWidth="7"/><ellipse cx="74" cy="42" rx="9" ry="6" fill="#eed6a3"/><ellipse cx="91" cy="42" rx="8" ry="6" fill="#eed6a3"/></g>,
 coin:<g transform="rotate(-13 88 48)"><path d="M67 31h42l-5 22H72Z" fill="#64546a"/><path d="M73 46h31" stroke="#c58982" strokeWidth="4"/><ellipse cx="88" cy="54" rx="25" ry="4" fill="#514755"/></g>,
 letter:<path d="M40 54q0-18 18-22 23-4 33 9-21 2-43 19Z" fill="#be8998"/>,
 upstream:<path d="M46 52q36-19 70 0" fill="none" stroke="#a55e55" strokeWidth="5"/>,
 missed:<path d="M42 54q0-15 17-22 24-5 31 9-22-1-41 19Z" fill="#8c6374"/>,
 rewrite:<path d="M42 53q2-16 19-20 22-5 33 9-20 0-45 17Z" fill="#9580aa"/>,
 self:<><path d="m63 45-4-15 12 6 9-14 9 14 12-6-4 15Z" fill={gold}/><path d={star} transform="translate(80 33) scale(.65)" fill="#fff9cf" stroke="none"/></>,
}

export function ChoiceFace({role,front,showHeadwear}:{role:string;front:boolean;showHeadwear:boolean}){
 return <g stroke={ink} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
  {showHeadwear&&hats[role]}
  {front&&role==='rewrite'&&<g fill="none"><circle cx="64" cy="77" r="10"/><circle cx="96" cy="77" r="10"/><path d="M74 77q6-5 12 0"/></g>}
 </g>
}

export function ChoiceExpression({role,mood}:{role:string;mood:string}){
 const sleepy=mood==='sleepy'
 const happy=!sleepy&&(mood==='happy'||mood==='petted'||role==='door')
 const resting=!happy&&['coin','missed','rewrite','self'].includes(role)
 const expression=sleepy?'sleepy':happy?'happy':resting?'resting':'awake'
 const winking=role==='upstream'&&expression==='awake'
 return <g className="choice-expression" data-expression={expression} stroke={ink} strokeWidth="2.4" strokeLinecap="round" fill="none">
  {expression==='sleepy'||happy
   ?<path className="choice-eyes-curve" d={happy?'M57 77q7-9 13 0m20 0q6-9 13 0':'M57 76q7 7 13 0m20 0q6 7 13 0'}/>
   :<>
     <g className="choice-eyes-open" opacity={resting?0:1} fill={ink}>
      {(winking?[64]:[64,96]).map(x=><g key={x}>
       <ellipse cx={x} cy="76" rx="4" ry="5"/><circle cx={x+1} cy="74" r="1.5" fill="#fff5e2" stroke="none"/>
      </g>)}
     </g>
     <path className="choice-eyes-lids" opacity={resting?1:0} d={winking?'M57 77q7 5 13 0':'M57 77q7 5 13 0m20 0q6 5 13 0'}/>
     {winking&&<path d="m91 79 6-5 6 1"/>}
    </>}
  <path className="choice-mouth" d={happy?'M75 90q5 9 10 0':role==='missed'||role==='crossroads'?'M76 94q4-4 8 0':'M76 91q4 5 8 0'}/>
 </g>
}

const props:Record<string,ReactNode>={
 crossroads:<><path d="m64 111 14 2 13-6 15 4-3 26-15-4-11 5-14-4Z" fill="#fff0ca"/><path d="m78 113-1 25m14-31-3 26m-19-11 12 7 16-11" fill="none" stroke="#b99069"/><circle cx="52" cy="114" r="8" fill="#f2d48e"/><path className="choice-compass-needle" d="m49 117 6-6" stroke="#527458" strokeWidth="2"/></>,
 coin:<g className="choice-coin"><ellipse cx="117" cy="103" rx="9" ry="11" transform="rotate(24 117 103)" fill="#f5cf7c"/><ellipse cx="117" cy="103" rx="5" ry="7" transform="rotate(24 117 103)" fill="none" stroke="#b5895c"/><path d={star} transform="translate(117 103) scale(.55)" fill="#fff1b9" stroke="none"/></g>,
 letter:<g transform="rotate(-9 80 124)"><rect x="62" y="112" width="35" height="23" rx="3" fill="#fff4dc"/><path d="m63 113 17 12 16-12" fill="none" stroke="#af8774"/><path d="M77 123q-3-5 3-3 6-2 3 3l-3 3Z" fill="#d88985" stroke="none"/></g>,
 upstream:<><path d="M104 127v-6q4-6 9 0v6" fill="none"/><rect x="101" y="126" width="16" height="15" rx="4" fill="#f7d581"/><path d="m109 129 3 7h-6Z" fill="#fff3b5"/></>,
 missed:<><Key x={72} y={120} angle={18}/><path d="M94 138v-21q1-14 11-14 11 0 11 14v21Z" fill="#f9ebda"/><path d="M103 135q6-13-1-23m0 0q-9 9 3 10" fill="none" stroke="#9d6870"/></>,
 door:<g className="choice-keyring"><path d="M103 110q8-7 16 0" fill="none" stroke="#9a7750"/><Key x={105} y={123} angle={14}/><Key x={118} y={122} angle={-14}/></g>,
 rewrite:<><path d="M58 119q14-6 22 3 10-9 24-3v16q-13-4-24 4-11-7-22-4Z" fill="#fff0ca"/><path d="M80 122v17m-17-14 12 2m10 0 13-2" stroke="#c6a47b" fill="none"/><path d="M100 123q5-16 20-17-4 11-16 14l-6 8" fill="#f5e6cd"/></>,
 self:<><path d="m105 122-9 15" stroke={gold} strokeWidth="4"/><ellipse cx="109" cy="113" rx="11" ry="15" transform="rotate(28 109 113)" fill="#eff5e9" stroke={gold} strokeWidth="2.5"/><path d={star} transform="translate(109 113)" fill="#f2cd79" stroke="none"/></>,
}

export function ChoiceProp({role}:{role:string}){
 return <g stroke={ink} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">{props[role]}</g>
}

export function ChoiceBoxArt(){
 return <svg viewBox="0 0 240 250" role="img" aria-label="Túi mù Sự lựa chọn, màu xanh cổ điển và kem">
  <ellipse cx="120" cy="220" rx="77" ry="9" fill="#203c35" opacity=".23"/>
  <path d="M46 44 62 29h148l-19 15Z" fill="#9ab1a1"/>
  <path d="M191 44 210 29l-11 165-14 15Z" fill="#41645b" stroke="#294941" strokeWidth="1.5"/>
  <path d="M46 44h145l-6 165H52Z" fill="#345d50" stroke="#26483e" strokeWidth="2"/>
  <path d="M52 58h133M57 196h122" stroke="#c4bb92" strokeDasharray="3 4"/>
  <path d="M96 136V99a22 22 0 0 1 44 0v37Z" fill="#edce91" stroke="#fbebbd" strokeWidth="2"/>
  <path d="M104 135V99a14 14 0 0 1 28 0v36Z" fill="#58786d"/>
  <Key x={118} y={109} angle={-30}/>
  <path d={star} transform="translate(80 102)" fill="#efd391"/>
  <rect x="59" y="150" width="119" height="37" rx="5" fill="#f7ebce"/>
  <text x="118" y="166" textAnchor="middle" fill="#345d50" fontSize="10" fontWeight="850">SỰ LỰA CHỌN</text>
  <text x="118" y="179" textAnchor="middle" fill="#537667" fontSize="8" letterSpacing="1.4">THE CHOICE</text>
 </svg>
}
