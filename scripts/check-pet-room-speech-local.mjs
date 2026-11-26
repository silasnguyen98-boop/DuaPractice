import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
const origin=process.env.COMPANION_PREVIEW_ORIGIN||'http://localhost:4191'
const browser=await chromium.launch({headless:true}),a=await browser.newContext(),b=await browser.newContext(),page=await a.newPage(),peer=await b.newPage(),errors=[]
await a.addInitScript(()=>{const original=Date.now.bind(Date);Date.now=()=>original()+4*3600000})
await b.addInitScript(()=>{const original=Date.now.bind(Date);Date.now=()=>original()-4*3600000})
for(const p of[page,peer])p.on('pageerror',e=>errors.push(e.message))
try{
 await page.goto(origin+'/pet-room');await page.locator('.pet-room-connection.is-online').waitFor()
 await peer.goto(origin+'/pet-room');await peer.locator('.pet-room-connection.is-online').waitFor()
 assert.equal(await page.locator('.pet-room-speech').count(),0,'history must not replay as new speech')
 const id=await page.locator('.pet-room-player.is-you').getAttribute('data-player-id'),text=`Xin chào mọi người ${Date.now()}`
 await page.locator('#pet-room-chat-input').fill(text);await page.getByRole('button',{name:'Gửi tin nhắn',exact:true}).click()
 const own=page.locator('.pet-room-player.is-you .pet-room-speech'),remote=peer.locator(`[data-player-id="${id}"] .pet-room-speech`)
 await own.filter({hasText:text}).waitFor();await remote.filter({hasText:text}).waitFor()
 assert.equal(await page.locator('.pet-room-player.is-you .pet-room-speech').count(),1)
 const before=await page.locator('.pet-room-player.is-you').evaluate(e=>e.style.left)
 await page.getByRole('button',{name:'Đi phải',exact:true}).click()
 await page.waitForFunction(before=>document.querySelector('.pet-room-player.is-you').style.left!==before,before)
 assert.equal(await own.innerText(),text,'speech follows moving pet')
 await own.waitFor({state:'detached',timeout:13000});await remote.waitFor({state:'detached',timeout:13000})
 if(!await page.locator('.pet-room-social').count())await page.getByRole('button',{name:'Lịch sử trò chuyện',exact:true}).click();
 await page.locator('.pet-room-messages').getByText(text,{exact:true}).waitFor()
 assert.deepEqual(errors,[])
 console.log('PASS: speech above correct pet for sender and peer with opposite clock skew, follows movement, expires, and remains in chat history.')
}finally{await browser.close()}
