import {test, expect} from '@playwright/test'

for (const width of [320, 390, 430]) test(`mobile navbar collapses destinations at ${width}px`, async ({page}) => {
  await page.setViewportSize({width, height:740})
  await page.route('**/api/**', route => route.fulfill({json: new URL(route.request().url()).pathname === '/api/auth/session'
    ? {configured:true,user:{id:'nav',name:'Nguyễn Minh',email:'nav@test.local',role:'student'}}
    : {items:[],courses:[],enrollments:[],progress:[],unreadCount:0,total:0}}))
  await page.goto('/roadmap')
  const header = page.locator('.app-navigation')
  const menu = header.getByRole('button', {name:'Menu',exact:true})
  const nav = header.getByRole('navigation', {name:'Điều hướng chính'})
  await expect(menu).toHaveAttribute('aria-expanded','false')
  await expect(nav).toBeHidden()
  expect((await header.boundingBox())!.height).toBeLessThanOrEqual(76)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await menu.click()
  await expect(nav.getByRole('link',{name:'Lớp học Zoom',exact:true})).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(nav).toBeHidden()
  await expect(menu).toBeFocused()
  await menu.click()
  await nav.getByRole('link',{name:'Tự học',exact:true}).click()
  await expect(page).toHaveURL(/\/theory$/)
  await expect(nav).toBeHidden()
  await expect(menu).toHaveAttribute('aria-expanded','false')
})
