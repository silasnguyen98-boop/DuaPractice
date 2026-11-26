import {test,expect} from '@playwright/test'
for(const width of [1440,390])test(`learning menu contains events and quiz without a Community tab at ${width}px`,async({page})=>{
 await page.route('**/api/**',route=>{
  const path=new URL(route.request().url()).pathname
  if(path==='/api/auth/session')return route.fulfill({json:{configured:true,user:null}})
  return route.fulfill({json:{courses:[],enrollments:[],items:[],total:0,unreadCount:0}})
 })
 await page.setViewportSize({width,height:950});await page.goto('/')
 const toggle=page.getByRole('button',{name:'Menu',exact:true})
 if(width<850){await expect(toggle).toBeVisible();await toggle.click()}
 const main=page.getByRole('navigation',{name:'Điều hướng chính'}),more=main.getByRole('button',{name:'Học thêm',exact:true})
 await expect(main.getByRole('button',{name:'Cộng đồng',exact:true})).toHaveCount(0)
 await more.click()
 const menu=page.getByRole('navigation',{name:'Học thêm',exact:true})
 for(const [name,href] of [['E-learning','/elearning'],['Tài nguyên','/resources'],['Việc học của tôi','/my-learning'],['Sự kiện','/events'],['Đố vui','/arena']])await expect(menu.getByRole('link',{name,exact:true})).toHaveAttribute('href',href)
 await expect(menu.getByRole('link')).toHaveCount(5)
 await menu.getByRole('link',{name:'Sự kiện',exact:true}).focus();await page.keyboard.press('End')
 await expect(menu.getByRole('link',{name:'Đố vui',exact:true})).toBeFocused()
 await page.keyboard.press('Escape');await expect(menu).toHaveCount(0);await expect(more).toBeFocused()
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 await page.goto('/events')
 if(width<850){await expect(toggle).toBeVisible();await toggle.click()}
 await expect(more).toHaveAttribute('aria-current','page')
 await more.click();await expect(page.getByRole('navigation',{name:'Học thêm',exact:true}).getByRole('link',{name:'Sự kiện',exact:true})).toHaveAttribute('aria-current','page')
})
