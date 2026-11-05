import GardenAnimalKeepsake from './GardenAnimalKeepsake'
import type {CSSProperties} from 'react'
import {animalLegRig} from './gardenAnimalRig'
import {prestigeSpecies} from './gardenPrestigeSpecies'
import './GardenPrestige.css'
const origin={transformBox:'view-box',transformOrigin:'0px 0px'} as CSSProperties
export default function GardenPrestigeAnimal({animal,growth=1,className=''}:{animal:string;growth?:number;className?:string}){
 const p=prestigeSpecies[animal],rig=animalLegRig(animal),stage=growth>=1?'adult':growth>=.5?'growing':'baby',adult=stage==='adult',baby=stage==='baby',heaven=p.garden==='heaven',kind=p.kind
 const bird=p.bird,headX=kind==='crane'?44:kind==='tortoise'?39:bird?63:47,headY=kind==='crane'?43:kind==='tortoise'?108:bird?72:86
 return <svg className={'garden-animal garden-prestige-animal '+(heaven?'is-celestial ':'')+className} data-species={animal} data-stage={stage} data-animal-design="chibi-natural-v1" viewBox="0 0 160 160" fill={p.coat} stroke={heaven?'#a39476':'#8b8a78'} strokeWidth="1.7" strokeLinejoin="round" aria-hidden="true">
  {heaven&&<g className="prestige-aura" stroke="#d8ba70" fill="none" opacity={adult?.65:.3}><ellipse cx="80" cy="91" rx={adult?66:52} ry="52" strokeDasharray="3 9"/><path d="M142 58v12m-6-6h12M19 88v10m-5-5h10"/></g>}
  <ellipse cx="80" cy="150" rx="47" ry="4" fill={heaven?'#c3bdcc':'#506458'} opacity=".15" stroke="none"/>
  <g data-anatomy="connected-silhouette" transform={'translate(80 147) scale('+(baby?.9:stage==='growing'?.96:1)+') translate(-80 -147)'}>
  {Array.from({length:rig.count},(_,i)=>{
   const n=Math.acos((rig.ground-rig.hip)/(2*rig.length))*180/Math.PI*(bird||i%2===0?1:-1),w=kind==='tortoise'?8:bird?3.8:9
   return <g key={i} data-leg={i} className="garden-joint-socket" transform={'translate('+rig.xs[i]+' '+rig.hip+')'}><g className="garden-joint-carriage"><g className="garden-joint-upper" style={{...origin,transform:'rotate('+(-n)+'deg)'}}><path d={'M0 0V'+rig.length} stroke={p.shade} strokeWidth={w} strokeLinecap="round"/><g transform={'translate(0 '+rig.length+')'}><g className="garden-joint-lower" style={{...origin,transform:'rotate('+(2*n)+'deg)'}}><path d={'M0 0V'+rig.length} stroke={p.coat} strokeWidth={w-1} strokeLinecap="round"/><g transform={'translate(0 '+rig.length+')'}><g className="garden-joint-foot" style={{...origin,transform:'rotate('+(-n)+'deg)'}}><ellipse cx="-2" cy="-1" rx={bird?6:8} ry="3.5" fill={p.shade} stroke="#847b67" strokeWidth="1.2"/></g></g></g></g></g></g></g>
  })}
  <g data-anatomy="body">
   <g className="garden-animal-tail" style={{transformBox:'view-box',transformOrigin:'117px 107px'}}>
    {kind==='dragon'?<path d="M109 111q54 32 39-12l-11 10 3-24-17 18" fill={p.shade}/>:kind==='rooster'?<g fill={p.shade}><path d="M106 111q8-54 31-47 15 13-11 52"/><path d="M113 114q25-47 39-29 9 17-26 35" fill="#c8bb88"/></g>:kind==='horse'?<path d="M121 105q29 0 23 38-17-13-17-28" fill={p.shade}/>:kind==='lion'?<><path d="M119 108q29 15 23-14" fill="none" stroke={p.coat} strokeWidth="6"/><ellipse cx="141" cy="92" rx="6" ry="9" fill={p.shade}/></>:kind==='wolf'?<path data-anatomy="wolf-tail" d="M118 108q26-22 31-9-2 23-24 24l-11-7" fill={p.coat}/>:kind==='panda'?<circle cx="124" cy="112" r="7" fill={p.light}/>:kind==='crane'||kind==='eagle'?<path d="m113 108 28-12-12 29-19-1" fill={p.shade}/>:kind==='rabbit'?<circle cx="124" cy="111" r="12" fill={p.light}/>:kind==='cat'?<path d="M119 109q33 17 25-22" stroke={p.coat} strokeWidth="8" strokeLinecap="round" fill="none"/>:<path d="M113 107q25-15 29 2-4 19-25 12" fill={p.coat}/>}
   </g>
   <ellipse cx="84" cy={kind==='tortoise'?119:108} rx={kind==='dragon'?46:bird?34:41} ry={kind==='tortoise'?18:kind==='horse'?26:28} fill={p.coat}/>
   {kind==='tortoise'&&<path d="M45 117q-19-4-16-19" fill="none" stroke={p.coat} strokeWidth="13" strokeLinecap="round"/>}
   {!bird&&kind!=='tortoise'&&<ellipse cx="110" cy="96" rx="7" ry="3" fill={p.light} opacity=".3" stroke="none"/>}
   {kind==='tortoise'?<g data-anatomy="shell"><path d="M37 121q-2-53 47-51 49-1 48 51Z" fill={p.shade}/><path d="m84 78-18 12v22l18 12 19-12V90Z" fill="#a9bca0" stroke="#d6dcb5"/><path d="m66 90-21 6m58-6 22 6m-59 16-21 7m58-7 22 7" fill="none" stroke="#d6dcb5"/></g>:null}
   {kind==='crane'&&<path d="M61 105Q21 89 43 64V42" fill="none" stroke={p.coat} strokeWidth="16" strokeLinecap="round"/>}
   {kind==='dragon'&&<><path d="m52 82 7-12 9 13 13-16 10 17 13-11 8 16" fill="#d7bf77"/><path d="M68 106q30-50 52-42l-7 40-34 16" fill="#b9d8cf" stroke="#6d9f98"/></>}
   {kind==='tiger'&&<g stroke={p.shade} strokeWidth="4"><path d="m69 79 4 19m13-21 1 22m15-16-3 19" fill="none"/></g>}
   {kind==='panda'&&<path d="M55 85q27 27 53-1l13 28q-30 22-70-1Z" fill={p.shade}/>}
   {!baby&&kind!=='tortoise'&&<GardenAnimalKeepsake adult={adult} celestial={heaven} heart={kind==='panda'} x={bird?99:105} y={bird?116:108}/>}
   {bird&&kind!=='crane'&&<path className="garden-animal-wing" style={{transformBox:'view-box',transformOrigin:'90px 93px'}} d="M88 92q35-11 28 20-26 10-28-20" fill={p.shade}/>}
  </g>
  <g transform={'translate('+headX+' '+headY+') scale('+(baby?1.04:1)+')'}>
   <g className="garden-animal-head" style={{transformBox:'view-box',transformOrigin:'7px 17px'}}>
    {kind==='lion'&&<path data-anatomy="lion-mane" d="M-32-20-18-34-4-29 12-34 29-23 34-7 28 6 31 22 13 34-3 29-19 34-31 21-28 5-36-8Z" fill={p.shade}/>}
    {['wolf','tiger','panda','lion','horse','goat','rabbit','cat'].includes(kind)&&<g fill={kind==='panda'?p.shade:p.coat}>
     {kind==='rabbit'?<><ellipse cx="-14" cy="-34" rx="8" ry={baby?22:30} transform="rotate(-12 -14 -34)"/><ellipse cx="12" cy="-36" rx="8" ry={baby?24:32} transform="rotate(10 12 -36)"/><path d="M-14-48v23m26-27v25" stroke="#e7c0ce" strokeWidth="5"/></>:kind==='wolf'||kind==='cat'?<path d="m-24-10-2-30 25 19m8 0 23-19-3 31"/>:kind==='goat'?<><path d="M-14-15q-28-12-25 2 10 13 25 7m28-9q28-12 25 2-10 13-25 7"/><path d="M-28-11h9m47 0h-9" stroke={p.light} strokeWidth="3"/></>:<><ellipse cx="-20" cy="-21" rx={kind==='horse'?6:10} ry={kind==='horse'?16:10}/><ellipse cx="19" cy="-21" rx={kind==='horse'?6:10} ry={kind==='horse'?16:10}/></>}
    </g>}
    {(kind==='goat'||kind==='dragon')&&<g fill="none" stroke="#c1a367" strokeWidth={adult?6:3}><path d={kind==='goat'?'M-17-17q-16-27 1-23m31 23q15-27-1-23':'M-14-19-6-39m-8 15-10-11m35 15 6-20m-4 11 9-4'}/></g>}
    {kind==='rooster'&&<path d="M-17-15q-11-21 1-22 7-8 12 3 10-10 15 3 15 5 4 17" fill="#d5a66c"/>}
    {kind==='horse'&&<path d="M-20-24q25-20 43 8l-8 11-30-3" fill={p.shade}/>}
    <ellipse rx={kind==='crane'?16:kind==='tortoise'?20:25} ry={kind==='horse'?29:kind==='crane'?18:kind==='tortoise'?18:24} fill={kind==='eagle'?p.light:p.coat}/>
    {kind==='wolf'||kind==='cat'?<path d="M-24 5 0 24 24 4Q10-1 0 10-10 1-24 5" fill={p.light}/>:bird?<path data-anatomy="beak" d={kind==='crane'?'m-14-1-28 7 28 6':kind==='eagle'?'M-20 0q-20 2-18 12l9-2 3 6 6-6Z':'m-21 1-15 7 15 7'} fill="#c6a465"/>:kind==='horse'?<path data-anatomy="horse-muzzle" d="M-18 6q-16 14-8 26 18 11 35-2l5-16" fill={p.light}/>:kind==='dragon'?<path data-anatomy="dragon-muzzle" d="M-14 6q-20-2-23 12 13 15 34 5l12-8" fill={p.light}/>:<ellipse cy="11" rx="14" ry="10" fill={p.light}/>}
    {kind==='eagle'&&<path d="M-14-9q6-4 13-1" stroke={p.shade} fill="none" strokeWidth="2"/>}
    {kind==='goat'&&<path data-anatomy="goat-beard" d="m-6 20 6 13 6-13" fill={p.light}/>}
    {kind==='horse'&&<><ellipse cx="-15" cy="23" rx="3" ry="2" fill={p.shade} stroke="none"/><path d="m9-21-13 8-5-7" fill={p.shade}/></>}
    {kind==='dragon'&&<g data-anatomy="dragon-whiskers" fill="none" stroke="#b99a5b" strokeWidth="1.8"><path d="M-24 19q-22-6-18 7m20-4q-10 11-20 4"/></g>}
    {kind==='panda'&&<g fill={p.shade}><ellipse cx="-12" cy="-1" rx="9" ry="11" transform="rotate(20 -12 -1)"/><ellipse cx="12" cy="-1" rx="9" ry="11" transform="rotate(-20 12 -1)"/></g>}
    {kind==='tiger'&&<g stroke={p.shade} strokeWidth="2.6"><path d="M-9-18 0-13 9-18m-16 9 7 3 7-3M-24 2l9 3m-8 4 9 1m38-8-9 3m8 4-9 1" fill="none"/></g>}
    {kind==='crane'&&<path d="M-11-14q11-8 22 0" stroke="#c38080" strokeWidth="6"/>}
    <g fill="#51564d" stroke="none"><ellipse cx={bird?-7:-10} cy="-2" rx={baby?3.6:3.1} ry="3.8"/>{!bird&&<ellipse cx="10" cy="-2" rx={baby?3.6:3.1} ry="3.8"/>}</g>
    {kind==='cat'&&<path d="m-12 10-17-3m17 8-18 3m42-8 17-3m-17 8 18 3" fill="none" strokeWidth="1.2"/>}
    {!bird&&<><ellipse cy="9" rx="3" ry="2.5" fill="#65716a"/><path d="M-4 17q4 3 8 0" fill="none"/></>}
    {baby&&<g fill="#e6b4ac" stroke="none" opacity=".7"><ellipse cx="-18" cy="9" rx="4" ry="2"/><ellipse cx="18" cy="9" rx="4" ry="2"/></g>}
    {adult&&<g data-anatomy="prestige-headpiece">{heaven?<><path d="m-12-23-1-9 7 4 6-9 6 9 7-4-1 9Z" fill="#e2cd8e" stroke="#b89d5e"/><path d="m0-32 2 3-2 3-2-3Z" fill="#8dc7c6"/></>:kind==='tortoise'?<g fill="none" stroke="#c6b17a" strokeWidth="2"><circle cx="-10" cy="-2" r="8"/><circle cx="10" cy="-2" r="8"/><path d="M-2-2h4"/></g>:null}</g>}
   </g>
  </g>
  </g>
 </svg>
}
