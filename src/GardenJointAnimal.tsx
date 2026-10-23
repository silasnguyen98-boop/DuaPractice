import type {CSSProperties} from 'react'
import {animalLegRig} from './gardenAnimalRig'
import {gardenAnimalLook,type AnimalStage} from './gardenAnimalAppearance'
import {GardenSpeciesBody,GardenSpeciesHead,GardenSpeciesTail,GardenSpeciesWing} from './GardenSpeciesParts'
const origin={transformBox:'view-box',transformOrigin:'0px 0px'} as CSSProperties
export default function GardenJointAnimal({animal,className='',growth=1}:{animal:string;className?:string;growth?:number}){
 const stage:AnimalStage=growth>=1?'adult':growth>=.5?'growing':'baby',p=gardenAnimalLook(animal,stage),bird=animal==='chicken'||animal==='duck',rabbit=animal==='rabbit',rig=animalLegRig(animal)
 const leg=(index:number)=>{
  const neutral=Math.acos((104-rig.hip)/(2*rig.length))*180/Math.PI,back=index<rig.count/2,fill=bird||animal==='sheep'?p.leg:back?p.shade:p.leg,length=rig.length
  const thickness=bird?3.2:animal==='pig'?8+p.age:animal==='cat'||rabbit?6.5+p.age*.6:7.5+p.age*.7
  const hoof=animal==='cow'||animal==='pig'||animal==='sheep'
  return <g key={index} transform={`translate(${rig.xs[index]} ${rig.hip})`} data-leg={index} data-anatomy={rabbit?'hind-leg':undefined} className="garden-joint-socket">
   <g className="garden-joint-carriage"><g className="garden-joint-upper" style={{...origin,transform:`rotate(${-neutral}deg)`}}>
    <path d={`M0 0V${length}`} fill="none" stroke={p.ink} strokeWidth={thickness+2} strokeLinecap="round"/>
    <path d={`M0 0V${length}`} fill="none" stroke={fill} strokeWidth={thickness} strokeLinecap="round"/>
    <g transform={`translate(0 ${length})`}><g className="garden-joint-lower" style={{...origin,transform:`rotate(${neutral*2}deg)`}}>
     <path d={`M0 0V${length}`} fill="none" stroke={p.ink} strokeWidth={thickness+1.5} strokeLinecap="butt"/>
     <path d={`M0 0V${length}`} fill="none" stroke={fill} strokeWidth={thickness} strokeLinecap="butt"/>
     <circle r={thickness/2+.2} fill={fill} stroke="none"/>
     <g transform={`translate(0 ${length})`}><g className="garden-joint-foot" style={{...origin,transform:`rotate(${-neutral}deg)`}}>
      {animal==='duck'?<path data-anatomy="webbed-foot" d="M2-2 5 2-7 2-9 0-4-3Z" fill="#d6a05a" stroke="#a57e48" strokeWidth="1.3"/>:animal==='chicken'?<path data-anatomy="clawed-foot" d="M3 0H-7m5 0-4 2m5-2-4-2" fill="none" stroke="#b98848" strokeWidth="2.4"/>:hoof?<g data-anatomy="cloven-hoof"><rect x="-4.7" y="-3" width={p.age===0?8.5:10} height="4.5" rx="2.5" fill={p.hoof} strokeWidth="1"/><path d="M0-2v3" stroke={p.shade} strokeWidth=".8"/></g>:<ellipse cx="-1.5" cy="-1" rx={rabbit?8:5.5} ry={rabbit?3.4:2.9} fill={p.light} stroke={p.ink} strokeWidth="1.3"/>}
     </g></g>
    </g></g>
   </g></g>
  </g>
 }
 return <svg className={`garden-animal garden-animal-jointed ${className}`} data-species={animal} data-stage={stage} data-animal-design="round-growth-v11" viewBox="0 0 120 110" preserveAspectRatio="xMidYMax meet" aria-hidden="true" fill={p.coat} stroke={p.ink} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
  <g transform="translate(0 6)">
   {Array.from({length:rig.count},(_,i)=>leg(i))}
   <g className="garden-animal-tail" style={{transformOrigin:'99px 72px'}}><GardenSpeciesTail animal={animal} stage={stage}/></g>
   <GardenSpeciesBody animal={animal} stage={stage}/>
   {rabbit&&<g className="garden-rabbit-forepaws" data-anatomy="tucked-forepaws" style={{transformBox:'view-box',transformOrigin:'45px 80px',transform:'rotate(-8deg)'}}><path d="M43 79q-7 3-5 12 4 6 9 0l3-9" fill={p.shade} strokeWidth="1.7"/><path d="M51 80q-5 5-3 13 5 5 9-1l1-8" fill={p.light} strokeWidth="1.7"/></g>}
   {bird&&<g className="garden-animal-wing" style={{transformOrigin:'62px 66px'}}><GardenSpeciesWing animal={animal} stage={stage}/></g>}
   <g className="garden-animal-head" style={{transformOrigin:'43px 55px'}}><GardenSpeciesHead animal={animal} stage={stage}/></g>
  </g>
 </svg>
}

export function GardenJointFish({animal,className='',growth=1}:{animal:string;className?:string;growth?:number}){
 const koi=animal==='koi',stage:AnimalStage=growth>=1?'adult':growth>=.5?'growing':'baby',a=stage==='baby'?0:stage==='growing'?1:2
 const coat=koi?'#fff7e9':'#f5ca7e',fin=koi?'#f1c5a5':'#f6d99e'
 return <svg className={`garden-animal garden-animal-jointed ${className}`} data-species={animal} data-stage={stage} data-animal-design="round-growth-v11" viewBox="0 0 120 110" aria-hidden="true" stroke="#796550" strokeWidth="2.3" strokeLinejoin="round" strokeLinecap="round">
  <g className="garden-fish-tail"><path data-anatomy={koi?'forked-tail':'fan-tail'} d={koi?'M80 58q24-23 30-14l-6 17q12 17 4 20-13 2-28-15Z':'M79 55q23-27 31-16 5 7-4 22 13 18 5 23-13 9-32-15Z'} fill={fin}/><path d="m91 59 13-11m-13 17 13 9" stroke="#dfb183" strokeWidth="1.4"/></g>
  <path d="M46 43q9-17 20-8l3 17" fill={fin}/>
  <path className="garden-animal-body-shape" data-anatomy={koi?'carp-body':'goldfish-body'} d={(koi?[
   'M19 59q5-18 28-19 26-1 40 18v9Q73 84 46 81 20 80 19 59Z',
   'M17 59q4-20 30-21 28-1 42 20v9Q73 86 45 83 18 81 17 59Z',
   'M15 59q4-21 32-22 29-1 44 21v10Q73 87 44 84 16 82 15 59Z',
  ]:[
   'M23 58q2-22 28-22 25 0 34 22v10Q76 88 48 84 22 83 23 58Z',
   'M21 58q2-24 30-24 27 0 36 24v10Q76 90 47 86 20 84 21 58Z',
   'M19 58q2-26 32-26 29 0 38 26v10Q76 92 46 88 18 85 19 58Z',
  ])[a]} fill={coat}/>
  {koi&&<g data-anatomy="koi-markings" fill="#e3a083" stroke="none"><path d="M43 40q13-6 20 5 3 11-10 14-14-3-10-19Z"/><path d="M76 58q13 3 12 11-4 10-14 11-11-10 2-22Z"/></g>}
  <path d="M53 65q19-2 18 12-9 9-18-2Z" fill={fin} strokeWidth="1.6"/>
  <ellipse cx="32" cy="56" rx="3.2" ry="4" fill="#514238" stroke="none"/><circle cx="31" cy="54.6" r="1" fill="#fff" stroke="none"/>
  <ellipse cx="29" cy="66" rx="4.5" ry="3.1" fill="#efa99b" stroke="none"/>
  <path d="M22 65q3 4 6 0" fill="none" strokeWidth="1.3"/>
  <path d="M45 70q-2 4 1 7" stroke="#d7b28c" strokeWidth="1.2" fill="none"/>
  {koi&&a===2&&<path data-anatomy="barbels" d="M19 66q-6 0-6 5m9-3q-5 3-3 6" fill="none" strokeWidth="1.3"/>}
 </svg>
}
