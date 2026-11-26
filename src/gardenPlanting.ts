import catalog from './gardenCatalog.json'
import {availableInGarden,seedHarvestCoins,type GardenState} from './gardenModel'
export type GardenPlantAction={type:'plant'|'buy-and-plant';plot:number;flower:string}
export function previewGardenPlant(garden:GardenState,action:GardenPlantAction,now:number):GardenState{
 const flower=catalog.flowers.find(item=>item.id===action.flower)
 if(!Number.isInteger(action.plot)||action.plot<0||action.plot>=garden.plots.length)throw Error('Ô đất không hợp lệ.')
 if(garden.plots[action.plot])throw Error('Ô đất đã có cây.')
 if(!flower||!availableInGarden(flower,garden)||(flower.rare&&!garden.unlocks.includes(flower.id)))throw Error('Loài hoa chưa được mở khóa.')
 const next=structuredClone(garden)
 if(action.type==='buy-and-plant'&&!(next.seeds[flower.id]>0)){
  if(next.coins<flower.price)throw Error('Chưa đủ DUA Coins.')
  next.coins-=flower.price;next.seeds[flower.id]=1
 }
 if(!(next.seeds[flower.id]>0))throw Error('Bạn đã hết hạt giống này.')
 const legacy=(next.legacySeeds?.[flower.id]??0)>0
 const harvestCoins=seedHarvestCoins(next,flower)
 if(legacy)next.legacySeeds![flower.id]--
 next.seeds[flower.id]--;next.plots[action.plot]={harvestCoins,flower:flower.id,growth:0,care:0,careSeconds:0,plantedAt:now,readyAt:now+flower.durationSeconds*1000}
 return next
}
