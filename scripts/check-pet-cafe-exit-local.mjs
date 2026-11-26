import {completeCafeDrinkOrder} from './cafe-drink-test-helper.mjs'
// Use only the synthetic pet-room preview, never a production account.
import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
const origin=process.env.COMPANION_PREVIEW_ORIGIN||'http://localhost:4191'
const browser=await chromium.launch({headless:true}),desktop=await browser.newContext({viewport:{width:1440,height:1000}}),mobile=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true}),a=await desktop.newPage(),b=await mobile.newPage(),errors=[]
for(const p of[a,b]){p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.message))}
async function sit(p,table,seat=1){await p.getByRole('button',{name:`Ngồi ghế ${seat} · Bàn ${table}`,exact:true}).click();await completeCafeDrinkOrder(p,table,seat);await p.locator('.pet-room-player.is-you.is-seated').waitFor();await p.locator('.cafe-stand:not(:disabled)').waitFor()}
async function standing(p){await p.locator('.cafe-channel strong').filter({hasText:'Sảnh chung'}).waitFor();assert.equal(await p.locator('.pet-room-player.is-you.is-seated').count(),0)}
async function layout(p){await p.waitForTimeout(180);const d=await p.evaluate(()=>{const rect=s=>{const r=document.querySelector(s).getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,height:r.height,bottom:r.bottom,width:r.width}};return {main:rect('.pet-room-main'),map:rect('.cafe-map-viewport'),board:rect('.pet-room-board'),composer:rect('.pet-room-composer'),height:innerHeight,width:innerWidth,scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight}});assert.ok(d.map.left<=1&&d.map.right>=d.width-1,'map fills viewport width');assert.ok(Math.abs(d.map.top-d.main.top)<2,'map starts immediately below navigation');assert.ok(d.board.width>=d.map.width-1&&d.board.height>=d.map.height-1,'scenery fills map without empty margins');assert.ok(d.scrollWidth<=d.width&&d.scrollHeight<=d.height+2,'no page overflow');assert.ok(d.composer.bottom<=d.height,'composer remains visible')}
try{
 await Promise.all([a.goto(origin+'/pet-room'),b.goto(origin+'/pet-room')]);await Promise.all([a,b].map(p=>p.locator('.pet-room-connection.is-online').waitFor()))
 await layout(a);await a.screenshot({path:'/tmp/dua-cafe-fullscreen-desktop.png'})
 // Seated keyboard movement must stand up and resume walking.
 await sit(a,'Tán Lá');await a.keyboard.down('ArrowRight');await standing(a);await a.waitForFunction(()=>parseFloat(document.querySelector('.pet-room-player.is-you').style.left)>29.2);await a.keyboard.up('ArrowRight')
 // Click/tap on the floor must also leave the chair.
 await sit(a,'Mây Êm');const rect=await a.locator('.pet-room-board').boundingBox();await a.mouse.click(rect.x+rect.width*.5,rect.y+rect.height*.6);await standing(a)
 // Tapping one's own chair is an explicit exit too.
 await sit(a,'Nắng Mai');await a.getByRole('button',{name:'Đứng dậy khỏi ghế · Bàn Nắng Mai',exact:true}).click();await standing(a)
 // The button label must be readable on a phone, including with history open.
 await sit(b,'Hoa Nhỏ');assert.equal(await b.locator('.cafe-stand span').isVisible(),true)
 await b.getByRole('button',{name:'Lịch sử trò chuyện',exact:true}).tap();await b.getByRole('button',{name:'Đứng dậy',exact:true}).tap();await standing(b)
 await b.getByRole('button',{name:'Đóng lịch sử',exact:true}).tap()
 await sit(b,'Mây Êm');await b.getByRole('button',{name:'Đi phải',exact:true}).tap();await standing(b)
 await sit(b,'Tán Lá');const board=await b.locator('.pet-room-board').boundingBox();await b.touchscreen.tap(board.x+board.width*.5,board.y+board.height*.6);await standing(b)
 await layout(b);await b.screenshot({path:'/tmp/dua-cafe-fullscreen-mobile.png'})
 await b.setViewportSize({width:320,height:680});await layout(b)
 await sit(b,'Hoa Nhỏ',6);await b.getByRole('link',{name:'Rời quán',exact:true}).tap();await b.waitForURL('**/shop?tab=pet')
 await a.getByRole('link',{name:'Rời quán',exact:true}).click();await a.waitForURL('**/shop?tab=pet')
 assert.deepEqual(errors,[])
 console.log('PASS: full map width/height, keyboard / floor / own-seat / direction-pad exits, visible mobile stand button with history open, 320px and 390px layouts, leave café while seated, no browser errors.')
}finally{await browser.close()}
