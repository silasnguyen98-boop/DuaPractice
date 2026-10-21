import {useId} from 'react'
import catalog from './gardenCatalog.json'
import './GardenFlower.css'
const positions:Record<string,string>={daisy:'0% 0%',sunflower:'100% 0%',rose:'0% 100%',orchid:'100% 100%'}
export default function GardenFlower({flower='daisy',growth=0,max=4}:{flower?:string;growth?:number;max?:number}){
 const species=catalog.flowers.find(f=>f.id===flower)??catalog.flowers[0],ratio=growth/max
 const id=useId().replace(/[^a-zA-Z0-9_-]/g,'')
 if(ratio>=1)return <span className="garden-flower garden-bloom-sprite is-blooming" aria-hidden="true"><span style={{backgroundPosition:positions[species.id]}}/></span>
 return <svg className="garden-flower garden-growing-sprite" viewBox="0 0 160 170" aria-hidden="true"><defs><linearGradient id={`${id}-leaf`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#d7efa0"/><stop offset=".45" stopColor="#a6cd6d"/><stop offset="1" stopColor="#65994f"/></linearGradient><linearGradient id={`${id}-bud`} x1="0" x2="1"><stop stopColor={species.color}/><stop offset="1" stopColor={species.center}/></linearGradient></defs>
 <ellipse cx="80" cy="151" rx="32" ry="7" fill="#3f541f" opacity=".16"/>
 {growth===0?<><ellipse cx="80" cy="144" rx="10" ry="6" fill="#a87941"/><path d="M75 143l9-3" stroke="#eec788" strokeWidth="3" strokeLinecap="round"/></>:<>
 <path d={`M80 148Q87 118 80 ${ratio<.5?102:65}`} fill="none" stroke="#386a29" strokeWidth="7" strokeLinecap="round"/><path d="M80 140q3-18 2-27" stroke="#94bc57" strokeWidth="2" strokeLinecap="round"/>
 <path d="M81 130C49 134 40 110 44 104C68 103 79 118 81 130Z" fill={`url(#${id}-leaf)`} stroke="#4f7f29" strokeWidth="1"/><path d="M52 113q14 1 27 15" stroke="#badc6d" strokeWidth="1.7" strokeLinecap="round"/>
 {ratio>=.4&&<><path d="M82 111C108 116 122 94 116 87C92 88 85 101 82 111Z" fill={`url(#${id}-leaf)`} stroke="#4f7f29" strokeWidth="1"/><path d="M111 94q-14 4-26 16" stroke="#c3dc7b" strokeWidth="1.5"/></>}
 {ratio>=.5?<><path d="M80 77C53 59 66 39 80 36C100 47 104 65 80 77Z" fill={`url(#${id}-bud)`}/><path d="m66 64 14 17 16-17" fill="#699a35"/><circle cx="74" cy="57" r="2" fill="#674c42"/><circle cx="85" cy="57" r="2" fill="#674c42"/><path d="M76 64q4 4 8 0" fill="none" stroke="#674c42" strokeWidth="1.5" strokeLinecap="round"/><path d="M79 44q-10 9-6 18" stroke="#ffffff80" strokeWidth="3" strokeLinecap="round"/></>:<path d="M80 104C60 91 71 75 81 71C94 87 95 97 80 104Z" fill={`url(#${id}-leaf)`} stroke="#517e2e" strokeWidth="1"/>}
 </>}
 </svg>
}
