import {useEffect,useState} from 'react'
import {animalOfficeLines} from './gardenAnimalDialogue'
export default function GardenAnimalSpeech({animal,paused,offset=0,speaker}:{animal:string;paused:boolean;offset?:number;speaker?:string}){
 const lines=animalOfficeLines[animal]??[]
 const [line,setLine]=useState(offset)
 useEffect(()=>{if(paused||!lines.length)return;const timer=window.setInterval(()=>{if(!document.hidden)setLine(value=>value+1)},8000);return()=>window.clearInterval(timer)},[paused,lines.length])
 if(!lines.length)return null
 return <span className={`garden-animal-speech garden-${animal}-speech`} aria-hidden="true">{speaker&&<strong>{speaker}</strong>}<span key={line}>{lines[line%lines.length]}</span></span>
}
