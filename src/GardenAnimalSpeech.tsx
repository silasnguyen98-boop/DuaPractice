import {animalOfficeLines} from './gardenAnimalDialogue'
import useGardenSpeechTurn from './useGardenSpeechTurn'
export default function GardenAnimalSpeech({animal,paused,offset=0,speaker}:{animal:string;paused:boolean;offset?:number;speaker?:string}){
 const lines=animalOfficeLines[animal]??[]
 const turn=useGardenSpeechTurn(paused||!lines.length)
 if(turn===null||!lines.length)return null
 const line=(offset+turn)%lines.length
 return <span className={`garden-animal-speech garden-${animal}-speech`} aria-hidden="true">{speaker&&<strong>{speaker}</strong>}<span key={line}>{lines[line]}</span></span>
}
