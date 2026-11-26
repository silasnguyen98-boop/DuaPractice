export type GardenPet={id:string;species:string;bornAt:number;sellCoins?:number;basisPrice?:number}
export type GardenMission={id:string;name:string;value:number;goal:number;prize:string;period:string;done:boolean;coins?:number;unit?:string;href?:string}
export type GardenState={returnPolicyVersion?:number;economyVersion?:number;legacySeeds?:Record<string,number>;legacySeedCoins?:Record<string,number>;welcomeGift?:'pending'|'cow'|'snake';activeGarden?:string;gardenPlots?:Record<string,{plots:GardenState['plots'];pets:GardenPet[];animals:Record<string,number>;decorations:string[]}>;serverTime?:number;water:number;fertilizer:number;coins:number;seeds:Record<string,number>;plots:({flower:string;growth:number;harvestCoins?:number;plantedAt?:number;care?:number;careSeconds?:number;readyAt?:number}|null)[];animals?:Record<string,number>;pets?:GardenPet[];decorations:string[];unlocks:string[];harvested:number;history:{event:string;label:string;at:number}[];version:number;xp?:number;level?:number;missions?:GardenMission[];study?:{day:string;seconds:number;nextMinutes:number|null}}

// All seeds now use the current catalog payout, including existing inventory.
export function seedHarvestCoins(_garden:Pick<GardenState,'legacySeeds'|'legacySeedCoins'>,flower:{id:string;coins:number}){return flower.coins}

export function gardenSellPrice(basePrice:number,ageHours=0){
  const normalizedAge=Math.max(0,ageHours)
  return Number(BigInt(basePrice)*(129600n+BigInt(Math.round(normalizedAge*3600)))/72000n)
}

export function flowerHarvestPrice(flower:{price:number;durationSeconds:number},maturityAt:number,plantedAt:number){
  const ageHours=Math.max(0,(maturityAt-plantedAt)/3600000)
  return gardenSellPrice(flower.price,ageHours)
}

export function petSellPrice(basePrice:number,now:number,bornAt:number){
  const ageHours=Math.max(0,(now-bornAt)/3600000)
  return gardenSellPrice(basePrice,ageHours)
}

// Share the same inventory between the shop, capacity checks and the lawn.
export function gardenAnimalCounts(garden:Pick<GardenState,'pets'|'animals'>):Record<string,number>{
 if(!Array.isArray(garden.pets))return garden.animals??{}
 return garden.pets.reduce<Record<string,number>>((counts,pet)=>{counts[pet.species]=(counts[pet.species]??0)+1;return counts},{})
}

export function availableInGarden(item:{garden?:string;gardens?:string[]},garden:Pick<GardenState,'activeGarden'>){const active=garden.activeGarden??'meadow';return item.gardens?item.gardens.includes(active):(item.garden??'meadow')===active}
