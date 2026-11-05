import GardenAnimalKeepsake from './GardenAnimalKeepsake'
import type {CSSProperties} from 'react'
import {animalLegRig} from './gardenAnimalRig'
const origin={transformBox:'view-box',transformOrigin:'0px 0px'} as CSSProperties
const palettes:Record<string,{coat:string;shade:string;light:string;ink:string;vest:string}>={
 fox:{coat:'#e0ad7a',shade:'#c79965',light:'#fff0d5',ink:'#a08562',vest:'#52756b'},
 owl:{coat:'#baa48b',shade:'#a18c73',light:'#f7edd8',ink:'#8f7b63',vest:'#7b7195'},
 bear:{coat:'#c6a888',shade:'#ad8e6c',light:'#f3dfbd',ink:'#92795e',vest:'#9a7c93'},
 elephant:{coat:'#a6bfbb',shade:'#839f9e',light:'#d6e2d4',ink:'#698989',vest:'#617e99'},
 swan:{coat:'#fff8e8',shade:'#ded5bf',light:'#fffdf5',ink:'#9c9482',vest:'#a29bbb'}
}
function Eye({x,y,baby=false}:{x:number;y:number;baby?:boolean}){
 return <g stroke="none"><ellipse cx={x} cy={y} rx={baby?3.6:3.1} ry={baby?4.3:3.7} fill="#51554b"/><circle cx={x-.8} cy={y-1.1} r=".9" fill="#fffdf0"/></g>
}
export default function GardenValleyLead({animal,growth=1,className=''}:{animal:string;growth?:number;className?:string}){
 const stage=growth>=1?'adult':growth>=.5?'growing':'baby',adult=stage==='adult',baby=stage==='baby',p=palettes[animal],rig=animalLegRig(animal),bird=animal==='owl'||animal==='swan'
 const head=animal==='owl'?{x:81,y:77}:animal==='swan'?{x:47,y:50}:animal==='elephant'?{x:50,y:85}:{x:47,y:84}
 const legs=Array.from({length:rig.count},(_,index)=>{
  const neutral=Math.acos((rig.ground-rig.hip)/(2*rig.length))*180/Math.PI*(bird||index%2===0?1:-1),far=index<rig.count/2,color=far?p.shade:p.coat,width=bird?3.8:animal==='elephant'?12:animal==='bear'?10:7.5
  return <g key={index} transform={'translate('+rig.xs[index]+' '+rig.hip+')'} data-leg={index} className="garden-joint-socket">
   <g className="garden-joint-carriage"><g className="garden-joint-upper" style={{...origin,transform:'rotate('+(-neutral)+'deg)'}}>
    <path d={'M0 0V'+rig.length} stroke={p.ink} strokeWidth={width+1.6} strokeLinecap="round"/><path d={'M0 0V'+rig.length} stroke={color} strokeWidth={width} strokeLinecap="round"/>
    <g transform={'translate(0 '+rig.length+')'}><g className="garden-joint-lower" style={{...origin,transform:'rotate('+(2*neutral)+'deg)'}}>
     <path d={'M0 0V'+rig.length} stroke={p.ink} strokeWidth={width+1.5} strokeLinecap="round"/><path d={'M0 0V'+rig.length} stroke={color} strokeWidth={width} strokeLinecap="round"/>
     <circle r={width/2} fill={color} stroke="none"/>
     <g transform={'translate(0 '+rig.length+')'}><g className="garden-joint-foot" style={{...origin,transform:'rotate('+(-neutral)+'deg)'}}>
      {bird?<path d="M3 0H-7m3 0-3 2" stroke={animal==='swan'?'#b59a70':p.ink} strokeWidth="2.5" strokeLinecap="round"/>:<g><ellipse cx="-2" cy="-1" rx={animal==='elephant'?8.5:7} ry="4" fill={color} stroke={p.ink} strokeWidth="1.3"/>{animal==='elephant'&&<path d="m-7-1 1 2m3-2 1 2m3-2 1 2" stroke={p.light} strokeWidth="1.5"/>}</g>}
     </g></g>
    </g></g>
   </g></g>
  </g>
 })
 return <svg className={'garden-animal garden-valley-lead '+className} data-species={animal} data-stage={stage} data-animal-design="chibi-natural-v1" viewBox="0 0 160 160" aria-hidden="true" stroke={p.ink} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
  <ellipse cx="81" cy="150" rx={animal==='elephant'?49:42} ry="4.5" fill="#657969" opacity=".13" stroke="none"/>
  <g data-anatomy="connected-silhouette" transform={'translate(80 147) scale('+(baby?.9:stage==='growing'?.96:1)+') translate(-80 -147)'}>
   <g className="garden-animal-tail" style={{transformBox:'view-box',transformOrigin:animal==='fox'?'111px 109px':'119px 107px'}}>
    {animal==='fox'?<g data-anatomy="brush-tail"><path d="M109 108q17-4 20-26 2-18 14-22 13 31-2 53-14 17-32 7Z" fill={p.coat}/><path d="M143 60q9 22 1 35l-10-9-8-1q3-20 17-25Z" fill={p.light}/></g>:animal==='elephant'?<g><path d="M125 100q17 4 15 24" fill="none" stroke={p.shade} strokeWidth="3"/><path d="m139 120-4 8 8 1-2-9" fill={p.shade}/></g>:animal==='swan'?<path d="m115 110 25-15-3 25-25 5" fill={p.coat}/>:animal==='owl'?<path d="m89 120 13 15-20-3-9-10" fill={p.shade}/>:<circle cx="121" cy="104" r="8" fill={p.coat}/>}
   </g>
   {legs}
   {animal==='elephant'?<g data-anatomy="elephant-body"><path d="M37 102q-4-34 43-35 49-2 53 34l-4 24q-13 11-26 4H59q-18 7-21-9Z" fill={p.coat}/><path d="M73 125q19 4 37-1" fill="none" stroke={p.shade}/></g>:animal==='owl'?<path d="M51 94q-4-21 28-22 34-2 35 25l-5 25q-30 20-56 0Z" fill={p.coat}/>:animal==='swan'?<g data-anatomy="swan-body"><path d="M48 111q5-22 39-20 32-1 43 19l-8 14q-22 16-53 3-18-4-21-16Z" fill={p.coat}/><path d="M59 113Q29 102 43 77q18-22 3-28" fill="none" stroke={p.ink} strokeWidth="17"/><path d="M59 113Q29 102 43 77q18-22 3-28" fill="none" stroke={p.coat} strokeWidth="13"/></g>:animal==='bear'?<path d="M45 106C43 86 58 76 82 76c26-1 44 10 44 31 0 21-15 28-41 28-25 0-39-8-40-29Z" fill={p.coat}/>:<path d="M44 108C44 92 57 85 78 85c23-1 42 8 43 24 2 17-14 24-36 24-24 0-41-7-41-25Z" fill={p.coat}/>}
   {(animal==='fox'||animal==='bear')&&<ellipse cx="106" cy="95" rx="7" ry="3" fill={p.light} opacity=".28" stroke="none"/>}
   {animal==='owl'&&<g><ellipse cx="81" cy="110" rx="20" ry="21" fill={p.light} stroke="none"/><g stroke={p.shade} strokeWidth="1.6" fill="none"><path d="m72 106 3 3 3-3m7 0 3 3 3-3m-19 10 3 3 3-3m7 0 3 3 3-3"/></g><path className="garden-animal-wing" style={{transformBox:'view-box',transformOrigin:'53px 96px'}} d="M53 93q-12 8-7 29 12 1 20-16" fill={p.shade}/><path d="M110 94q14 8 7 27-10 1-20-15" fill={p.shade}/></g>}
   {animal==='swan'&&<g className="garden-animal-wing" style={{transformBox:'view-box',transformOrigin:'77px 103px'}}><path d="M66 107q18-16 45 1-5 22-33 14-14-5-12-15Z" fill={p.light}/><path d="m81 111 19 3m-22 2 15 4" fill="none" stroke={p.shade}/></g>}
   {!baby&&animal!=='owl'&&animal!=='swan'&&<GardenAnimalKeepsake adult={adult} heart={animal==='bear'}/>}
   {animal==='swan'&&!baby&&<g data-anatomy="lead-outfit"><path d="M37 80q9 6 15 1" stroke="#c8af78" strokeWidth="2.5" fill="none"/>{adult&&<><path d="m44 84 4 5-4 5-4-5Z" fill="#bea8cb" stroke="#a9946e"/><circle cx="103" cy="111" r="4" fill="#e5cd92" stroke="#bfa66f"/></>}</g>}
   <g transform={'translate('+head.x+' '+head.y+') scale('+(baby?1.05:1)+')'}>
    <g className="garden-animal-head" style={{transformBox:'view-box',transformOrigin:'7px 18px'}}>
     {animal==='elephant'?<g data-anatomy="elephant-head"><path d="M-9-20q-14-14-25 0-8 12-3 26 4 11 17 8" fill={p.shade}/><path d="M-24-19q-10 1-8 16" stroke={p.light} fill="none"/><path d="M-21-10q-2-22 23-23 28-1 30 26L24 22q-16 13-33 3-13-8-12-35Z" fill={p.coat}/><path d="M5-23q31-16 37 9 6 30-16 41Q5 24 3 5Z" fill={p.coat}/><path d="M15-15q18-7 20 8 3 17-10 26-11-5-10-34" fill={p.light} stroke={p.shade} strokeWidth="1.2"/><g data-anatomy="trunk"><path d="M-17 5q-12 11-10 30 2 15-9 13-8-2-7-11" fill="none" stroke={p.ink} strokeWidth="14"/><path d="M-17 5q-12 11-10 30 2 15-9 13-8-2-7-11" fill="none" stroke={p.coat} strokeWidth="10.5"/><path d="m-29 24 5 1m-4 6 4 1" fill="none" stroke={p.shade} strokeWidth="1"/></g><Eye x={-8} y={-6} baby={baby}/><path d="M-5 13q3 3 7 0" fill="none" strokeWidth="1.2"/>{adult&&<path d="M-15 15q-12 11-16 3" fill="none" stroke="#fff1d0" strokeWidth="3.5"/>}</g>:animal==='owl'?<g data-anatomy="owl-face"><path d="m-25-7-4-22 19 8q11-4 21 0l19-8-2 23q5 31-26 33-33 0-27-34Z" fill={p.coat}/><path d="M0-10q-23-17-24 8 0 21 24 22Q26 17 25-3 20-26 0-10Z" fill={p.light}/><Eye x={-12} y={1} baby={baby}/><Eye x={12} y={1} baby={baby}/><path d="m-4 9 4 7 4-7" fill="#d0a66d"/>{adult&&<g data-anatomy="lead-glasses" fill="none" stroke="#ac935f" strokeWidth="2"><circle cx="-12" cy="1" r="10"/><circle cx="12" cy="1" r="10"/><path d="M-2 1h4m-28-2-5-3m55 3 5-3"/></g>}</g>:animal==='swan'?<g data-anatomy="swan-face"><ellipse rx="16" ry="17" fill={p.coat}/><path d="m-13 1-20 5q7 6 20 4Z" fill="#d7ad76"/><path d="M-15 2h5v7h-5" fill="#6b7774" stroke="none"/><Eye x={-5} y={-1} baby={baby}/></g>:animal==='fox'?<g data-anatomy="fox-face"><path d="m-20-6-4-27 23 16 17-14 7 29q5 24-18 31-16 1-35-13-9-9 10-22Z" fill={p.coat}/><path d="m-18-16-2-10 11 9m16-1 10-8 2 13" fill="#e7b5a0" stroke="none"/><path d="M-27 8q14-6 24 3l18-4q-5 18-16 18-17-2-26-17Z" fill={p.light}/><ellipse cx="-24" cy="10" rx="4" ry="3" fill="#5d594f" stroke="none"/><Eye x={-9} y={-1} baby={baby}/><Eye x={10} y={0} baby={baby}/><path d="M-14 16q6 4 10 0" fill="none" strokeWidth="1.2"/></g>:<g data-anatomy="bear-face"><circle cx="-17" cy="-22" r="10" fill={p.coat}/><circle cx="17" cy="-22" r="10" fill={p.coat}/><circle cx="-17" cy="-22" r="5" fill={p.light} stroke="none"/><circle cx="17" cy="-22" r="5" fill={p.light} stroke="none"/><path d="M-25-3q-1-23 25-24 27 0 26 26 0 25-26 25-25-1-25-27Z" fill={p.coat}/><ellipse cx="-3" cy="12" rx="15" ry="10" fill={p.light} stroke="none"/><Eye x={-12} y={-2} baby={baby}/><Eye x={10} y={-2} baby={baby}/><ellipse cx="-3" cy="9" rx="5" ry="3.5" fill="#625548" stroke="none"/><path d="M-3 13v4m-5 0q5 4 10 0" fill="none" strokeWidth="1.2"/></g>}
     {baby&&animal!=='elephant'&&<g fill="#e0ad9e" opacity=".65" stroke="none"><ellipse cx={animal==='owl'?-19:-16} cy="10" rx="4" ry="2.5"/>{animal!=='swan'&&<ellipse cx="18" cy="10" rx="4" ry="2.5"/>}</g>}
    </g>
   </g>
   {animal==='owl'&&!baby&&<g data-anatomy="lead-outfit"><path d="m72 111 9 4 9-4v10l-9-4-9 4Z" fill={adult?'#a89468':p.vest}/><circle cx="81" cy="116" r="2.5" fill="#e8d19e"/></g>}
  </g>
 </svg>
}
