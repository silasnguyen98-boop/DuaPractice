import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
const origin=process.env.COMPANION_PREVIEW_ORIGIN||'http://localhost:4191'
const browser=await chromium.launch({headless:true}),a=await browser.newContext(),b=await browser.newContext(),page=await a.newPage(),peer=await b.newPage(),errors=[]
for(const p of[page,peer])p.on('pageerror',e=>errors.push(e.message))
let joins=0
page.on('request',r=>{if(r.url().endsWith('/api/pet-room/join'))joins++})
try{
 // Stall the stream completely: the watchdog must switch to finite HTTP requests.
 await page.route('**/api/pet-room/stream*',()=>{})
 await page.goto(origin+'/__preview/pet-room?as=dua')
 await page.locator('.pet-room-connection.is-online').waitFor({timeout:15000})
 assert.ok(joins>=1,'fallback must join without a stream snapshot')
 assert.equal(await page.locator('.world-chat').count(),0,'no unused world-chat stream in the room')
 await peer.goto(origin+'/__preview/pet-room?as=may');await peer.locator('.pet-room-connection.is-online').waitFor()
 await page.getByText('Mây Nhỏ',{exact:true}).first().waitFor()
 const me=page.locator('.pet-room-player.is-you'),id=await me.getAttribute('data-player-id'),before=await me.evaluate(e=>parseFloat(e.style.left))
 await page.locator('.pet-room-board').focus();await page.keyboard.down('ArrowRight');await page.waitForTimeout(500);await page.keyboard.up('ArrowRight')
 await peer.waitForFunction(({id,before})=>parseFloat(document.querySelector(`[data-player-id="${id}"]`).style.left)>before,{id,before})
 const greeting=`Kết nối dự phòng vẫn chơi được ${Date.now()}`
 await page.locator('#pet-room-chat-input').fill(greeting);await page.getByRole('button',{name:'Gửi tin nhắn',exact:true}).click()
 if(!await peer.locator('.pet-room-social').count())await peer.getByRole('button',{name:'Lịch sử trò chuyện',exact:true}).click();
 await peer.locator('.pet-room-messages').getByText(greeting,{exact:true}).waitFor()
 const reply=`Chào bạn từ sân Dứa ${Date.now()}`
 await peer.locator('#pet-room-chat-input').fill(reply);await peer.getByRole('button',{name:'Gửi tin nhắn',exact:true}).click()
 if(!await page.locator('.pet-room-social').count())await page.getByRole('button',{name:'Lịch sử trò chuyện',exact:true}).click();
 await page.locator('.pet-room-messages').getByText(reply,{exact:true}).waitFor()
 // A stalled initial request must show a retry, never an endless gate spinner.
 const stalled=await a.newPage();stalled.on('pageerror',e=>errors.push(e.message))
 await stalled.route('**/api/pet-room',()=>{})
 await stalled.goto(origin+'/pet-room')
 await stalled.getByRole('button',{name:'Thử lại',exact:true}).waitFor({timeout:12000})
 await stalled.unroute('**/api/pet-room')
 await stalled.getByRole('button',{name:'Thử lại',exact:true}).click()
 await stalled.locator('.pet-room-connection.is-online').waitFor({timeout:15000})
 assert.deepEqual(errors,[])
 console.log('PASS: stalled stream falls back, movement and two-way chat still work, no extra world chat, stalled HTTP times out with working retry.')
}finally{await browser.close()}
