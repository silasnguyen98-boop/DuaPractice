import {test,expect} from '@playwright/test'
for(const width of [1280,390])test(`library does not interrupt browsing with other learners' activity at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:900})
 await page.clock.install()
 let polls=0
 await page.route('**/api/**',r=>{
  const path=new URL(r.request().url()).pathname
  if(path==='/api/learning/activity')polls++
  return r.fulfill({json:path==='/api/auth/session'?{configured:true,user:null}:{events:[{id:1,kind:'enrolled',name:'Minh',courseTitle:'SQL',href:'/theory/sql',createdAt:Date.now()}],cursor:1,serverTime:Date.now(),courses:[],enrollments:[],progress:[],items:[]}})
 })
 await page.goto('/theory')
 await expect(page.locator('.theory-library-shell')).toBeVisible()
 await page.clock.fastForward(30000)
 await expect(page.locator('.learning-activity-toast')).toHaveCount(0)
 expect(polls).toBe(0)
})
