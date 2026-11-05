import GardenValleyPlant from './GardenValleyPlant'
export default function GardenPremiumPlant({plant,ratio}:{plant:string;ratio:number}){
 if(['cherryBlossom','magnolia','wisteria','jacaranda','osmanthus'].includes(plant))return <GardenValleyPlant plant={plant} ratio={ratio}/>
 const mature=ratio>=1
 return <svg className="garden-flower garden-flat-flower" viewBox="0 0 160 170" aria-hidden="true" data-flower={plant}>
 <ellipse cx="80" cy="151" rx="28" ry="5" fill="#65505b" opacity=".12"/>
 {ratio<=0?<><ellipse cx="80" cy="144" rx="8" ry="5" fill="#ae826c"/><path d="m77 143 6-2" stroke="#e4c5a0" strokeWidth="2"/></>:<g transform={`translate(80 149) scale(${.45+.55*Math.min(1,ratio*1.5)}) translate(-80 -149)`}>
 <path d="M80 148Q75 100 84 56m-3 58-30-23m30 8 29-27" stroke="#608058" strokeWidth="5" fill="none" strokeLinecap="round"/>
 <path d="M77 133Q43 136 38 112q28-7 39 21m5-18q38 3 40-24-26-2-40 24M80 91Q48 88 53 68q25-1 27 23" fill="#87a975" stroke="#638557" strokeWidth="2"/>
 {ratio>=.5&&(plant==='rubyRose'?<g transform="translate(84 55)">
 {[0,60,120,180,240,300].map(angle=><ellipse key={angle} cy="-13" rx={mature?20:12} ry={mature?26:16} transform={`rotate(${angle})`} fill="#d67891" stroke="#b85877" strokeWidth="2"/>)}<circle r={mature?20:12} fill="#bb5475"/><path d="M-11 3Q-10-13 5-10T10 8Q-6 18-9 5T4 0" fill="none" stroke="#efb0bb" strokeWidth="3" strokeLinecap="round"/>
 </g>:<g transform="translate(88 67)" stroke="#72518d" strokeWidth="1.5">{[[0,0],[15,0],[-8,13],[8,14],[22,13],[-1,28],[15,28],[7,41]].map(([x,y])=><circle key={`${x}-${y}`} cx={x} cy={y} r={mature?11:7} fill={mature?'#9b79b9':'#b0be86'}/>)}<path d="M-7-10q16-20 38-9-10 20-31 17" fill="#91b27c" stroke="#638557"/></g>)}
 </g>}</svg>
}
