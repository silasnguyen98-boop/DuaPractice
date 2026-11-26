export const gardenCareSeconds={water:15*60,fertilize:60*60}
export function advanceGardenPlant(plant,flower,now){
 if(!Number.isFinite(plant.plantedAt)){plant.plantedAt=now;plant.care=plant.growth}
 // Retain acceleration already earned under the former growth-point policy.
 if(!Number.isFinite(plant.careSeconds))plant.careSeconds=Math.min(flower.durationSeconds,Math.max(0,plant.care??0)/flower.growth*flower.durationSeconds)
 const elapsed=Math.max(0,now-plant.plantedAt)
 plant.readyAt=plant.plantedAt+Math.max(0,flower.durationSeconds-plant.careSeconds)*1000
 plant.growth=now>=plant.readyAt?flower.growth:Math.min(flower.growth-1,Math.floor((elapsed/1000+plant.careSeconds)/flower.durationSeconds*flower.growth))
}
