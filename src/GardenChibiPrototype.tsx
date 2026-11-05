import type {CSSProperties} from 'react'
import {animalLegRig} from './gardenAnimalRig'
const origin={transformBox:'view-box',transformOrigin:'0px 0px'} as CSSProperties
function manePath(radius:number){
 const x=53,y=80,point=(a:number,r:number)=>[x+Math.cos(a)*r,y+Math.sin(a)*r]
 const first=point(0,radius);let d='M'+first.join(' ')
 for(let i=0;i<12;i++){const control=point((i+.5)*Math.PI/6,radius+5),end=point((i+1)*Math.PI/6,radius);d+='Q'+control.join(' ')+' '+end.join(' ')}
 return d+'Z'
}
function Eye({x,y,size=3}:{x:number;y:number;size?:number}){
 return <g stroke="none"><ellipse cx={x} cy={y} rx={size} ry={size*1.22} fill="#4b514b"/><circle cx={x-.85} cy={y-1.3} r="1" fill="#fffdf3"/></g>
}
export default function GardenChibiPrototype({animal,growth=1,className=''}:{animal:'elephant'|'lionCEO';growth?:number;className?:string}){
 const elephant=animal==='elephant',stage=growth>=1?'adult':growth>=.5?'growing':'baby',baby=stage==='baby',adult=stage==='adult',rig=animalLegRig(animal)
 const p=elephant?{coat:'#becdc5',shade:'#a5b9af',light:'#e5e7d9',ink:'#7c9387'}:{coat:'#e1c18a',shade:'#c9a56e',light:'#fff0cf',ink:'#9c805a'}
 return <svg className={'garden-animal garden-chibi-prototype '+className} data-species={animal} data-stage={stage} data-animal-design="chibi-prototype-v1" viewBox="0 0 160 160" aria-hidden="true" stroke={p.ink} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
  <ellipse cx="82" cy="150" rx="43" ry="4" fill="#7e8968" opacity=".12" stroke="none"/>
  <g data-anatomy="connected-silhouette" transform={'translate(80 147) scale('+(baby?.9:stage==='growing'?.96:1)+') translate(-80 -147)'}>
   <g className="garden-animal-tail" style={{transformBox:'view-box',transformOrigin:'119px 109px'}}>
    {elephant?<><path d="M120 107q21 6 17 23" stroke={p.shade} strokeWidth="3" fill="none"/><path d="m136 126-3 7 7-1-2-6" fill={p.shade} strokeWidth="1.1"/></>:<><path d="M118 110q27 13 21-9" stroke={p.coat} strokeWidth="5" fill="none"/><path d="M136 95q-6 6 2 12 9-5 3-12" fill="#b58a56" strokeWidth="1.3"/></>}
   </g>
   {Array.from({length:rig.count},(_,i)=>{
    const angle=Math.acos((rig.ground-rig.hip)/(2*rig.length))*180/Math.PI*(i%2===0?1:-1),fill=i<2?p.shade:p.coat,width=elephant?12:9
    return <g key={i} data-leg={i} className="garden-joint-socket" transform={'translate('+rig.xs[i]+' '+rig.hip+')'}><g className="garden-joint-carriage"><g className="garden-joint-upper" style={{...origin,transform:'rotate('+(-angle)+'deg)'}}>
     <path d={'M0 0V'+rig.length} stroke={p.ink} strokeWidth={width+1.4} strokeLinecap="round"/><path d={'M0 0V'+rig.length} stroke={fill} strokeWidth={width} strokeLinecap="round"/>
     <g transform={'translate(0 '+rig.length+')'}><g className="garden-joint-lower" style={{...origin,transform:'rotate('+(2*angle)+'deg)'}}>
      <path d={'M0 0V'+rig.length} stroke={p.ink} strokeWidth={width+1.4} strokeLinecap="round"/><path d={'M0 0V'+rig.length} stroke={fill} strokeWidth={width} strokeLinecap="round"/><circle r={width/2} fill={fill} stroke="none"/>
      <g transform={'translate(0 '+rig.length+')'}><g className="garden-joint-foot" style={{...origin,transform:'rotate('+(-angle)+'deg)'}}>
       <ellipse cx="-2" cy="-1" rx={elephant?8:7} ry="4" fill={fill} strokeWidth="1.2"/>
       <path d={elephant?'m-7-1v2m4-2v2m4-2v2':'m-6 0v2m3-2v2'} stroke={elephant?p.light:p.ink} strokeWidth="1.2"/>
      </g></g>
     </g></g>
    </g></g></g>
   })}
   <path data-anatomy="body" d={elephant?'M43 108q-3-29 36-31 43-3 51 26l-4 24q-30 17-69 2-13-4-14-21Z':'M47 109q-1-27 35-28 39-2 44 25l-3 22q-31 14-63 2-13-4-13-21Z'} fill={p.coat}/>
   <path d={elephant?'M78 126q18 5 33 0':'M79 127q16 4 27-1'} stroke={p.shade} strokeWidth="1.3" fill="none"/>
   <ellipse cx={elephant?112:109} cy="96" rx="8" ry="4" fill={p.light} opacity=".3" stroke="none"/>
   {!baby&&<g data-anatomy="small-role-accessory" transform="translate(105 108)">
    <circle r={adult?5:3} fill={elephant?'#edf0df':'#f8e6b8'} stroke={elephant?'#8ca39b':'#b49662'} strokeWidth="1"/>
    {adult&&<path d={elephant?'M-2-2h4v4h-4Zm2-2v1m0 6v1m-4-4h1m6 0h1':'m0-3 1 2 2 1-2 1-1 2-1-2-2-1 2-1Z'} fill={elephant?'none':'#ba9254'} stroke={elephant?'#809d92':'none'} strokeWidth="1.1"/>}
   </g>}
   <g className="garden-animal-head" style={{transformBox:'view-box',transformOrigin:'60px 105px'}}>
    {elephant?<g data-anatomy="elephant-face">
     <ellipse cx="30" cy="80" rx={baby?21:19} ry="26" fill={p.shade}/>
     <ellipse cx="29" cy="81" rx="12" ry="18" fill="#dbe1d3" stroke="none"/>
     <path d="M23 80q-1-32 29-32 29 0 30 31l-4 18q-14 23-37 13-18-8-18-30Z" fill={p.coat}/>
     <path data-anatomy="elephant-ear" d="M69 61q27-16 36 8 8 26-15 43-24-3-26-29Z" fill={p.coat}/>
     <path d="M76 68q17-7 21 9 3 17-10 26-13-4-11-35Z" fill="#e0e4d5" stroke={p.shade} strokeWidth="1.2"/>
     <Eye x={42} y={80} size={baby?3.5:3}/><Eye x={59} y={79} size={baby?3.1:2.7}/>
     <ellipse cx="34" cy="91" rx="5" ry="3" fill="#d8b8a7" opacity=".45" stroke="none"/>
     <path data-anatomy="trunk-outline" d="M47 96q-7 12-5 25 1 13-11 12-12-1-9-12" fill="none" stroke={p.ink} strokeWidth={baby?13:12}/>
     <path data-anatomy="trunk" d="M47 96q-7 12-5 25 1 13-11 12-12-1-9-12" fill="none" stroke={p.coat} strokeWidth={baby?10:9}/>
     <path d="m39 110 5 1m-5 5 5 1" stroke={p.shade} strokeWidth="1" fill="none"/>
     <path d="M55 100q4 4 8 0" stroke={p.ink} strokeWidth="1.2" fill="none"/>
     {adult&&<path d="M39 104q-8 8-12 2" fill="none" stroke="#fff2d4" strokeWidth="3"/>}
    </g>:<g data-anatomy="lion-face">
     <path data-anatomy="lion-mane" d={manePath(baby?30:adult?38:34)} fill={baby?'#d5b47c':'#c8a165'} stroke="#a98a5c" strokeWidth="1.6"/>
     <circle cx="31" cy="57" r={baby?11:10} fill={p.coat}/><circle cx="75" cy="57" r={baby?11:10} fill={p.coat}/>
     <circle cx="31" cy="57" r="5" fill="#edce9d" stroke="none"/><circle cx="75" cy="57" r="5" fill="#edce9d" stroke="none"/>
     <path d={baby?'M23 78q0-28 30-28 29 0 30 28 0 31-30 32-30-1-30-32Z':'M26 79q0-27 27-27 28 0 28 27 0 29-28 29-27 0-27-29Z'} fill={p.coat}/>
     <path d="M33 88q8-11 20-4 13-7 21 4 0 17-21 17-20 0-20-17Z" fill={p.light} stroke="none"/>
     <Eye x={41} y={78} size={baby?3.7:3.1}/><Eye x={64} y={78} size={baby?3.7:3.1}/>
     <path d="M48 89q5-3 10 0l-5 6Z" fill="#7b6550" stroke="none"/>
     <path d="M53 95v4m-7-1q3 4 7 1 4 3 7-1" stroke="#8c7257" strokeWidth="1.2" fill="none"/>
     <g fill="#d99b83" opacity={baby?.5:.3} stroke="none"><ellipse cx="31" cy="88" rx="4" ry="2.5"/><ellipse cx="75" cy="88" rx="4" ry="2.5"/></g>
     <path d="m37 94-8-1m39 1 8-1" stroke="#c09f73" strokeWidth="1" fill="none"/>
    </g>}
   </g>
  </g>
 </svg>
}
