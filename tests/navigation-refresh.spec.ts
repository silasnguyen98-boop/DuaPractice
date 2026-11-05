import {test,expect} from '@playwright/test'
async function openMobileMenu(page:import('@playwright/test').Page){
 if((page.viewportSize()?.width ?? 1440)>700)return
 const toggle=page.locator('.app-navigation .class-mobile-menu-toggle')
 await expect(toggle).toHaveAttribute('aria-expanded','false')
 await toggle.click()
}
async function signedIn(page:import('@playwright/test').Page,role:'guest'|'plus'|'student'|'admin'='student'){
 await page.route('**/api/auth/session',r=>r.fulfill({json:{configured:true,user:{id:'nav',name:'Nguyễn Minh Hero Có Tên Rất Dài',email:'nav@test.local',role}}}))
 await page.route('**/api/learning/courses',r=>r.fulfill({json:{courses:[]}}))
 await page.route('**/api/learning/enrollments',r=>r.fulfill({json:{enrollments:[]}}))
 await page.route('**/api/notifications**',r=>r.fulfill({json:{items:[],total:0,unreadCount:0}}))
 await page.route('**/api/resources**',r=>r.fulfill({json:{resources:[]}}))
 await page.route('**/api/arena',r=>r.fulfill({json:{serverTime:Date.now(),participants:{count:0,previews:[]},rooms:[],leaderboard:{entries:[],currentUser:null,total:0}}}))
 await page.route('**/api/world/events',r=>r.fulfill({json:{events:[]}}))
 await page.route('**/api/learning/progress',r=>r.fulfill({json:{progress:[]}}))
 await page.route('**/api/learning/badges',r=>r.fulfill({json:{badges:[]}}))
 await page.route('**/api/learning/garden',r=>r.fulfill({json:{garden:{coins:1250000,water:4,fertilizer:1,seeds:{daisy:3},plots:[null,null,null],decorations:[],pets:[],unlocks:[],harvested:0,history:[],version:1}}}))
 await page.route('**/api/learning/leaderboard?*',r=>r.fulfill({json:{entries:[],currentUser:null,total:0}}))
 await page.route('**/api/learning/wealth-leaderboard',r=>r.fulfill({json:{entries:[],currentUser:null,total:0}}))
}

for(const width of [1870,1440,1024,390,320])test(`learning-first navbar keeps destinations and Zoom reachable at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:900});await signedIn(page);await page.goto('/leaderboard');await openMobileMenu(page)
 const header=page.locator('.app-navigation'),main=header.getByRole('navigation',{name:'Điều hướng chính'})
 await expect(main.getByRole('button')).toHaveCount(1)
 await expect(main.locator('.navigation-study-group').getByRole('link')).toHaveText(['Tự học','Thực hành','Lộ trình'])
 await expect(main.getByRole('button',{name:'Học thêm',exact:true})).toBeInViewport()
 await expect(main.locator('.navigation-play-group').getByRole('link')).toHaveText(['Sự kiện','BXH','Vườn DUA','Đố vui'])
 for(const name of ['Tự học','Thực hành','Lộ trình','BXH','Vườn DUA','Đố vui'])await expect(main.getByRole('link',{name,exact:true})).toBeInViewport()
 await expect(main.getByRole('link',{name:'BXH',exact:true})).toHaveAttribute('aria-current','page')
 const zoom=header.getByRole('link',{name:'Lớp học Zoom',exact:true})
 await expect(zoom).toHaveCount(1);await expect(zoom).toBeInViewport();await expect(zoom).toHaveAttribute('href','/courses')
 const brand=(await header.locator('.navigation-brand').boundingBox())!,account=(await header.locator('.navigation-account-actions').boundingBox())!
 expect(brand.x+brand.width).toBeLessThanOrEqual(account.x)
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 await header.getByLabel('Menu tài khoản',{exact:true}).click()
 await expect(header.getByRole('link',{name:'Khu vườn của tôi',exact:true})).toBeVisible()
 await header.getByLabel('Menu tài khoản',{exact:true}).click()
 const village=main.getByRole('link',{name:'Vườn DUA',exact:true})
 await expect(village).toBeInViewport();await expect(village).toHaveAttribute('href','/garden')
 const practice=main.getByRole('link',{name:'Thực hành',exact:true}),selfStudy=main.getByRole('link',{name:'Tự học',exact:true})
 await expect(practice).toBeInViewport();await expect(practice).toHaveAttribute('href','/practice')
 await expect(selfStudy).toBeInViewport();await expect(selfStudy).toHaveAttribute('href','/theory')
 await practice.click();await expect(page).toHaveURL(/\/practice$/);await openMobileMenu(page);await expect(practice).toHaveAttribute('aria-current','page')
 await selfStudy.click();await expect(page).toHaveURL(/\/theory$/);await openMobileMenu(page);await expect(selfStudy).toHaveAttribute('aria-current','page')
 await main.getByRole('link',{name:'Lộ trình',exact:true}).click();await expect(page).toHaveURL(/\/roadmap$/)
 const more=main.getByRole('button',{name:'Học thêm',exact:true});await openMobileMenu(page);await more.click()
 const menu=page.getByRole('navigation',{name:'Học thêm',exact:true})
 await expect(menu.getByRole('link')).toHaveText(['E-learningHọc qua video theo nhịp của bạn','Tài nguyênDataset, tài liệu và công cụ','Việc học của tôiTiếp tục các lớp bạn đang học'])
 for(const [name,href] of [['E-learning','/elearning'],['Tài nguyên','/resources'],['Việc học của tôi','/my-learning']])await expect(menu.getByRole('link',{name,exact:true})).toHaveAttribute('href',href)
 await page.keyboard.press('Escape');await expect(more).toBeFocused();await more.press('ArrowDown')
 await expect(menu.getByRole('link',{name:'E-learning',exact:true})).toBeFocused()
 await page.keyboard.press('ArrowDown');await expect(menu.getByRole('link',{name:'Tài nguyên',exact:true})).toBeFocused()
 await menu.getByRole('link',{name:'Tài nguyên',exact:true}).click();await expect(page).toHaveURL(/\/resources$/)
 await openMobileMenu(page);await expect(more).toHaveAttribute('aria-current','page');await expect(more).toHaveAttribute('aria-expanded','false')
 await main.getByRole('link',{name:'BXH',exact:true}).click();await expect(page).toHaveURL(/\/leaderboard$/);await openMobileMenu(page)
 await main.getByRole('link',{name:'Đố vui',exact:true}).click();await expect(page).toHaveURL(/\/arena$/);await openMobileMenu(page)
 await expect(main.getByRole('link',{name:'Đố vui',exact:true})).toHaveAttribute('aria-current','page')
 await village.click();await expect(page).toHaveURL(/\/garden$/);await openMobileMenu(page)
 await expect(page.getByRole('navigation',{name:'Vườn DUA',exact:true})).toHaveCount(0)
 await expect(page.getByRole('region',{name:'Khu vườn chung',exact:true})).toBeVisible()
 await page.screenshot({path:`/tmp/navbar-village-direct-${width}.png`})
})

for(const width of [1440,1280])test(`guest navbar keeps learning and village clusters on one row at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:900})
 await page.route('**/api/**',route=>{const path=new URL(route.request().url()).pathname;return route.fulfill({json:path==='/api/auth/session'?{configured:true,user:null}:path==='/api/community-missions'?{remaining:50,quantity:50,claim:null}:{items:[],courses:[],enrollments:[],unreadCount:0,total:0}})})
 await page.goto('/')
 const header=page.locator('.app-navigation'),login=header.getByRole('button',{name:'Đăng nhập',exact:true})
 await expect(login).toBeVisible()
 const brand=(await header.locator('.navigation-brand').boundingBox())!,nav=(await header.locator('.section-switch').boundingBox())!,account=(await login.boundingBox())!
 expect(Math.abs(brand.y+brand.height/2-nav.y-nav.height/2)).toBeLessThan(5);expect(nav.x).toBeGreaterThanOrEqual(brand.x+brand.width);expect(nav.x+nav.width).toBeLessThanOrEqual(account.x)
 await expect(header.getByRole('link',{name:'Lớp học Zoom',exact:true})).toBeInViewport()
 await header.getByRole('link',{name:'Vườn DUA',exact:true}).click()
 await expect(page).toHaveURL(/\/garden$/)
})

for(const width of [390,320])test(`garden navbar preserves map return and Zoom at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:900});await signedIn(page)
 await page.route('**/api/learning/garden',route=>route.fulfill({json:{garden:{coins:40,water:4,fertilizer:1,seeds:{daisy:3},plots:[null,null,null],decorations:[],pets:[],unlocks:[],harvested:0,history:[],version:1}}}))
 await page.goto('/garden');await openMobileMenu(page)
 const header=page.locator('.app-navigation')
 for(const name of ['Tự học','Thực hành','Lộ trình','BXH','Vườn DUA','Đố vui'])await expect(header.getByRole('link',{name,exact:true})).toBeInViewport()
 await expect(header.getByRole('link',{name:'Lớp học Zoom',exact:true})).toBeInViewport()
 await expect(header.getByRole('link',{name:'Quay về bản đồ tri thức',exact:true})).toBeInViewport()
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 await page.screenshot({path:`/tmp/navbar-garden-grouped-${width}.png`})
})

for(const [role,label] of [['guest','Free'],['plus','Plus'],['student','Pro'],['admin','Admin']] as const)test(`navbar displays ${label} tier below the account name`,async({page})=>{
 await signedIn(page,role);await page.setViewportSize({width:1440,height:900});await page.goto('/roadmap')
 const summary=page.locator('.auth-account summary'),badge=summary.getByLabel(`Hạng tài khoản: ${label}`)
 await expect(badge).toBeVisible()
 const name=(await summary.locator('.auth-account-display-name').boundingBox())!,tier=(await badge.boundingBox())!
 expect(tier.y).toBeGreaterThanOrEqual(name.y+name.height)
 await page.screenshot({path:`/tmp/navbar-tier-${label}-1440.png`})
 for(const width of [390,320]){
  await page.setViewportSize({width,height:900});await expect(badge).toBeVisible()
  const avatar=(await summary.locator('.auth-avatar').boundingBox())!,mobileTier=(await badge.boundingBox())!
  expect(mobileTier.y).toBeGreaterThanOrEqual(avatar.y+avatar.height)
  const brand=(await page.locator('.navigation-brand').boundingBox())!,account=(await page.locator('.navigation-account-actions').boundingBox())!
  expect(brand.x+brand.width).toBeLessThanOrEqual(account.x)
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
  await summary.click();await expect(page.locator('.auth-account-menu').getByLabel(`Hạng tài khoản: ${label}`)).toBeVisible();await summary.click()
  await page.screenshot({path:`/tmp/navbar-tier-${label}-${width}.png`})
 }
})
