export type Frame='frame-hoc-gioi'|'frame-leaf'|'frame-sun'|'frame-sky'|'frame-champion-level'|'frame-champion-wealth'
export default function AvatarFrameArt({frame}:{frame:Frame}){
 if(frame==='frame-hoc-gioi')return <svg className="avatar-frame-art art-frame-hoc-gioi" viewBox="0 0 160 160" fill="none" aria-hidden="true">
  <circle cx="80" cy="80" r="59" stroke="#55452e" strokeWidth="8"/>
  <circle cx="80" cy="80" r="59" stroke="#e7ca8f" strokeWidth="5"/>
  <circle cx="80" cy="80" r="54" stroke="#fff3d7" strokeWidth="1.5"/>
  <path d="M54 22h52v17q-7-9-26-9t-26 9Z" fill="#171719" stroke="#09090a" strokeWidth="1.8"/>
  <path d="m36 19 44-15 44 15-44 16Z" fill="#222226" stroke="#0a0a0b" strokeWidth="1.8" strokeLinejoin="round"/>
  <path d="m41 18 39-13 38 13" stroke="#535157" strokeWidth="1.1" strokeLinecap="round"/>
  <path d="M80 18 46 22q-7 1-7 9v10" stroke="#e5b858" strokeWidth="2.4" strokeLinecap="round"/>
  <circle cx="80" cy="18" r="2.1" fill="#dcb25d"/>
  <path d="m36 41-3 14 10 1-1-15Z" fill="#e9bf69" stroke="#9b6d2b" strokeWidth="1.2" strokeLinejoin="round"/>
  <path d="m37 45-1 8m4-8 1 8" stroke="#ad7c33" strokeWidth="1"/>
  <path d="m49 130-11-2 6 8-6 7 16-1m57-12 11-2-6 8 6 7-16-1" fill="#dbb277" stroke="#926637" strokeWidth="1.4" strokeLinejoin="round"/>
  <rect x="46" y="128" width="68" height="20" rx="6" fill="#fff0cf" stroke="#926637" strokeWidth="1.6"/>
  <text x="80" y="142" textAnchor="middle" fontSize="11" fontWeight="800" fill="#4c3724">Học Giỏi</text>
 </svg>
 if(frame==='frame-champion-level'||frame==='frame-champion-wealth'){
  const wealth=frame==='frame-champion-wealth',color=wealth?'#e6ac34':'#7b72d9',edge=wealth?'#9c681c':'#504397'
  return <svg className={`avatar-frame-art art-${frame}`} viewBox="0 0 160 160" fill="none" aria-hidden="true">
   <circle cx="80" cy="80" r="59" stroke={edge} strokeWidth="11"/><circle cx="80" cy="80" r="59" stroke={color} strokeWidth="6"/><circle cx="80" cy="80" r="52" stroke="#fff0bb" strokeWidth="2"/>
   {[0,1,2,3,4].map(i=><g key={i}><ellipse cx={24+i*1.6} cy={69+i*11} rx="4" ry="8" transform={`rotate(${-35-i*8} ${24+i*1.6} ${69+i*11})`} fill="#f4d27a" stroke={edge}/><ellipse cx={136-i*1.6} cy={69+i*11} rx="4" ry="8" transform={`rotate(${35+i*8} ${136-i*1.6} ${69+i*11})`} fill="#f4d27a" stroke={edge}/></g>)}
   <path d="m58 29-5-19 17 10L80 4l10 16 17-10-5 19Z" fill="#f6cc64" stroke={edge} strokeWidth="2.5" strokeLinejoin="round"/><circle cx="80" cy="19" r="3" fill={color}/>
   <path d="m60 129-5 23 25-8 25 8-5-23" fill={color} stroke={edge} strokeWidth="2"/><rect x="58" y="124" width="44" height="21" rx="8" fill="#fff0bb" stroke={edge} strokeWidth="2"/>
   <path d="M77 131l4-2v10m-4 0h8" stroke={edge} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
   <path d="m132 36 2-6 2 6 6 2-6 2-2 6-2-6-6-2Z" fill="#f4d27a" stroke={edge}/>
  </svg>
 }
 const green=frame==='frame-leaf',sun=frame==='frame-sun'
 const color=green?'#70ad55':sun?'#efb33c':'#58a6bd',edge=green?'#447b3d':sun?'#b8802f':'#377e96'
 return <svg className={`avatar-frame-art art-${frame}`} viewBox="0 0 160 160" fill="none" aria-hidden="true">
 <circle cx="80" cy="80" r="59" stroke={edge} strokeWidth="9"/><circle cx="80" cy="80" r="59" stroke={color} strokeWidth="5"/><circle cx="80" cy="80" r="53" stroke="#fff9df" strokeWidth="2"/>
 {green?<>
 <path d="M27 72a54 54 0 0 1 31-40m75 56a54 54 0 0 1-31 40" stroke="#d8edaa" strokeWidth="4" strokeLinecap="round"/>
 <g stroke={edge} strokeWidth="2" strokeLinejoin="round"><path d="M79 27Q56 29 55 10q23-4 24 17Z" fill="#97ca66"/><path d="M79 27Q78 3 101 7q4 20-22 20Z" fill="#6dae51"/><path d="m79 29 0-11" strokeLinecap="round"/></g>
 <rect x="65" y="129" width="30" height="15" rx="6" fill="#8fc461" stroke={edge} strokeWidth="2"/><path d="m73 136 5 3 9-6" stroke="#fff6d6" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
 <circle cx="23" cy="100" r="5" fill="#efbd4e" stroke="#ba8b36" strokeWidth="1.5"/><circle cx="138" cy="61" r="4" fill="#badd7b" stroke={edge} strokeWidth="1.5"/>
 </>:sun?<>
 {[0,45,90,135,180,225,270,315].map(angle=><g key={angle} transform={`rotate(${angle} 80 80)`}><path d="M80 10v7" stroke="#b8802f" strokeWidth="7" strokeLinecap="round"/><path d="M80 9v6" stroke="#f1c452" strokeWidth="4" strokeLinecap="round"/></g>)}
 <circle cx="121" cy="124" r="14" fill="#efb33c" stroke={edge} strokeWidth="2"/><circle cx="121" cy="124" r="8" fill="#ffdf85"/><path d="M117 124h8m-4-4v8" stroke="#be8c35" strokeWidth="2" strokeLinecap="round"/>
 <path d="M40 45a54 54 0 0 1 24-16" stroke="#fff0b2" strokeWidth="4" strokeLinecap="round"/>
 </>:<>
 <path d="M28 77a53 53 0 0 1 25-41m79 48a53 53 0 0 1-25 41" stroke="#b2e3e8" strokeWidth="4" strokeLinecap="round"/>
 <path d="m127 102-22 27h16l-4 23 27-34h-17l5-16Z" fill="#ffd269" stroke="#b88b36" strokeWidth="2.5" strokeLinejoin="round"/>
 <circle cx="39" cy="31" r="8" fill="#f3b85d" stroke="#b98237" strokeWidth="2"/><circle cx="23" cy="48" r="4" fill="#f8d898" stroke="#b98237" strokeWidth="1.5"/>
 <rect x="103" y="16" width="17" height="10" rx="5" transform="rotate(24 103 16)" fill="#8acbd1" stroke={edge} strokeWidth="2"/>
 </>}
 </svg>
}
