import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
const origin=process.env.COMPANION_PREVIEW_ORIGIN||'http://localhost:4191'
const browser=await chromium.launch({headless:true}),a=await browser.newContext({hasTouch:true}),b=await browser.newContext(),page=await a.newPage(),peer=await b.newPage(),errors=[]
for(const p of[page,peer])p.on('pageerror',e=>errors.push(e.message))
try{
 await page.goto(origin+'/pet-room');await page.locator('.pet-room-connection.is-online').waitFor()
 await peer.goto(origin+'/pet-room');await peer.locator('.pet-room-connection.is-online').waitFor()
 const self=await page.evaluate(()=>fetch('/api/pet-room').then(r=>r.json())),other=await peer.evaluate(()=>fetch('/api/pet-room').then(r=>r.json()))
 assert.notEqual(self.selfId,other.selfId,'ordinary preview browsers need separate pets')
 const me=page.locator('.pet-room-player.is-you')
 for(const [label,axis,direction] of [['Đi phải','left',1],['Đi trái','left',-1],['Đi lên','top',-1],['Đi xuống','top',1]]){
  const before=await me.evaluate((e,axis)=>parseFloat(e.style[axis]),axis)
  await page.getByRole('button',{name:label,exact:true}).click()
  await page.waitForFunction(({axis,before,direction})=>(parseFloat(document.querySelector('.pet-room-player.is-you').style[axis])-before)*direction>.2,{axis,before,direction})
  await page.waitForTimeout(300)
 }
 const before=await me.evaluate(e=>parseFloat(e.style.left))
 await page.locator('.pet-room-board').focus();await page.keyboard.down('ArrowRight');await page.waitForTimeout(500);await page.keyboard.up('ArrowRight')
 await peer.waitForFunction(({id,before})=>parseFloat(document.querySelector(`[data-player-id="${id}"]`).style.left)>before,{id:self.selfId,before})
 const rect=await page.locator('.pet-room-board').boundingBox(),oldY=await me.evaluate(e=>parseFloat(e.style.top))
 await page.mouse.click(rect.x+rect.width*.7,rect.y+rect.height*.8)
 await page.waitForFunction(oldY=>parseFloat(document.querySelector('.pet-room-player.is-you').style.top)>oldY+.2,oldY)
 const text=`Bấm một lần đã đi được rồi ${Date.now()}`
 await page.locator('#pet-room-chat-input').fill(text);await page.getByRole('button',{name:'Gửi tin nhắn',exact:true}).click()
 if(!await peer.locator('.pet-room-social').count())await peer.getByRole('button',{name:'Lịch sử trò chuyện',exact:true}).click();
 await peer.locator('.pet-room-messages').getByText(text,{exact:true}).waitFor()
 const reply=`Chào bạn, bé của mình cũng đi được ${Date.now()}`
 await peer.locator('#pet-room-chat-input').fill(reply);await peer.getByRole('button',{name:'Gửi tin nhắn',exact:true}).click()
 if(!await page.locator('.pet-room-social').count())await page.getByRole('button',{name:'Lịch sử trò chuyện',exact:true}).click();
 await page.locator('.pet-room-messages').getByText(reply,{exact:true}).waitFor()
 await page.setViewportSize({width:390,height:844});const touchBefore=await me.evaluate(e=>parseFloat(e.style.left));await page.getByRole('button',{name:'Đi trái',exact:true}).tap();await page.waitForFunction(before=>parseFloat(document.querySelector('.pet-room-player.is-you').style.left)<before-.2,touchBefore)
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 assert.deepEqual(errors,[])
 console.log('PASS: different visitor accounts, all four quick-tap directions, held keys, tap destination, movement sync, two-way chat and mobile width.')
}finally{await browser.close()}
