import GardenArt from './GardenArt'
import frames from './gardenMatchingFrames.json'
const atlas={src:'/images/garden/animals-matching-v5-packed.png',width:frames.width,height:frames.height}
export default function GardenPaintedAnimal({animal,className='',growth=1}:{animal:string;className?:string;growth?:number}){
 const stage=growth>=1?'adult':growth>=.5?'growing':'baby',column=stage==='adult'?2:stage==='growing'?1:0
 const frame=frames.frames[animal as keyof typeof frames.frames][column] as [number,number,number,number]
 return <svg className={`garden-animal garden-animal-illustrated ${className}`} data-species={animal} data-stage={stage} viewBox="0 0 120 110" aria-hidden="true"><GardenArt atlas={atlas} frame={frame} width={120} height={110}/></svg>
}
