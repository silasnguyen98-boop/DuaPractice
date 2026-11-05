import {test,expect} from '@playwright/test'
for(const width of [320,390])test(`world chat fits iPhone visible viewport at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:844})
 await page.addInitScript(()=>{
  class MockStream extends EventTarget{
   constructor(){super();setTimeout(()=>this.dispatchEvent(new MessageEvent('presence',{data:JSON.stringify({online:2})})),50)}
   close(){}
  }
  Object.assign(window,{EventSource:MockStream})
 })
 await page.route('**/api/**',route=>{
  if(new URL(route.request().url()).pathname==='/api/auth/session')return route.fulfill({json:{user:{id:'mobile',name:'Bạn học',role:'guest',email:'mobile@test.local'},configured:true}})
  return route.fulfill({json:{messages:[],conversations:[],products:[],orders:[],coins:0,notifications:[],badges:[],enrollments:[],courses:[]}})
 })
 await page.goto('/shop')
 await page.getByRole('button',{name:'Mở chat Thế giới',exact:true}).click()
 const panel=page.locator('.world-chat-panel'),input=page.getByRole('textbox',{name:'Tin nhắn',exact:true})
 await expect(input).toBeVisible()
 await expect(input).not.toBeFocused()
 await page.getByRole('tab',{name:'Tin nhắn riêng',exact:true}).click()
 await page.getByRole('tab',{name:'Thế giới',exact:true}).click()
 await expect(input).not.toBeFocused()
 expect(await input.evaluate(el=>getComputedStyle(el).fontSize)).toBe('16px')
 const checkBounds=async(top:number,height:number)=>{
  const box=await panel.boundingBox();expect(box!.x).toBeGreaterThanOrEqual(0);expect(box!.x+box!.width).toBeLessThanOrEqual(width)
  expect(box!.y).toBeGreaterThanOrEqual(top);expect(box!.y+box!.height).toBeLessThanOrEqual(top+height)
  const field=await input.boundingBox();expect(field!.y).toBeGreaterThanOrEqual(top);expect(field!.y+field!.height).toBeLessThanOrEqual(top+height)
 }
 await checkBounds(0,844)
 // Simulate iOS keyboard: layout viewport stays tall, visual viewport shrinks and pans.
 await page.evaluate(()=>{
  Object.defineProperty(window.visualViewport,'height',{configurable:true,get:()=>350})
  Object.defineProperty(window.visualViewport,'offsetTop',{configurable:true,get:()=>90})
  window.visualViewport!.dispatchEvent(new Event('resize'));window.visualViewport!.dispatchEvent(new Event('scroll'))
 })
 await expect(panel).toHaveCSS('top','98px')
 await checkBounds(90,350)
 await page.getByRole('button',{name:'Chọn biểu cảm',exact:true}).click()
 await checkBounds(90,350)
 await input.fill('Xin chào từ điện thoại')
 await expect(page.getByRole('button',{name:'Gửi tin nhắn',exact:true})).toBeEnabled()
 await page.getByRole('button',{name:'Thu gọn chat',exact:true}).click()
 await expect(panel).toBeHidden()
 await expect(page.getByRole('button',{name:'Mở chat Thế giới',exact:true})).toBeVisible()
})
