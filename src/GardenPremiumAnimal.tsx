import GardenAnimalKeepsake from './GardenAnimalKeepsake'
import type {CSSProperties} from 'react'
import {animalLegRig} from './gardenAnimalRig'
const origin={transformBox:'view-box',transformOrigin:'0px 0px'} as CSSProperties
export default function GardenPremiumAnimal({animal,className='',growth=1}:{animal:string;className?:string;growth?:number}){
 const rig=animalLegRig(animal),bird=animal==='peacock',stage=growth>=1?'adult':growth>=.5?'growing':'baby'
 const leg=(index:number)=>{
  const neutral=Math.acos((rig.ground-rig.hip)/(2*rig.length))*180/Math.PI,length=rig.length
  const color=bird?'#b18b50':index<2?'#a77b56':'#cfa779',thickness=bird?4:9
  return <g key={index} transform={`translate(${rig.xs[index]} ${rig.hip})`} className="garden-joint-socket" data-leg={index}>
   <g className="garden-joint-carriage"><g className="garden-joint-upper" style={{...origin,transform:`rotate(${-neutral}deg)`}}>
    <path d={`M0 0V${length}`} stroke={color} strokeWidth={thickness} strokeLinecap="round"/>
    <g transform={`translate(0 ${length})`}><g className="garden-joint-lower" style={{...origin,transform:`rotate(${neutral*2}deg)`}}>
     <path d={`M0 0V${length}`} stroke={color} strokeWidth={thickness-1} strokeLinecap="round"/>
     <g transform={`translate(0 ${length})`}><g className="garden-joint-foot" style={{...origin,transform:`rotate(${-neutral}deg)`}}>
      {bird?<path d="M-4 0H5m-2 0 3 2" fill="none" stroke="#b18b50" strokeWidth="2.5" strokeLinecap="round"/>:<path d="M-4 0H4" stroke="#705b50" strokeWidth="5" strokeLinecap="round"/>}
     </g></g>
    </g></g>
   </g></g>
  </g>
 }
 return <svg className={`garden-animal garden-premium-animal ${className}`} data-stage={stage} data-animal-design="chibi-natural-v1" viewBox="0 0 160 160" aria-hidden="true"><g transform="translate(160 0) scale(-1 1)"><g data-anatomy="connected-silhouette" transform={'translate(80 147) scale('+(stage==='baby'?.9:stage==='growing'?.96:1)+') translate(-80 -147)'}><ellipse cx="80" cy="148" rx="48" ry="6" fill="#5c644b" opacity=".13"/>{animal==='peacock'?<>
 <g className="garden-animal-tail" style={{transformBox:'view-box',transformOrigin:'78px 115px'}} stroke="#467b77" strokeWidth="2">{[-65,-43,-21,0,21,43,65].map((angle,i)=><g key={angle} transform={`rotate(${angle} 78 115)`}><ellipse cx="78" cy="67" rx="17" ry="48" fill={i%2?'#6db89c':'#8ac6a3'}/><ellipse cx="78" cy="42" rx="10" ry="14" fill="#e7cc7d" stroke="none"/><ellipse cx="78" cy="41" rx="6" ry="9" fill="#427b91" stroke="none"/><ellipse cx="78" cy="39" rx="3" ry="5" fill="#484b7d" stroke="none"/></g>)}</g>
 {Array.from({length:rig.count},(_,i)=>leg(i))}<ellipse cx="81" cy="117" rx="23" ry="24" fill="#75a6a6" stroke="#6f9296" strokeWidth="2"/><path d="M80 120q-11-26-4-50l17 1q-6 25 5 44" fill="#83aeb7"/><ellipse cx="87" cy="66" rx="17" ry="18" fill="#83aeb7" stroke="#6f9296" strokeWidth="2"/><path d="m101 65 12 6-13 4" fill="#e1bb67"/><path d="m80 49-4-10m10 9 1-12m5 13 6-8" stroke="#547aa4" strokeWidth="3" strokeLinecap="round"/><path d="M71 114q17-17 22 8-10 10-22-8" fill="#81bfc0"/><ellipse cx="92" cy="63" rx="5" ry="6" fill="#fffae8"/><circle cx="94" cy="64" r="2.5" fill="#3f4b50"/>
 {stage!=='baby'&&<GardenAnimalKeepsake adult={stage==='adult'} x={82} y={120}/>}
 </>:<>
 {Array.from({length:rig.count},(_,i)=>leg(i))}<g className="garden-animal-tail" style={{transformBox:'view-box',transformOrigin:'39px 98px'}}><path d="M39 94q-17-14-16-4 1 14 18 13" fill="#e6c7a0"/></g><ellipse cx="77" cy="103" rx="45" ry="29" fill="#cfa779" stroke="#a77b56" strokeWidth="2"/><path d="M99 100q-3-21 10-40l21 6-7 40" fill="#cfa779" stroke="#a77b56" strokeWidth="2"/><path d="m108 54-15-9q-10 20 11 20m23-11 16-10q5 19-13 21" fill="#cfa779" stroke="#a77b56" strokeWidth="2"/><path d="m105 52-7-19m8 10-8-2m24 11 8-23m-6 12 10-4" stroke="#947254" strokeWidth="4" strokeLinecap="round"/><ellipse cx="119" cy="69" rx="21" ry="23" fill="#dbb88d" stroke="#a77b56" strokeWidth="2"/><ellipse cx="128" cy="80" rx="13" ry="9" fill="#f2ddbb"/><ellipse cx="136" cy="77" rx="4" ry="3" fill="#6d5750"/><ellipse cx="115" cy="65" rx="3" ry="4" fill="#5e514c"/><path d="M105 83q2 25 12 29l5-21" fill="#f2ddbb"/>{[[47,93],[63,88],[80,91],[54,105],[72,106],[88,110]].map(([x,y])=><ellipse key={`${x}-${y}`} cx={x} cy={y} rx="4" ry="3" fill="#fff0cd"/>)}
 {stage!=='baby'&&<GardenAnimalKeepsake adult={stage==='adult'} x={82} y={100}/>}
 </>}</g></g></svg>
}
