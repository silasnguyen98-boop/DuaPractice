// Synthetic preview only. Purchases use fake DUA; no production writes.
import {chromium,request} from '@playwright/test'
import assert from 'node:assert/strict'
import {CAFE_DRINKS} from '../shared/pet-cafe.mjs'
import {formatDua} from '../src/duaCurrency.mjs'
const origin=process.env.COMPANION_PREVIEW_ORIGIN||'http://localhost:4192'
const browser=await chromium.launch({headless:true}),contexts=await Promise.all([0,1].map(()=>browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce'}))),[a,b]=await Promise.all(contexts.map(c=>c.newPage())),visitors=[],errors=[]
for(const p of [a,b]){p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.message))}
const menu=p=>p.getByRole('dialog',{name:'Ghé quầy Dứa nhé',exact:true})
const state=p=>p.evaluate(()=>fetch('/api/pet-room',{cache:'no-store'}).then(r=>r.json()))
async function open(p){await p.getByRole('button',{name:'Quầy đồ uống và ăn vặt',exact:true}).click();await menu(p).waitFor()}
async function choose(p,name,seat,price,table='Tán Lá'){await menu(p).getByRole('button',{name:new RegExp(`^${name}`)}).click();await menu(p).getByRole('button',{name:`Chọn ghế ${seat} · Bàn ${table}`,exact:true}).click();await menu(p).getByRole('button',{name:`Đặt món và ngồi · ${price} DUA`,exact:true}).waitFor()}
async function confirm(p,price){await menu(p).getByRole('button',{name:`Đặt món và ngồi · ${price} DUA`,exact:true}).click();await menu(p).waitFor({state:'hidden'});await p.locator('.pet-room-player.is-you.is-seated').waitFor()}
let keepalive
try{
 await Promise.all([a,b].map(p=>p.goto(origin+'/pet-room')));await Promise.all([a,b].map(p=>p.locator('.pet-room-connection.is-online').waitFor()))
 assert.equal(await a.locator('.cafe-table-drink').count(),0)
 const before=await state(a),beforeB=await state(b)
 const bypass=await a.request.post(origin+'/api/pet-room/seat',{headers:{origin},data:{tableId:'leaf',seat:3}});assert.equal(bypass.status(),409);assert.equal((await state(a)).coins,before.coins)
 await open(a);assert.equal(await menu(a).locator('.cafe-menu-drinks>button').count(),12)
 for(const [category,count] of [['Cà phê',4],['Trà sữa',3],['Ăn vặt',2]]){await menu(a).getByRole('navigation',{name:'Nhóm món'}).getByRole('button',{name:category,exact:true}).click();assert.equal(await menu(a).locator('.cafe-menu-drinks>button').count(),count)}
 await menu(a).getByRole('button',{name:'Tất cả',exact:true}).click();await choose(a,'Nước lọc',4,'10.000');assert.equal((await state(a)).coins,before.coins,'selection alone never debits');await menu(a).screenshot({path:'/tmp/dua-cafe-paid-menu-desktop.png'});await confirm(a,'10.000')
 let after=await state(a);assert.equal(after.coins,before.coins-100000);const firstExpiry=after.players.find(p=>p.id===after.selfId).drinkExpiresAt
 await a.getByRole('link',{name:`${formatDua(after.coins)} DUA Coins. Mở cửa hàng`,exact:true}).waitFor()
 await b.getByRole('button',{name:'Xem bàn Tán Lá',exact:true}).click();await b.getByRole('button',{name:'Ngồi ghế 1 · Bàn Tán Lá',exact:true}).click();await menu(b).waitFor();await menu(b).getByRole('button',{name:'Ăn vặt',exact:true}).click();await choose(b,'Mì cay',1,'50.000');await confirm(b,'50.000')
 assert.equal((await state(b)).coins,beforeB.coins-500000);await a.waitForFunction(()=>document.querySelector('.cafe-table-drink[data-seat="0"][data-drink-id="spicy-noodles"]'))
 await a.getByRole('button',{name:'Xem bàn Tán Lá',exact:true}).click();await a.getByRole('button',{name:'Ngồi ghế 6 · Bàn Tán Lá',exact:true}).click();await a.waitForFunction(()=>document.querySelector('.cafe-table-drink[data-seat="5"][data-drink-id="water"]'));after=await state(a);assert.equal(after.coins,before.coins-100000);assert.equal(after.players.find(p=>p.id===after.selfId).drinkExpiresAt,firstExpiry)
 await open(a);await menu(a).getByRole('button',{name:'Trà sữa',exact:true}).click();await choose(a,'Trà sữa trứng cháy',6,'45.000');await confirm(a,'45.000');assert.equal((await state(a)).coins,before.coins-550000)
 // Lose the response after the payment committed, then retry the exact stored request.
 await open(a);await menu(a).getByRole('button',{name:'Trà sữa',exact:true}).click();await choose(a,'Trà sữa truyền thống',6,'45.000')
 let lost
 await a.route('**/api/pet-room/seat',async route=>{if(!route.request().postDataJSON()?.drinkId)return route.continue();const response=await route.fetch();lost=await response.json();await route.abort('failed')})
 await menu(a).getByRole('button',{name:'Đặt món và ngồi · 45.000 DUA',exact:true}).click();await menu(a).getByRole('button',{name:'Thử lại đơn đặt món',exact:true}).waitFor();assert.ok(lost?.order?.id);const committed=await state(a);assert.equal(committed.coins,before.coins-1000000)
 await a.unroute('**/api/pet-room/seat');await menu(a).getByRole('button',{name:'Thử lại đơn đặt món',exact:true}).click();await menu(a).waitFor({state:'hidden'});assert.equal((await state(a)).coins,committed.coins,'retry never charges twice')
 // The pending receipt survives reload. Leaving/reloading never resurrects a cleared order.
 await open(a);await menu(a).getByRole('button',{name:'Tất cả',exact:true}).click();await choose(a,'Nước lọc',6,'10.000')
 await a.route('**/api/pet-room/seat',async route=>{const response=await route.fetch();lost=await response.json();await route.abort('failed')});await menu(a).getByRole('button',{name:'Đặt món và ngồi · 10.000 DUA',exact:true}).click();await menu(a).getByRole('button',{name:'Thử lại đơn đặt món',exact:true}).waitFor();const paid=await state(a);await a.unroute('**/api/pet-room/seat');await a.reload();await menu(a).getByRole('button',{name:'Thử lại đơn đặt món',exact:true}).waitFor();await menu(a).getByRole('button',{name:'Thử lại đơn đặt món',exact:true}).click();await a.waitForFunction(()=>!document.querySelector('.cafe-drink-menu[open]')||document.querySelector('.cafe-menu-error')?.textContent?.includes('đã thanh toán'));assert.equal((await state(a)).coins,paid.coins)
 if(await menu(a).isVisible())await a.getByRole('button',{name:'Đóng quầy đồ uống',exact:true}).click()
 await a.goto(origin+'/shop');await b.waitForFunction(()=>document.querySelectorAll('.cafe-table-drink').length===1)
 // Fill the remaining seats with genuine paid fixture orders.
 for(let seat=1;seat<6;seat++){const api=await request.newContext({baseURL:origin,extraHTTPHeaders:{origin}}),visitId=`cafe-paid-visitor-000${seat}`,item=CAFE_DRINKS[[0,2,5,7,10][seat-1]];visitors.push({api,visitId});await api.get('/api/shop');assert.equal((await api.post('/api/pet-room/join',{data:{visitId}})).status(),200);const response=await api.post('/api/pet-room/seat',{data:{tableId:'leaf',seat,drinkId:item.id,expectedPrice:item.price,requestId:crypto.randomUUID()}});assert.equal(response.status(),200,await response.text())}
 keepalive=setInterval(()=>{for(const v of visitors)void v.api.post('/api/pet-room/join',{data:{visitId:v.visitId}}).catch(()=>{})},5000)
 await b.waitForFunction(()=>document.querySelectorAll('.cafe-table-drink').length===6);await b.getByRole('button',{name:'Xem bàn Tán Lá',exact:true}).click();await b.waitForTimeout(200);await b.screenshot({path:'/tmp/dua-cafe-paid-six-guests.png'})
 await b.setViewportSize({width:390,height:844});await open(b);await menu(b).getByRole('button',{name:'Ăn vặt',exact:true}).click();await choose(b,'Khoai tây chiên',6,'30.000','Hoa Nhỏ');await menu(b).screenshot({path:'/tmp/dua-cafe-paid-menu-mobile.png'});assert.ok(await b.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await confirm(b,'30.000')
 await b.setViewportSize({width:320,height:680});await open(b);assert.ok(await b.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await b.getByRole('button',{name:'Đóng quầy đồ uống',exact:true}).click()
 assert.deepEqual(errors,[]);console.log('PASS: 12 priced items/categories, mandatory purchase, food-only seating, exact wallet debit/navbar, confirmation before pay, free seat moves with original expiry, lost response + reload replay, six paid dishes, 390/320px menu.')
}finally{clearInterval(keepalive);for(const v of visitors){await v.api.post('/api/pet-room/leave',{data:{visitId:v.visitId}}).catch(()=>{});await v.api.dispose()}await browser.close()}
