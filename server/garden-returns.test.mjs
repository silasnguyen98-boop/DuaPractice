import {test} from 'node:test'
import assert from 'node:assert/strict'
import {gardenReturn,upgradeGardenReturns} from './garden-returns.mjs'
import {gardenCatalog} from './garden.mjs'
test('sales return purchase plus 80% and additive 5% per growth hour',()=>{
 assert.equal(gardenReturn(10000,0),18000)
 assert.equal(gardenReturn(10000,3600),18500)
 assert.equal(gardenReturn(10000,86400),30000)
 for(const f of gardenCatalog.flowers)assert.equal(f.coins,gardenReturn(f.price,f.durationSeconds))
 for(const a of gardenCatalog.animals)assert.equal(a.sellCoins,gardenReturn(a.price,a.durationSeconds))
})
test('all existing plants, pets and seeds use current catalog prices without changing wallet or quantities',()=>{
 const state={coins:10000,returnPolicyVersion:1,legacySeeds:{daisy:5},legacySeedCoins:{daisy:18},seeds:{daisy:7},plots:[{flower:'daisy',harvestCoins:505,growth:1,plantedAt:1000}],pets:[{species:'cow',sellCoins:26000,bornAt:1000}],gardenPlots:{valley:{plots:[{flower:'royalGrape',harvestCoins:1040}],pets:[{species:'deer',sellCoins:1900}]}}}
 upgradeGardenReturns(state,gardenCatalog)
 assert.equal(state.coins,10000);assert.equal(state.plots[0].harvestCoins,gardenCatalog.flowers.find(f=>f.id==='daisy').coins);assert.equal(state.pets[0].sellCoins,gardenCatalog.animals.find(a=>a.id==='cow').sellCoins)
 assert.equal(state.gardenPlots.valley.plots[0].harvestCoins,gardenCatalog.flowers.find(f=>f.id==='royalGrape').coins);assert.equal(state.gardenPlots.valley.pets[0].sellCoins,gardenCatalog.animals.find(a=>a.id==='deer').sellCoins)
 assert.deepEqual(state.legacySeeds,{});assert.deepEqual(state.seeds,{daisy:7});assert.equal(state.plots[0].plantedAt,1000);assert.equal(state.pets[0].bornAt,1000);assert.equal(state.returnPolicyVersion,2)
 const saved=JSON.stringify(state);upgradeGardenReturns(state,gardenCatalog);assert.equal(JSON.stringify(state),saved)
})
