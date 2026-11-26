import {test} from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {applyGardenPriceCorrection} from './garden-price-correction.mjs'
const catalog={flowers:[{id:'grape',coins:390000,price:150000}],animals:[{id:'cow',price:25000,sellCoins:47500}]}
function fixture(){const db=new DatabaseSync(':memory:');db.exec('CREATE TABLE gardens(user_id TEXT PRIMARY KEY,state TEXT);CREATE TABLE garden_coin_events(user_id TEXT,event TEXT,amount INTEGER,created_at INTEGER,PRIMARY KEY(user_id,event));');const state={coins:10000,version:7,returnPolicyVersion:1,plots:[{flower:'grape',harvestCoins:1040}],pets:[{species:'cow',sellCoins:342}],seeds:{grape:1},legacySeeds:{grape:1},history:[]};db.prepare('INSERT INTO gardens VALUES(?,?)').run('u',JSON.stringify(state));db.exec("INSERT INTO garden_coin_events VALUES('u','grape-sale',1040,100),('u','opening',8960,0)");const plan={id:'garden-current-price-20261107',cohortCheck:'exact',since:50,until:150,rows:[{user_id:'u',event:'grape-sale',amount:1040,created_at:100,assetPaid:1040,bonus:0,expected:390000,difference:388960,items:[['flowers','grape']],oldItems:[['flowers','grape']],source:'snapshot'}]};return {db,plan,state}}
test('correction credits the exact difference, reprices existing assets and cannot pay twice',()=>{
 const {db,plan,state}=fixture();try{const r=applyGardenPriceCorrection(db,catalog,plan,'hash',200),s=JSON.parse(db.prepare('SELECT state FROM gardens').get().state);assert.equal(r.amount,388960);assert.equal(s.coins,state.coins+388960);assert.equal(s.plots[0].harvestCoins,390000);assert.equal(s.pets[0].sellCoins,47500);assert.deepEqual(s.seeds,state.seeds);assert.equal(s.version,8);assert.equal(db.prepare('SELECT SUM(amount) n FROM garden_coin_events').get().n,s.coins);assert.equal(applyGardenPriceCorrection(db,catalog,plan,'hash',300).amount,0);assert.equal(JSON.parse(db.prepare('SELECT state FROM gardens').get().state).coins,s.coins);assert.throws(()=>applyGardenPriceCorrection(db,catalog,plan,'other',300),/changed/)}finally{db.close()}
})
test('one invalid source rolls back all credits and inventory repricing',()=>{
 const {db,plan,state}=fixture();try{plan.rows.push({...plan.rows[0],event:'not-a-sale'});assert.throws(()=>applyGardenPriceCorrection(db,catalog,plan,'hash'),/payment mismatch/);assert.deepEqual(JSON.parse(db.prepare('SELECT state FROM gardens').get().state),state);assert.equal(db.prepare('SELECT COUNT(*) n FROM garden_price_corrections').get().n,0);assert.equal(db.prepare('SELECT COUNT(*) n FROM garden_coin_events').get().n,2)}finally{db.close()}
})
test('catalog mismatch is rejected before any wallet changes',()=>{
 const {db,plan,state}=fixture();try{plan.rows[0].expected++;plan.rows[0].difference++;assert.throws(()=>applyGardenPriceCorrection(db,catalog,plan,'hash'),/Catalog/);assert.equal(JSON.parse(db.prepare('SELECT state FROM gardens').get().state).coins,state.coins)}finally{db.close()}
})
