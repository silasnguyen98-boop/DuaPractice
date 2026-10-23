import './GardenFlower.css'
import GardenArt from './GardenArt'
import {cropArt} from './gardenIllustrations'
export default function GardenFruitCrop({crop,growth}:{crop:string;growth:number}){
 const ripe=growth>=1,sprout=growth>0&&growth<.35
 if(ripe){const frame=cropArt.frames[crop as keyof typeof cropArt.frames]??cropArt.frames.watermelon;return <svg className="garden-flower garden-flat-flower garden-illustrated-flower garden-fruit-crop" data-crop={crop} data-stage="ripe" viewBox="0 0 160 170" aria-hidden="true"><GardenArt atlas={cropArt} frame={frame} width={160} height={170}/></svg>}

 return <svg className="garden-flower garden-flat-flower garden-fruit-crop" data-crop={crop} data-stage={ripe?'ripe':sprout?'sprout':growth===0?'seed':'growing'} viewBox="0 0 160 170" aria-hidden="true" fill="none" stroke="#557444" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><ellipse cx="80" cy="151" rx="31" ry="5" fill="#43683d" stroke="none" opacity=".1"/>
 {growth===0?<><ellipse cx="80" cy="144" rx="9" ry="5" fill="#aa8256" stroke="none"/><path d="m75 143 9-2" stroke="#dfba83"/></>:sprout?<><path d="M80 147v-31" strokeWidth="4"/><path d="M80 135q-26 0-27-21 23 1 27 21m0-10q25-1 27-24-23 3-27 24" fill="#a4c67a"/></>:crop==='watermelon'?<>
 <path d="M28 143q39 4 63-17m-46 15q-21-25-8-32m7 28q-1-31 19-35m-30 42q-18 8-19-3 1-8 10-5" strokeWidth="3"/>
 <path d="M38 122q-23 3-22-15l8 2 5-8 6 9 10 1Z" fill="#93b96d"/><path d="M55 115q-12-20 1-28l5 8 9-3-2 10 6 7Z" fill="#a5c67b"/>
 <ellipse cx={ripe?96:91} cy={ripe?120:129} rx={ripe?34:23} ry={ripe?27:19} fill={ripe?'#75a957':'#a7c77d'}/>
 <path d={ripe?'M78 98q-15 24 0 44m17-49q-9 28 0 53m16-50q10 23 2 45':'M81 112q-9 17 0 32m14-34q-5 18 1 36m8-31q7 15 2 26'} stroke="#4b7f43" strokeWidth="4"/>
 <path d="M98 93q-3-11 6-13" strokeWidth="3"/>{!ripe&&<g transform="translate(24 123)" fill="#f5dc7b" stroke="#c3a44b" strokeWidth="1.5">{[0,72,144,216,288].map(a=><ellipse key={a} cy="-5" rx="4" ry="6" transform={`rotate(${a})`}/>)}<circle r="3" fill="#d8b34d"/></g>}
 </>:crop==='pineapple'?<>
 <path d="M80 148q-38-6-51-34 33 0 51 34m0-5q-23-27-20-46 24 17 20 46m0 5q38-6 51-34-33 0-51 34m0-5q23-27 20-46-24 17-20 46" fill="#8db56a"/>
 <path d="M65 77q-18-12-17-27 18 4 27 22-9-30 5-40 13 16 5 40 13-23 28-22-3 19-23 29" fill="#78a55b"/>
 <ellipse cx="80" cy="104" rx={ripe?26:19} ry={ripe?34:26} fill={ripe?'#f0cc66':'#bac67e'}/>
 <path d={ripe?'m58 88 42 36m-47-20 34 29m-20-57 39 33m-8-31-40 46m47-20-27 30m8-62-33 37':'m65 91 30 27m-34-13 25 21m-5-48-20 29m31-17-29 32'} stroke={ripe?'#c9a044':'#91a259'} strokeWidth="1.8"/>
 </>:<>
 <path d="M67 148q16-37 10-83l11-1q11 44-8 84Z" fill="#bf9d6b" stroke="#8d744d"/><path d="m78 85 9 1m-10 14 9 2m-14 13 11 3m-16 11 10 3" stroke="#987d52"/>
 <path d="M81 64Q44 30 19 63q32-10 62 1M81 64Q50 13 23 33q30 5 58 31M81 64Q68 13 92 17q-11 21-11 47M81 64q28-57 58-29-33 1-58 29m0 0q44-34 62 2-37-12-62-2m0 0q38 0 44 30-23-21-44-30M81 64q-34-1-41 28 21-18 41-28" fill="#81ae60"/>
 <path d="m30 55 41 7m-32-27 34 24m26-25L87 58m14 5 28-5m-29 17 12 9M58 72l-9 10" stroke="#5d8948" strokeWidth="1.5"/>
 {(ripe||growth>=.65)&&<g fill={ripe?'#b89462':'#a4bc73'} stroke={ripe?'#826747':'#718d51'}><ellipse cx="71" cy="76" rx="10" ry="12"/><ellipse cx="92" cy="77" rx="10" ry="12"/><ellipse cx="82" cy="87" rx="10" ry="12"/>{ripe&&<path d="m79 91 1 1m5-1 1 1" stroke="#745d40" strokeWidth="2.5"/>}</g>}
 </>}
 </svg>
}
