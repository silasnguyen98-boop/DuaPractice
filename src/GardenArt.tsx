import {useId} from 'react'
import type {GardenArtFrame} from './gardenIllustrations'
export default function GardenArt({atlas,frame,width,height}:{atlas:{src:string;width:number;height:number};frame:GardenArtFrame;width:number;height:number}){
 const id=useId().replace(/[^a-zA-Z0-9_-]/g,''),[x,y,w,h]=frame,pad=6
 return <svg width={width} height={height} viewBox={`${x-pad} ${y-pad} ${w+pad*2} ${h+pad*2}`} preserveAspectRatio="xMidYMax meet" overflow="hidden"><defs><clipPath id={`garden-art-${id}`}><rect x={x-1} y={y-1} width={w+2} height={h+2}/></clipPath></defs><image href={atlas.src} width={atlas.width} height={atlas.height} clipPath={`url(#garden-art-${id})`}/></svg>
}
