export default function GardenNewAnimal({animal,className='',growth=1}:{animal:string;className?:string;growth?:number}){
 const fish=animal==='goldfish'||animal==='koi',pig=animal==='pig',sheep=animal==='sheep',cat=animal==='cat'
 const color=pig?'#f5b1b4':sheep?'#fff5dc':cat?'#f7e2b8':animal==='koi'?'#fff2db':'#ffba48'
 return <svg className={`garden-animal garden-animal-illustrated ${className}`} data-species={animal} data-stage={growth>=1?'adult':growth>=.5?'growing':'baby'} viewBox="0 0 120 110" aria-hidden="true" stroke="#735b47" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round">
 {fish?<g transform="translate(0 12)">
  <g className="garden-animal-tail" style={{transformOrigin:'83px 45px'}}><path d="M80 43Q101 17 112 27L105 45 112 65Q98 75 80 51Z" fill={animal==='koi'?'#ef8b65':'#f39245'}/></g>
  <path d="M43 34Q53 16 67 25L73 38M48 57Q63 78 75 58" fill="#f49d59"/>
  <ellipse cx="53" cy="46" rx="35" ry="23" fill={color}/>
  {animal==='koi'&&<><path d="M38 25Q59 21 60 38T42 56Q29 46 38 25Z" fill="#ed8769" stroke="none"/><path d="M71 31Q87 41 82 56L71 53Z" fill="#e79862" stroke="none"/></>}
  <path className="garden-fish-fin" d="M54 47Q75 40 65 60Q56 59 54 47" fill="#ed9959"/>
  <circle cx="28" cy="42" r="4" fill="#493c37" stroke="none"/><circle cx="27" cy="41" r="1.3" fill="white" stroke="none"/><path d="M19 51q5 4 9 0" fill="none"/>
 </g>:<>
  <g className="garden-animal-tail" style={{transformOrigin:'96px 63px'}}>{pig?<path d="M95 62q20-18 18-4t-12-1" fill="none"/>:cat?<path d="M93 69q25-5 17-38" fill="none" stroke="#d49253" strokeWidth="9"/>:<ellipse cx="100" cy="68" rx="9" ry="6" fill={color}/>}</g>
  {[30,46,77,93].map((x,i)=><g key={x} className="garden-animal-leg" data-leg={i} style={{transformOrigin:'0px 82px'}}><path d={`M${x-5} 77v24h11V77`} fill={sheep?'#a88368':color}/><path d={`M${x-5} 100h11`} strokeWidth="4"/></g>)}
  <ellipse cx="66" cy="65" rx="37" ry="27" fill={color}/>
  {sheep&&<path d="M31 63q-12-13 2-18-4-14 12-14 5-13 18-4 12-10 22 2 15-5 17 10 15 5 7 18 10 14-5 21-1 16-18 12-12 12-23 1-17 7-22-8-15 0-10-20Z" fill="#fff9e9"/>}
  {cat&&<path d="M66 39q18-8 25 10L78 63 66 56Z" fill="#d89858" stroke="none"/>}
  <path d={cat?'M18 52 18 22 36 35 49 24 58 53Z':pig?'M18 48 17 25 34 37 48 30 56 51Z':'M19 45Q4 32 8 50L24 56M44 43q16-18 16 1L48 56'} fill={sheep?'#b19176':color}/>
  <ellipse cx="35" cy="57" rx="24" ry="23" fill={sheep?'#b19176':color}/>
  <circle cx="26" cy="54" r="3" fill="#493c37" stroke="none"/><circle cx="44" cy="54" r="3" fill="#493c37" stroke="none"/>
  {pig?<><ellipse cx="34" cy="66" rx="13" ry="9" fill="#ed8e9e"/><circle cx="29" cy="66" r="2" fill="#945c65" stroke="none"/><circle cx="39" cy="66" r="2" fill="#945c65" stroke="none"/></>:<><path d="M31 62h7l-4 4Z" fill="#a26d65"/><path d="M34 66v4m0-1q-5 5-8 0m8 0q5 5 8 0" fill="none"/>{cat&&<path d="M19 63 5 60m15 9L5 72m44-9 14-3m-14 9 14 3" fill="none"/>}</>}
 </>}
 </svg>
}
