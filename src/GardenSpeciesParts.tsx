import type {AnimalStage} from './gardenAnimalAppearance'
import {gardenAnimalLook} from './gardenAnimalAppearance'
type Props={animal:string;stage:AnimalStage}
const eye=(x:number,y:number,size=2.9)=><g stroke="none"><ellipse cx={x} cy={y} rx={size} ry={size*1.24} fill="#514238"/><circle cx={x-.8} cy={y-1.2} r=".85" fill="#fffdf6"/></g>
const cheeks=(left:number,right:number,y:number)=><g fill="#efb0a0" stroke="none" opacity=".85"><ellipse cx={left} cy={y} rx="4.2" ry="3.1"/><ellipse cx={right} cy={y} rx="4.2" ry="3.1"/></g>
const smile=(x:number,y:number)=><path d={`M${x-4} ${y}q1 4 4 1 3 3 4-1`} fill="none" stroke="#79604e" strokeWidth="1.5"/>

export function GardenSpeciesBody({animal,stage}:Props){
 const p=gardenAnimalLook(animal,stage),a=p.age,bird=animal==='duck'||animal==='chicken'
 const body=bird?[
  'M32 74C31 59 48 53 67 55c23-2 38 5 40 20 2 16-16 23-39 22-22 1-37-7-36-23Z',
  'M30 72C29 56 47 50 68 52c24-2 40 6 41 22 2 17-16 24-41 23-24 1-39-8-38-25Z',
  'M28 71C27 54 46 47 69 49c25-2 41 8 42 25 1 17-17 25-42 24-25 1-42-8-41-27Z',
 ]:animal==='rabbit'?[
  'M43 74C39 55 53 44 72 45c22-1 35 13 34 30-1 17-13 23-31 23-21 0-33-8-32-24Z',
  'M41 72C39 52 54 40 74 42c23 0 35 14 34 33-1 17-15 24-34 24-22 0-35-9-33-27Z',
  'M40 71C39 49 55 37 76 40c23 1 35 16 33 35-1 18-15 25-35 25-23 0-36-10-34-29Z',
 ]:animal==='sheep'?[
  'M42 54q3-9 13-7 9-8 19-3 12-4 18 5 13-1 16 11 8 8 1 18 3 12-10 14-8 9-19 3-12 6-22 0-14 5-18-7-13-2-11-14-6-11 13-20Z',
  'M40 51q4-10 15-8 9-8 20-3 13-4 19 6 14 0 16 12 9 9 1 20 3 12-11 15-9 9-21 2-12 7-23 0-14 4-19-8-13-3-10-15-5-12 13-21Z',
  'M39 49q4-11 15-8 10-9 21-3 13-4 20 6 14 0 16 13 9 9 1 21 2 13-11 15-9 10-22 2-12 7-23 0-15 4-20-8-13-3-10-15-5-13 13-23Z',
 ]:[
  'M32 73C31 54 48 45 69 46c24-1 40 9 41 27 2 18-15 25-39 25-24 0-39-8-39-25Z',
  'M30 71C29 50 47 40 70 42c25-1 42 10 42 30 1 19-16 27-42 27-25 0-41-9-40-28Z',
  'M28 70C27 48 46 37 71 39c26 0 43 12 42 33 1 20-17 28-43 28-27 0-43-10-42-30Z',
 ]
 return <>
  <path className="garden-animal-body-shape" data-anatomy={animal==='sheep'?'fleece':undefined} d={body[a]} fill={p.coat}/>
  {animal==='cow'&&<g fill={p.hoof} stroke="none"><path d="M62 49q14-3 20 5 5 11-7 16-15 3-19-8-2-8 6-13Z"/><path d="M95 71q10-6 15 3l-2 15q-5 7-15 3-8-7-2-15Z"/></g>}
  {animal==='cat'&&<g data-anatomy="calico-markings" stroke="none"><path d="M59 49q12-5 20 3 6 10-6 17-14 2-19-8Z" fill={p.shade}/><path d="M94 68q13-4 15 10 1 17-16 15-11-8-2-16Z" fill={p.hoof}/></g>}
  {animal==='rabbit'&&<path d="M83 71q16-5 19 8 3 12-12 14" fill="none" stroke={p.shade} strokeWidth="1.8"/>}
  <path d={bird?'M60 88q17 7 32-1':'M53 88q14 6 29 1'} fill="none" stroke={p.shade} strokeWidth="1.6"/>
  {animal==='sheep'&&<g fill="none" stroke={p.shade} strokeWidth="1.4"><path d="M59 57q-5-5-8 0m31 3q4-5 8-1M65 86q6 5 10 0"/></g>}
  {animal==='cow'&&a===2&&<g data-anatomy="udder" fill="#edc0b0" strokeWidth="1.2"><path d="M66 94q9 7 17 0"/><path d="m71 98v2m7-2v2"/></g>}
 </>
}

export function GardenSpeciesTail({animal,stage}:Props){
 const p=gardenAnimalLook(animal,stage)
 if(animal==='pig')return <path d="M106 71q10-9 11 0 0 8-6 5-5-3 2-6" fill="none" stroke={p.ink} strokeWidth="2.3"/>
 if(animal==='cat')return <g fill="none"><path d="M103 79q15-4 10-25" stroke={p.ink} strokeWidth="10"/><path d="M103 79q15-4 10-25" stroke={p.shade} strokeWidth="5.5"/><path d="m113 53 1 8" stroke={p.hoof} strokeWidth="5.5"/></g>
 if(animal==='rabbit')return <circle data-anatomy="cotton-tail" cx="107" cy="80" r="7" fill={p.light}/>
 if(animal==='sheep')return <path d="M105 74q9 1 7 9-2 7-8 3Z" fill={p.coat}/>
 if(animal==='chicken'||animal==='duck')return <path d="M93 70q2-19 11-17 8 5 2 19l-9 8" fill={p.coat}/>
 return <g fill="none"><path d="M105 68q12 7 7 21" stroke={p.ink} strokeWidth="3"/><path d="M111 85q-8 4-3 11 8 2 8-6Z" fill={p.hoof}/></g>
}

export function GardenSpeciesWing({animal,stage}:Props){
 const p=gardenAnimalLook(animal,stage)
 return <path data-anatomy="wing-feathers" d="M56 73q14-8 27 4-1 13-17 11-11-2-10-15Z" fill={p.light} stroke={p.shade} strokeWidth="1.8"/>
}

export function GardenSpeciesHead({animal,stage}:Props){
 const p=gardenAnimalLook(animal,stage),a=p.age
 const face='M8 61C7 43 19 33 35 34c18-1 29 11 28 28 0 17-12 26-29 25C17 88 7 78 8 61Z'
 if(animal==='cow')return <>
  {a>0&&<g data-anatomy="horns" fill="#e7c28b"><path d="M23 38q-6-8-2-13 6 0 7 12Z"/><path d="M43 37q1-13 6-13 6 5 0 15Z"/></g>}
  <path d="M18 48Q4 35 3 45q0 11 16 11m31-10q13-12 16-3 1 11-15 13" fill={p.coat}/>
  <path d="m9 46 8 5m38 0 5-6" stroke={p.skin} strokeWidth="4"/>
  <path d={face} fill={p.coat}/>
  <path d="M21 38q12-7 23 0l5 10q-13 5-28-4Z" fill={p.hoof} stroke="none"/>
  {eye(23,61)}{eye(46,61)}{cheeks(17,52,70)}
  <ellipse data-anatomy="muzzle" cx="35" cy="77" rx="16" ry="9" fill={p.skin} strokeWidth="1.6"/>
  <g fill="#be8d7d" stroke="none"><ellipse cx="29" cy="76" rx="1.7" ry="2"/><ellipse cx="41" cy="76" rx="1.7" ry="2"/></g>
  <path d="M31 82q4 2 8 0" fill="none" stroke="#b78272" strokeWidth="1.2"/>
 </>
 if(animal==='pig')return <>
  <path d="M19 45Q6 22 7 40l4 17m31-14q12-20 17-10l-3 23" fill={p.coat}/>
  <path d="m12 39 7 10m31-8 3-4" stroke={p.skin} strokeWidth="4"/>
  <path d={face} fill={p.coat}/>{eye(23,61)}{eye(46,61)}{cheeks(16,53,70)}
  <ellipse data-anatomy="snout" cx="34" cy="75" rx="13" ry="9" fill={p.skin} strokeWidth="1.7"/>
  <g stroke="none" fill="#b97d7c"><ellipse cx="29" cy="74" rx="1.8" ry="2.6"/><ellipse cx="39" cy="74" rx="1.8" ry="2.6"/></g>
  <path d="M30 81q4 2 8 0" fill="none" stroke="#b97d7c" strokeWidth="1.2"/>
 </>
 if(animal==='sheep')return <>
  <path d="M19 48Q3 38 3 48q2 10 17 9m28-9q16-9 17 1-5 10-17 8" fill={p.leg}/>
  <path d={face} fill={p.leg}/>
  <path d="M16 43q-4-8 5-10 3-8 11-4 8-6 13 0 11-1 12 8 5 7-4 10-7 2-11-3-6 7-12 1-8 5-14-2Z" fill={p.coat}/>
  {eye(23,61,2.7)}{eye(46,61,2.7)}{cheeks(17,52,71)}
  <path d="m31 73 7 0-3.5 4Z" fill="#c4a28a" stroke="none"/>{smile(34.5,78)}
 </>
 if(animal==='cat')return <>
  <path d="M12 51Q5 21 15 25l17 13 17-14q11-1 7 29" fill={p.coat}/>
  <path d="m13 43 1-11 11 10m17-1 8-10 1 13" fill={p.skin} stroke="none"/>
  <path d="M14 44q20-12 39 3 13 11 5 27-6 13-26 13Q10 87 6 72q-4-18 8-28Z" fill={p.coat}/>
  <g data-anatomy="calico-face" stroke="none"><path d="M12 46q6-8 16-7l-2 14-15 4Z" fill={p.shade}/><path d="M36 39q15-1 21 13l-9 6q-14-2-12-19Z" fill={p.hoof}/></g>
  {eye(22,64)}{eye(45,64)}{cheeks(15,52,73)}
  <path d="m30 72 7 0-3.5 4Z" fill="#bd8f7a" stroke="none"/>{smile(33.5,77)}
  <path data-anatomy="whiskers" d="m12 68-9-2m9 8-9 1m50-7 10-2m-10 9 10 1" fill="none" strokeWidth="1.6"/>
 </>
 if(animal==='rabbit')return <>
  <g data-anatomy="ears"><path d={a===0?'M20 45Q7 15 17 15q10 0 13 28m5-1q-1-28 9-29 11 3 1 32':'M20 45Q4 9 15 9q10 0 15 34m5-1Q33 8 44 7q12 2 1 38'} fill={p.coat}/><path d="m20 34-5-15m25 15 4-17" stroke={p.skin} strokeWidth="4"/></g>
  <path d={face} fill={p.coat}/>{eye(23,61)}{eye(46,61)}{cheeks(16,53,71)}
  <path d="m31 71 7 0-3.5 4Z" fill={p.skin} stroke="none"/>{smile(34.5,77)}
  <path data-anatomy="whiskers" d="m13 71-9-2m9 7-9 1m49-8 10-2m-10 9 9 1" fill="none" stroke={p.shade} strokeWidth="1.3"/>
 </>
 const chicken=animal==='chicken'
 return <>
  {chicken&&a>0&&<path data-anatomy="comb" d="M22 42q-7-6-3-12 5-4 8 1 2-10 8-7 5 2 4 9 8-4 10 2 2 6-7 10Z" fill="#de7c68"/>}
  <path d="M17 47q12-10 25-2 14 9 11 25-2 13-18 15Q17 85 12 73q-6-15 5-26Z" fill={p.coat}/>
  {eye(25,61,3)}
  <ellipse cx="22" cy="71" rx="4.3" ry="3.2" fill="#efb0a0" stroke="none"/>
  <path data-anatomy={chicken?'beak':'bill'} d={chicken?'M15 64q-15-3-13 5 3 5 14 1Z':'M15 63q-15-3-14 5 2 7 16 2Z'} fill="#efb15f" strokeWidth="1.8"/>
  {chicken&&a>0&&<path data-anatomy="wattle" d="M17 73q-3 8 3 9 6-3 2-8Z" fill="#de7c68" strokeWidth="1.3"/>}
  <path d="M32 46q4-2 8 1" fill="none" stroke={p.light} strokeWidth="3"/>
 </>
}
