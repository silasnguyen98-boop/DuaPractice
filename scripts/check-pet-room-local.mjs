import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
const origin=process.env.COMPANION_PREVIEW_ORIGIN||'http://localhost:4193'
const browser=await chromium.launch({headless:true}),a=await browser.newContext(),b=await browser.newContext(),alice=await a.newPage(),bob=await b.newPage(),errors=[]
for(const page of [alice,bob])page.on('pageerror',e=>errors.push(e.message))
try{
 await alice.goto(origin+'/__preview/pet-room?as=dua');await alice.locator('.pet-room-connection.is-online').waitFor()
 await bob.goto(origin+'/__preview/pet-room?as=may');await bob.locator('.pet-room-connection.is-online').waitFor()
 await alice.getByText('Mây Nhỏ',{exact:true}).first().waitFor();await bob.getByText('Bạn Dứa',{exact:true}).first().waitFor()
 assert.equal(await alice.locator('.pet-room-player').count(),2);assert.equal(await bob.locator('.pet-room-player').count(),2)
 const me=alice.locator('.pet-room-player.is-you'),id=await me.getAttribute('data-player-id'),before=await me.evaluate(e=>parseFloat(e.style.left))
 await alice.locator('.pet-room-board').focus();await alice.keyboard.down('ArrowRight');await alice.waitForTimeout(550);await alice.keyboard.up('ArrowRight')
 await alice.waitForFunction(({id,before})=>parseFloat(document.querySelector(`[data-player-id="${id}"]`).style.left)>before,{id,before})
 const moved=await me.evaluate(e=>parseFloat(e.style.left))
 await bob.waitForFunction(({id,moved})=>Math.abs(parseFloat(document.querySelector(`[data-player-id="${id}"]`).style.left)-moved)<.1,{id,moved})
 const greeting=`Xin chào sân Dứa ${Date.now()}`
 await alice.locator('#pet-room-chat-input').fill(greeting);await alice.getByRole('button',{name:'Gửi tin nhắn',exact:true}).click()
 if(!await bob.locator('.pet-room-social').count())await bob.getByRole('button',{name:'Lịch sử trò chuyện',exact:true}).click();
 await bob.locator('.pet-room-messages').getByText(greeting,{exact:true}).waitFor();await bob.locator('.pet-room-speech').filter({hasText:greeting}).waitFor()
 const safe='<img src=x onerror=alert(1)>'
 await bob.locator('#pet-room-chat-input').fill(safe);await bob.getByRole('button',{name:'Gửi tin nhắn',exact:true}).click()
 if(!await alice.locator('.pet-room-social').count())await alice.getByRole('button',{name:'Lịch sử trò chuyện',exact:true}).click();
 await alice.locator('.pet-room-messages').getByText(safe,{exact:true}).waitFor();assert.equal(await alice.locator('.pet-room-messages img').count(),0)
 await alice.screenshot({path:'/tmp/pet-room-desktop.png',fullPage:true})
 await alice.setViewportSize({width:390,height:844});await alice.screenshot({path:'/tmp/pet-room-mobile.png',fullPage:true})
 assert.ok(await alice.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 const oldY=await me.evaluate(e=>parseFloat(e.style.top)),rect=await alice.locator('.pet-room-board').boundingBox()
 await alice.mouse.click(rect.x+rect.width*.65,rect.y+rect.height*.79);await alice.waitForTimeout(900)
 assert.notEqual(await me.evaluate(e=>parseFloat(e.style.top)),oldY)
 await alice.locator('.pet-room-board').focus();await alice.keyboard.press('ArrowLeft')
 await alice.reload();await alice.locator('.pet-room-connection.is-online').waitFor();await alice.getByRole('button',{name:'Lịch sử trò chuyện',exact:true}).click();await alice.locator('.pet-room-messages').getByText(greeting,{exact:true}).waitFor()
 await bob.waitForFunction(()=>document.querySelectorAll('.pet-room-player').length===2)
 await b.close();await alice.waitForFunction(()=>document.querySelectorAll('.pet-room-player').length===1)
 assert.deepEqual(errors,[])
 console.log('PASS: two real browser sessions see each other, keyboard movement syncs, tap movement, live chat and bubbles, HTML stays text, reload history, disconnect presence and mobile width.')
}finally{await browser.close()}
