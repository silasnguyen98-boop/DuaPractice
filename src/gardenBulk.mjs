// Wallet amounts use tenths of a DUA. Round the 5% service fee up to whole DUA.
export function gardenBulkFee(value){return Math.ceil(value/200)*10}
export function gardenBulkQuote(state,catalog,type,flowerId,now=Date.now()){
 if(type==='plant-all'){
  const flower=catalog.flowers.find(f=>f.id===flowerId)
  const active=state.activeGarden??'meadow'
  if(!flower||!(flower.gardens?flower.gardens.includes(active):(flower.garden??'meadow')===active)||(flower.rare&&!state.unlocks.includes(flower.id)))return {count:0,value:0,fee:0,plots:[]}
  const plots=state.plots.flatMap((plant,i)=>plant?[]:[i]).slice(0,state.seeds[flower.id]??0)
  const value=plots.length*flower.price
  return {count:plots.length,value,fee:gardenBulkFee(value),plots}
 }
 const plots=state.plots.flatMap((plant,i)=>{
  const flower=catalog.flowers.find(f=>f.id===plant?.flower)
  return plant&&flower&&(plant.growth>=flower.growth||(plant.readyAt!==undefined&&plant.readyAt<=now))?[i]:[]
 })
 const value=plots.reduce((sum,i)=>{const plant=state.plots[i];return sum+(plant.harvestCoins??catalog.flowers.find(f=>f.id===plant.flower).coins)},0)
 return {count:plots.length,value,fee:gardenBulkFee(value),plots}
}
