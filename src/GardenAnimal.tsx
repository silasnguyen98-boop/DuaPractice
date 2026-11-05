import GardenChibiPrototype from './GardenChibiPrototype'
import GardenPrestigeAnimal from './GardenPrestigeAnimal'
import {prestigeSpecies} from './gardenPrestigeSpecies'
import GardenValleyLead from './GardenValleyLead'
import GardenPremiumAnimal from './GardenPremiumAnimal'
import GardenJointAnimal,{GardenJointFish} from './GardenJointAnimal'
import './GardenAnimal.css'
import GardenSnake from './GardenSnake'
export default function GardenAnimal({animal,className='',growth=1,articulated:_articulated=false}:{animal:string;className?:string;growth?:number;articulated?:boolean}){
 if(animal==='elephant'||animal==='lionCEO')return <GardenChibiPrototype animal={animal} growth={growth} className={className}/>
 if(prestigeSpecies[animal])return <GardenPrestigeAnimal animal={animal} growth={growth} className={className}/>
 if(['fox','owl','bear','elephant','swan'].includes(animal))return <GardenValleyLead animal={animal} className={className} growth={growth}/>
 return animal==='peacock'||animal==='deer'?<GardenPremiumAnimal animal={animal} className={className} growth={growth}/>:animal==='snake'?<GardenSnake className={className} growth={growth}/>:animal==='goldfish'||animal==='koi'?<GardenJointFish animal={animal} className={className} growth={growth}/>:<GardenJointAnimal animal={animal} className={className} growth={growth}/>
}
