import GardenArt from './GardenArt'
import cow from './gardenCowWalkFrames.json'
import pig from './gardenPigWalkFrames.json'
import sheep from './gardenSheepWalkFrames.json'
import cat from './gardenCatWalkFrames.json'
import duck from './gardenDuckWalkFrames.json'
import rabbit from './gardenRabbitWalkFrames.json'
const packs={cow,pig,sheep,cat,duck,rabbit}
export default function GardenWalkingAnimal({animal,className='',growth=1}:{animal:keyof typeof packs;className?:string;growth?:number}){
 const stage=growth>=1?'adult':growth>=.5?'growing':'baby',pack=packs[animal],poses=pack.frames[stage]
 const frame=poses[0],groundOffset=26*Math.min(120/(frame[2]+12),110/(frame[3]+12)),idle=animal==='rabbit'?3:1
 const atlas={src:`/images/garden/${animal}-walk-v6-packed.png`,width:pack.width,height:pack.height}
 return <svg className={`garden-animal garden-animal-illustrated ${className}`} data-stage={stage} data-species={animal} viewBox="0 0 120 110" aria-hidden="true"><g transform={`translate(0 ${groundOffset})`}>{poses.map((frame,index)=><g key={index} className={`garden-walk-frame${animal==='cow'?' garden-cow-frame':''}`} data-walk-frame={index} opacity={index===idle?1:0}><GardenArt atlas={atlas} frame={frame as [number,number,number,number]} width={120} height={110}/></g>)}</g></svg>
}
