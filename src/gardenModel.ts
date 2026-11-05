export type GardenPet={id:string;species:string;bornAt:number}
export type GardenMission={id:string;name:string;value:number;goal:number;prize:string;period:string;done:boolean}
export type GardenState={welcomeGift?:'pending'|'cow'|'snake';activeGarden?:string;gardenPlots?:Record<string,{plots:GardenState['plots'];pets:GardenPet[];animals:Record<string,number>;decorations:string[]}>;serverTime?:number;water:number;fertilizer:number;coins:number;seeds:Record<string,number>;plots:({flower:string;growth:number;plantedAt?:number;care?:number;readyAt?:number}|null)[];animals?:Record<string,number>;pets?:GardenPet[];decorations:string[];unlocks:string[];harvested:number;history:{event:string;label:string;at:number}[];version:number;xp?:number;level?:number;missions?:GardenMission[];study?:{day:string;seconds:number;nextMinutes:number|null}}

// Share the same inventory between the shop, capacity checks and the lawn.
export function gardenAnimalCounts(garden:Pick<GardenState,'pets'|'animals'>):Record<string,number>{
 if(!Array.isArray(garden.pets))return garden.animals??{}
 return garden.pets.reduce<Record<string,number>>((counts,pet)=>{counts[pet.species]=(counts[pet.species]??0)+1;return counts},{})
}

export function availableInGarden(item:{garden?:string;gardens?:string[]},garden:Pick<GardenState,'activeGarden'>){const active=garden.activeGarden??'meadow';return item.gardens?item.gardens.includes(active):(item.garden??'meadow')===active}
