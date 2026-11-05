import GardenPrestigePlant from './GardenPrestigePlant'
import GardenPremiumPlant from './GardenPremiumPlant'
import catalog from './gardenCatalog.json'
import GardenFruitCrop from './GardenFruitCrop'
import GardenArt from './GardenArt'
import {flowerArt} from './gardenIllustrations'
import './GardenFlower.css'
const longFlowers=new Set(['tulip','lavender','hydrangea','peony','lotus'])

export default function GardenFlower({flower='daisy',growth=0,max=4}:{flower?:string;growth?:number;max?:number}){
 const species=catalog.flowers.find(f=>f.id===flower)??catalog.flowers[0],ratio=growth/max,bloom=ratio>=1
 if(species.garden==='executive'||species.garden==='heaven')return <GardenPrestigePlant plant={species.id} ratio={ratio}/>
 if(species.garden==='valley')return <GardenPremiumPlant plant={species.id} ratio={ratio}/>
 if(species.kind==='crop')return <GardenFruitCrop crop={species.id} growth={ratio}/>
 if(bloom){const frame=flowerArt.frames[species.id as keyof typeof flowerArt.frames]??flowerArt.frames.daisy;return <svg className={`garden-flower garden-illustrated-flower garden-flat-flower is-blooming${longFlowers.has(species.id)?' garden-long-bloom':''}`} viewBox="0 0 160 170" aria-hidden="true" data-flower={species.id}><GardenArt atlas={flowerArt} frame={frame} width={160} height={170}/></svg>}

 return <svg className={`garden-flower garden-flat-flower ${bloom?'is-blooming':'is-growing'}${bloom&&longFlowers.has(species.id)?' garden-long-bloom':''}`} viewBox="0 0 160 170" aria-hidden="true" data-flower={species.id}>
 <ellipse cx="80" cy="151" rx="26" ry="5" fill="#43683d" opacity=".1"/>
 {growth===0?<><ellipse cx="80" cy="144" rx="9" ry="5" fill="#aa8256"/><path d="m75 143 9-2" stroke="#dfba83" strokeWidth="2" strokeLinecap="round"/></>:<>
 <path d={`M80 148Q86 118 80 ${bloom?68:ratio<.5?103:70}`} fill="none" stroke="#4a7541" strokeWidth="5" strokeLinecap="round"/>
 <path d="M81 135q-31 2-38-27 27-1 38 27Z" fill="#8db765" stroke="#527c44" strokeWidth="2"/><path d="m52 117 25 15" stroke="#608e4d" strokeWidth="1.5" strokeLinecap="round"/>
 {(bloom||ratio>=.4)&&<><path d="M82 120q29 0 35-27-25 1-35 27Z" fill="#a4c67a" stroke="#527c44" strokeWidth="2"/><path d="m87 116 21-16" stroke="#6e9854" strokeWidth="1.5" strokeLinecap="round"/></>}
 {ratio>=.5?<><path d="M80 80Q57 60 80 37q24 24 0 43Z" fill={species.color} stroke="#9c8261" strokeWidth="2"/><path d="m67 69 13 13 13-13" fill="#8fb269" stroke="#527c44" strokeWidth="2" strokeLinejoin="round"/></>:<path d="M80 105Q62 88 81 72q19 20-1 33Z" fill="#a4c67a" stroke="#527c44" strokeWidth="2"/>}
 </>}
 </svg>
}
