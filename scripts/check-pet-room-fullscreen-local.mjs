import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
const origin=process.env.COMPANION_PREVIEW_ORIGIN||'http://localhost:4191'
const browser=await chromium.launch({headless:true}),a=await browser.newContext({viewport:{width:1440,height:1000},hasTouch:true}),b=await browser.newContext(),page=await a.newPage(),peer=await b.newPage(),errors=[]
for(const p of[page,peer])p.on('pageerror',e=>errors.push(e.message))
async function checkLayout(){
 const dims=await page.evaluate(()=>{const rect=s=>{const r=document.querySelector(s).getBoundingClientRect();return {top:r.top,bottom:r.bottom,left:r.left,right:r.right,width:r.width,height:r.height}};return {board:rect('.pet-room-board'),composer:rect('.pet-room-composer'),controls:rect('.pet-room-dpad'),height:innerHeight,width:innerWidth,scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight}})
 assert.ok(dims.board.width>=dims.width-20,'field spans viewport width')
 assert.ok(dims.composer.bottom<=dims.height+1&&dims.composer.bottom>dims.height-35,'composer anchored to viewport bottom')
 assert.ok(dims.controls.right>dims.width-50&&dims.controls.bottom<=dims.composer.top,'direction pad sits above composer at right')
 assert.ok(dims.scrollWidth<=dims.width,'no horizontal overflow')
 assert.ok(dims.scrollHeight<=dims.height+2,'no full-page scroll')
}
try{
 await page.goto(origin+'/pet-room');await page.locator('.pet-room-connection.is-online').waitFor()
 await peer.goto(origin+'/pet-room');await peer.locator('.pet-room-connection.is-online').waitFor()
 assert.equal(await page.locator('.pet-room-social').count(),0)
 await checkLayout();await page.screenshot({path:'/tmp/pet-room-fullscreen-desktop.png'})
 await page.getByRole('button',{name:'Lịch sử trò chuyện',exact:true}).click();await page.locator('.pet-room-messages').waitFor()
 await page.getByRole('button',{name:'Lịch sử trò chuyện',exact:true}).click();assert.equal(await page.locator('.pet-room-social').count(),0)
 await page.setViewportSize({width:390,height:844});await checkLayout()
 const me=page.locator('.pet-room-player.is-you'),before=await me.evaluate(e=>parseFloat(e.style.left))
 await page.getByRole('button',{name:'Đi phải',exact:true}).tap()
 await page.waitForFunction(before=>parseFloat(document.querySelector('.pet-room-player.is-you').style.left)>before+.2,before)
 const text=`Chat ở đáy sân ${Date.now()}`
 await page.locator('#pet-room-chat-input').fill(text);await page.keyboard.press('Enter')
 await peer.locator('.pet-room-speech').filter({hasText:text}).waitFor()
 assert.equal(await page.locator('#pet-room-chat-input').evaluate(e=>e===document.activeElement),true)
 await page.screenshot({path:'/tmp/pet-room-fullscreen-mobile.png'})
 await page.getByRole('button',{name:'Lịch sử trò chuyện',exact:true}).click();await page.locator('.pet-room-messages').getByText(text,{exact:true}).waitFor()
 await checkLayout();assert.deepEqual(errors,[])
 console.log('PASS: full-width field, fixed bottom composer, history hidden until toggled, compact lower-right pad, mobile tap and chat, no page overflow.')
}finally{await browser.close()}
