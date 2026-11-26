import {completeCafeDrinkOrder} from './cafe-drink-test-helper.mjs'
// Synthetic preview only. Five short-lived API visitors fill a table for visual QA.
import {chromium,request} from '@playwright/test'
import assert from 'node:assert/strict'
const origin=process.env.COMPANION_PREVIEW_ORIGIN||'http://localhost:4192'
const browser=await chromium.launch({headless:true}),page=await browser.newPage({viewport:{width:1440,height:1000},hasTouch:true,reducedMotion:'reduce'}),visitors=[],errors=[]
let keepalive
page.setDefaultTimeout(15000);page.on('pageerror',e=>errors.push(e.message))
async function scale(){const d=await page.evaluate(()=>{const size=s=>{const r=document.querySelector(s).getBoundingClientRect();return {width:r.width,height:r.height}};return {table:size('.cafe-table'),chair:size('.cafe-seat'),pet:size('.pet-room-player.is-you .pet-room-avatar')}});assert.ok(d.table.width/d.pet.width<=3.6,'table is proportionate to the pet');assert.ok(d.chair.width/d.pet.width<=1.05,'chair is no wider than a pet sprite');assert.ok(d.chair.width>=44,'chair remains easy to tap');const boxes=await page.evaluate(()=>['.cafe-chat-dock','.cafe-camera-tools','.pet-room-controls'].map(selector=>{const r=document.querySelector(selector).getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom}}));for(const panel of boxes.slice(1))assert.ok(boxes[0].right<=panel.left||boxes[0].left>=panel.right||boxes[0].bottom<=panel.top||boxes[0].top>=panel.bottom,'floating chat does not cover map or movement controls')}
try{
 await page.goto(origin+'/pet-room');await page.locator('.pet-room-connection.is-online').waitFor();await scale()
 assert.equal(await page.locator('.cafe-seat').count(),24)
 await page.getByRole('button',{name:'Xem bàn Tán Lá',exact:true}).click();await page.waitForTimeout(200)
 await page.screenshot({path:'/tmp/dua-cafe-furniture-desktop.png'})
 await page.getByRole('button',{name:'Ngồi ghế 1 · Bàn Tán Lá',exact:true}).click();await completeCafeDrinkOrder(page,'Tán Lá',1);await page.locator('.pet-room-player.is-you.is-seated').waitFor()
 for(let i=1;i<6;i++){
  const api=await request.newContext({baseURL:origin,extraHTTPHeaders:{origin}}),visitId=`cafe-furniture-visitor-000${i}`
  await api.get('/api/shop');assert.equal((await api.post('/api/pet-room/join',{data:{visitId}})).status(),200)
  assert.equal((await api.post('/api/pet-room/seat',{data:{tableId:'leaf',seat:i,drinkId:'water',requestId:crypto.randomUUID(),expectedPrice:100000}})).status(),200)
  visitors.push({api,visitId})
 }
 keepalive=setInterval(()=>{for(const {api,visitId} of visitors)void api.post('/api/pet-room/join',{data:{visitId}}).catch(()=>{})},5000)
 await page.waitForFunction(()=>document.querySelectorAll('.pet-room-player.is-seated').length===6)
 assert.equal(await page.locator('.cafe-table-group').first().locator('.cafe-seat.is-occupied').count(),6)
 assert.equal(await page.locator('.pet-room-player.is-seated .pet-art[data-view=back]').count(),3,'lower three seats face inward')
 assert.equal(await page.locator('.pet-room-player.is-seated .pet-art[data-view=front]').count(),3,'upper three seats face the viewer')
 assert.equal(await page.locator('.pet-room-player .pet-art[data-view=back] .pet-eyes').count(),0,'rear views hide the face')
 assert.equal(await page.locator('.pet-room-player .pet-art[data-view=back] .pet-back').count(),3,'rear silhouette is rendered')
 await scale();await page.getByRole('button',{name:'Xem bàn Tán Lá',exact:true}).click();await page.waitForTimeout(200);await page.screenshot({path:'/tmp/dua-cafe-furniture-six-guests.png'})
 await page.setViewportSize({width:390,height:844});await page.getByRole('button',{name:'Xem bàn Tán Lá',exact:true}).tap();await page.waitForTimeout(200);await scale()
 await page.screenshot({path:'/tmp/dua-cafe-furniture-mobile.png'})
 await page.getByRole('button',{name:'Đứng dậy',exact:true}).tap();await page.locator('.cafe-channel strong').filter({hasText:'Sảnh chung'}).waitFor()
 assert.equal(await page.locator('.pet-room-player.is-you .pet-art').getAttribute('data-view'),'front','standing restores the front view')
 const before=await page.locator('.pet-room-player.is-you').evaluate(e=>parseFloat(e.style.left))
 await page.getByRole('button',{name:'Đi phải',exact:true}).tap();await page.waitForFunction(x=>parseFloat(document.querySelector('.pet-room-player.is-you').style.left)>x+.3,before)
 await page.setViewportSize({width:320,height:680});await scale();assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'no page overflow on narrow phones')
 assert.deepEqual(errors,[])
 console.log('PASS: furniture-to-pet scale on desktop and mobile, 24 tappable chairs, six real guests share a table, standing / movement still work, 320px layout, no browser errors.')
}finally{
 clearInterval(keepalive)
 for(const {api,visitId} of visitors){await api.post('/api/pet-room/leave',{data:{visitId}}).catch(()=>{});await api.dispose()}
 await browser.close()
}
