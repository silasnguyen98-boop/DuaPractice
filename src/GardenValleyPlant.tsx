import catalog from './gardenCatalog.json'
export default function GardenValleyPlant({plant,ratio}:{plant:string;ratio:number}){
 const species=catalog.flowers.find(item=>item.id===plant)!,mature=ratio>=1,stage=ratio<=0?'seed':ratio<.5?'sprout':mature?'bloom':'bud'
 const positions=[[48,65],[76,46],[106,59],[121,85],[88,78],[57,94],[92,104]]
 return <svg className="garden-flower garden-flat-flower garden-valley-tree" data-flower={plant} data-stage={stage} viewBox="0 0 160 170" aria-hidden="true">
  <ellipse cx="80" cy="151" rx="31" ry="5" fill="#65505b" opacity=".12"/>
  {ratio<=0?<><ellipse cx="80" cy="145" rx="9" ry="5" fill="#9a795c"/><path d="m76 144 8-2" stroke="#e6c89e" strokeWidth="2"/></>:<g transform={'translate(80 149) scale('+(.35+.65*Math.min(1,ratio))+') translate(-80 -149)'}>
   <path d="M76 149q6-48 3-91m0 60L46 81m33 22 35-37m-35 19L62 55" fill="none" stroke="#927353" strokeWidth={mature?7:5} strokeLinecap="round"/>
   {positions.map(([x,y],i)=><g key={i} transform={'translate('+x+' '+y+')'}>
    <ellipse rx={plant==='wisteria'?20:23} ry="17" fill={i%2?'#9ab77d':'#799e68'} stroke="#608452" strokeWidth="1.5"/>
    {ratio>=.5&&(plant==='wisteria'?<g className="valley-flower-cluster" style={{transformOrigin:'0px 0px'}}>{Array.from({length:mature?5:2},(_,j)=><g key={j} transform={'translate('+((j%2?1:-1)*(9-j))+' '+(j*7+4)+')'}><ellipse rx={8-j*.7} ry="6" fill={species.color} stroke="#8f77b1" strokeWidth="1"/><path d="M-2 0h4" stroke="#eadfbc"/></g>)}</g>:plant==='osmanthus'?<g className="valley-flower-cluster">{Array.from({length:mature?7:3},(_,j)=><g key={j} transform={'translate('+(Math.cos(j*2.4)*14)+' '+(Math.sin(j*2.4)*10)+')'}>{[0,90,180,270].map(a=><ellipse key={a} cy="-3" rx="2.7" ry="4" transform={'rotate('+a+')'} fill={species.color}/>)}<circle r="1.5" fill={species.center}/></g>)}</g>:<g className="valley-flower-cluster">{Array.from({length:mature?3:1},(_,j)=><g key={j} transform={'translate('+((j-1)*11)+' '+(j%2?5:-4)+')'}>{Array.from({length:plant==='magnolia'?7:5},(_,k)=><ellipse key={k} cy={plant==='magnolia'?-8:-5} rx={plant==='magnolia'?5:4} ry={plant==='magnolia'?11:7} transform={'rotate('+(k*(plant==='magnolia'?360/7:72))+')'} fill={species.color} stroke={plant==='magnolia'?'#d3bcab':plant==='jacaranda'?'#7e6ab9':'#d88ba4'} strokeWidth=".8"/>)}<circle r="3" fill={species.center}/></g>)}</g>)}
   </g>)}
  </g>}
 </svg>
}
