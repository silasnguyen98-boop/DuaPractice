import catalog from './gardenCatalog.json'
export default function GardenFlower({flower='daisy',growth=0,max=4}:{flower?:string;growth?:number;max?:number}) {
 const species=catalog.flowers.find(f=>f.id===flower)??catalog.flowers[0],ratio=growth/max
 return <svg className={`garden-flower ${ratio>=1?'is-blooming':''}`} viewBox="0 0 160 170" aria-hidden="true">
  <ellipse cx="80" cy="153" rx="40" ry="8" fill="#674634" opacity=".12"/>
  {growth===0?<><ellipse cx="80" cy="145" rx="9" ry="5" fill="#b68a57"/><path d="M76 144l7-2" stroke="#f4dab3" strokeWidth="2" strokeLinecap="round"/></>:<>
   <path d={`M80 147 Q86 118 80 ${ratio<.5?105:65}`} fill="none" stroke="#588c53" strokeWidth="5" strokeLinecap="round"/>
   <path d="M81 129C53 133 45 113 48 108C68 107 77 118 81 129" fill="#7fac66"/>
   {ratio>=.4&&<path d="M82 111C105 115 117 97 113 91C92 93 86 103 82 111" fill="#6e9b5e"/>}
   {ratio>=1?<g className="garden-flower-head">
    {Array.from({length:flower==='rose'?9:12},(_,i)=><ellipse key={i} cx="80" cy="43" rx={flower==='orchid'?14:10} ry="23" fill={species.color} stroke={species.center} strokeOpacity=".1" transform={`rotate(${i*(360/(flower==='rose'?9:12))} 80 66)`}/>)}
    <circle cx="80" cy="66" r={flower==='sunflower'?17:12} fill={species.center}/><circle cx="76" cy="62" r="3" fill="#fff" opacity=".35"/>
   </g>:ratio>=.5?<><path d="M80 76C56 58 68 43 80 40C96 49 100 65 80 76" fill={species.color}/><path d="M68 65l12 14 13-14" fill="#729a59"/></>:<path d="M80 104C65 92 74 79 81 76C91 88 92 97 80 104" fill="#91b874"/>}
  </>}
 </svg>
}
