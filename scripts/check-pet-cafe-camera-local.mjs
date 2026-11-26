import {completeCafeDrinkOrder} from './cafe-drink-test-helper.mjs'
// Fake-account café preview only; checks real camera motion and world coordinates.
import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
const origin=process.env.COMPANION_PREVIEW_ORIGIN||'http://localhost:4191'
const browser=await chromium.launch({headless:true}),context=await browser.newContext({viewport:{width:1440,height:1000},hasTouch:true}),page=await context.newPage(),errors=[]
page.setDefaultTimeout(15000);page.on('pageerror',e=>errors.push(e.message))
async function settled(){await page.waitForFunction(()=>{const v=document.querySelector('.cafe-map-viewport'),w=document.querySelector('.pet-room-board'),me=document.querySelector('.pet-room-player.is-you');if(!v||!w||!me)return false;const clamp=(x,max)=>Math.max(0,Math.min(max,x));return Math.abs(v.scrollLeft-clamp(parseFloat(me.style.left)/100*w.offsetWidth-v.clientWidth/2,w.offsetWidth-v.clientWidth))<4&&Math.abs(v.scrollTop-clamp(parseFloat(me.style.top)/100*w.offsetHeight-v.clientHeight*.57,w.offsetHeight-v.clientHeight))<4})}
async function view(){return page.locator('.cafe-map-viewport').evaluate(v=>({x:v.scrollLeft,y:v.scrollTop,width:v.clientWidth,height:v.clientHeight,worldWidth:v.scrollWidth,worldHeight:v.scrollHeight}))}
async function inspectTable(name){await page.getByRole('button',{name:`Xem bàn ${name}`,exact:true}).click();await page.getByRole('button',{name:'Về chỗ thú',exact:true}).waitFor()}
async function layout(){const d=await page.evaluate(()=>({width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight,bottom:document.querySelector('.pet-room-composer').getBoundingClientRect().bottom}));assert.ok(d.scrollWidth<=d.width&&d.scrollHeight<=d.height+2,'no page overflow');assert.ok(d.bottom<=d.height,'chat stays in viewport')}
try{
 await page.goto(origin+'/pet-room');await page.locator('.pet-room-connection.is-online').waitFor();await settled()
 let before=await view();assert.ok(before.worldWidth>=before.width*1.5&&before.worldHeight>=before.height*1.5,'world is larger than the screen on both axes')
 await page.screenshot({path:'/tmp/dua-cafe-camera-desktop.png'})
 await page.locator('.pet-room-board').focus();await page.keyboard.down('ArrowRight');await page.waitForTimeout(750);await page.keyboard.up('ArrowRight');await settled()
 assert.ok((await view()).x>before.x+40,'camera follows horizontal walking')
 before=await view();await page.keyboard.down('ArrowUp');await page.waitForTimeout(600);await page.keyboard.up('ArrowUp');await settled();assert.ok((await view()).y<before.y-20,'camera follows vertical walking')
 const world=await page.locator('.pet-room-board').boundingBox();await page.mouse.click(world.x+world.width*.5,world.y+world.height*.6);await page.waitForFunction(()=>{const p=document.querySelector('.pet-room-player.is-you');return Math.abs(parseFloat(p.style.left)-50)<.6&&Math.abs(parseFloat(p.style.top)-60)<.6});await settled()
 const position=await page.locator('.pet-room-player.is-you').getAttribute('style')
 await inspectTable('Hoa Nhỏ');assert.equal(await page.locator('.pet-room-player.is-you').getAttribute('style'),position,'inspecting the minimap does not move the pet')
 await page.getByRole('button',{name:'Ngồi ghế 6 · Bàn Hoa Nhỏ',exact:true}).click();await completeCafeDrinkOrder(page,'Hoa Nhỏ',6);await page.locator('.pet-room-player.is-you.is-seated').waitFor();await settled()
 await page.getByRole('button',{name:'Đứng dậy',exact:true}).click();await page.locator('.cafe-channel strong').filter({hasText:'Sảnh chung'}).waitFor();await settled()
 // Minimap can inspect the other side, and re-center resumes following.
 await inspectTable('Tán Lá');await page.getByRole('button',{name:'Về chỗ thú',exact:true}).click();await settled()
 await page.setViewportSize({width:390,height:844});await settled();await layout();before=await view();assert.ok(before.worldWidth>=1500,'phone uses a large world')
 await page.getByRole('button',{name:'Đi trái',exact:true}).tap();await page.waitForTimeout(650);await settled();assert.ok((await view()).x<before.x-15,'mobile direction controls move the camera')
 await inspectTable('Tán Lá');await page.getByRole('button',{name:'Ngồi ghế 1 · Bàn Tán Lá',exact:true}).click();await page.locator('.pet-room-player.is-you.is-seated').waitFor();await settled()
 await page.getByRole('button',{name:'Đi phải',exact:true}).click();await page.locator('.cafe-channel strong').filter({hasText:'Sảnh chung'}).waitFor();await page.waitForFunction(()=>{const p=document.querySelector('.pet-room-player.is-you');return parseFloat(p.style.left)>31.8&&Math.abs(parseFloat(p.style.top)-56)<.2});await settled()
 // Native touch panning pauses follow and must not send a walk destination.
 const beforePan=await page.locator('.pet-room-player.is-you').getAttribute('style'),touch=await context.newCDPSession(page)
 await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:250,y:450}]})
 await touch.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:160,y:450}]})
 await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
 await page.getByRole('button',{name:'Về chỗ thú',exact:true}).waitFor();assert.equal(await page.locator('.pet-room-player.is-you').getAttribute('style'),beforePan,'swipe does not move the pet')
 await page.getByRole('button',{name:'Về chỗ thú',exact:true}).tap();await settled();await page.waitForTimeout(250)
 await page.screenshot({path:'/tmp/dua-cafe-camera-mobile.png'})
 await page.setViewportSize({width:320,height:680});await settled();await layout()
 await page.emulateMedia({reducedMotion:'reduce'});await page.getByRole('button',{name:'Đi phải',exact:true}).click();await page.waitForTimeout(450);await settled()
 // Bounds: camera must not scroll outside the world when reaching a wall.
 await page.locator('.pet-room-board').focus();await page.keyboard.down('ArrowLeft');await page.waitForFunction(()=>parseFloat(document.querySelector('.pet-room-player.is-you').style.left)<=8.1);await page.keyboard.up('ArrowLeft');await settled();assert.ok((await view()).x<=1,'camera clamps at the left world boundary')
 await page.getByRole('link',{name:'Rời quán',exact:true}).click();await page.waitForURL('**/shop?tab=pet')
 assert.deepEqual(errors,[])
 console.log('PASS: larger world, follow camera on both axes, minimap inspection / return, seating / standing, mobile controls, resize / reduced motion / map bounds, no browser errors.')
}finally{await browser.close()}
