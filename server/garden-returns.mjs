export function gardenReturn(price,seconds){
 if(!Number.isSafeInteger(price)||price<0||!Number.isSafeInteger(seconds)||seconds<0)throw Error('Invalid garden return basis')
 const result=Number(BigInt(price)*(129600n+BigInt(seconds))/72000n)
 if(!Number.isSafeInteger(result))throw Error('Garden return exceeds safe amount')
 return result
}
export function upgradeGardenReturns(state,catalog){
 if(state.returnPolicyVersion===2)return
 for(const area of [state,...Object.values(state.gardenPlots??{})]){
  for(const plant of area.plots??[]){const item=catalog.flowers.find(f=>f.id===plant?.flower);if(item){plant.harvestCoins=item.coins;plant.basisPrice=item.price}}
  for(const pet of area.pets??[]){const item=catalog.animals.find(a=>a.id===pet.species);if(item){pet.sellCoins=item.sellCoins;pet.basisPrice=item.price}}
 }
 state.legacySeeds={};state.legacySeedCoins={};state.returnPolicyVersion=2
}
