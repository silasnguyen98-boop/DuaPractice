// Synthetic preview only; the host is local scenery and sends no player chat.
import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
const origin=process.env.COMPANION_PREVIEW_ORIGIN||'http://localhost:4191'
const browser=await chromium.launch({headless:true}),page=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'}),errors=[],chatRequests=[]
page.setDefaultTimeout(15000);page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(r.url().endsWith('/api/pet-room/chat'))chatRequests.push(r.url())})
try{
 await page.goto(origin+'/pet-room');await page.locator('.pet-room-connection.is-online').waitFor()
 assert.equal(await page.locator('.cafe-host').count(),1);assert.equal(await page.locator('.cafe-seat').count(),24)
 const snapshot=await page.evaluate(()=>fetch('/api/pet-room').then(r=>r.json()));assert.ok(!snapshot.players.some(p=>p.name==='Chủ quán Dứa'),'host consumes no capacity')
 await page.getByRole('button',{name:'Gặp chủ quán Dứa',exact:true}).click();await page.waitForTimeout(300)
 const host=page.getByRole('button',{name:'Trò chuyện với chủ quán Dứa',exact:true});await host.waitFor({state:'visible'})
 const welcome=page.locator('.cafe-host-greeting');assert.match(await welcome.innerText(),/sắp khai trương/);assert.match(await welcome.innerText(),/nhâm nhi ly nước/)
 await page.screenshot({path:'/tmp/dua-cafe-host-desktop.png'})
 const before=await page.locator('.pet-room-player.is-you').getAttribute('style');await host.click();assert.equal(await welcome.count(),0);await host.click();await welcome.waitFor();assert.equal(await page.locator('.pet-room-player.is-you').getAttribute('style'),before,'talking to host does not move the player')
 await page.setViewportSize({width:390,height:844});await page.getByRole('button',{name:'Gặp chủ quán Dứa',exact:true}).click();await page.waitForTimeout(300)
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await page.screenshot({path:'/tmp/dua-cafe-host-mobile.png'})
 assert.equal(await page.locator('.cafe-host-eyes').evaluate(n=>getComputedStyle(n).animationName),'none')
 assert.deepEqual(chatRequests,[]);assert.deepEqual(errors,[])
 console.log('PASS: one permanent pineapple host, opening greeting, minimap shortcut, toggle interaction, no player movement/chat/capacity use, desktop/mobile, reduced motion.')
}finally{await browser.close()}
