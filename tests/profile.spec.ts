import { test, expect } from '@playwright/test'

test('profile displays real attendance, badge progress and fits mobile',async({page})=>{
  await page.route('**/api/auth/session',r=>r.fulfill({json:{configured:true,user:{id:'profile-test',name:'Minh Anh',email:'minh@example.test',role:'student',attendance:{today:'2026-10-17',current:10,longest:10,total:10,days:['2026-10-15','2026-10-16','2026-10-17']}}}}))
  await page.route('**/api/learning/progress',r=>r.fulfill({json:{progress:[]}}))
  await page.route('**/api/learning/enrollments',r=>r.fulfill({json:{enrollments:[]}}))
  await page.route('**/api/learning/courses',r=>r.fulfill({json:{courses:[]}}))
  await page.route('**/api/learning/garden',r=>r.fulfill({json:{garden:{coins:6,version:1}}}))
  await page.route('**/api/learning/badges',r=>r.fulfill({json:{badges:[]}}))
  await page.route('**/api/learning/streak-goal',r=>r.fulfill({json:{goal:{id:'goal-1',target:14,progress:5,completed:false,startDay:'2026-10-12'}}}))
  await page.goto('/profile')
  await expect(page.getByRole('heading',{name:'Hồ sơ của tôi'})).toBeVisible()
  await expect(page.getByRole('tab',{name:'Tổng quan'})).toHaveAttribute('aria-selected','true')
  await expect(page.getByRole('tab')).toHaveText(['Tổng quan','Việc học','Tủ đồ','Bộ sưu tập','Bạn bè'])
  await expect(page.getByRole('heading',{name:'Nhà thám hiểm dữ liệu'})).toBeVisible()
  await expect(page.getByRole('region',{name:'Thành tựu'})).toContainText('3/8 đã mở khóa')
  await expect(page.locator('.profile-level-tag + .profile-tier-link')).toContainText('Pro')
  await expect(page.locator('.profile-badge.is-earned')).toHaveCount(3)
  await page.locator('.profile-attendance-details > summary').click()
  await expect(page.getByRole('progressbar',{name:'Mục tiêu 14 ngày: 5/14'})).toHaveAttribute('value','5')
  await expect(page.locator('.profile-day.is-checked')).toHaveCount(3)
  await expect(page.locator('.profile-total')).toContainText('10 ngày')
  await page.getByRole('button',{name:'Chỉnh sửa hồ sơ',exact:true}).click()
  const gardenLink=page.getByRole('link',{name:/Khu vườn của bạn/})
  await expect(gardenLink).toBeVisible()
  await expect(gardenLink).toHaveAttribute('href','/garden')
  for(const width of [1280,390,360]){
    await page.setViewportSize({width,height:844})
    const title=await gardenLink.locator('.profile-garden-copy strong').boundingBox()
    const description=await gardenLink.locator('small').boundingBox()
    expect(title).not.toBeNull();expect(description).not.toBeNull()
    expect(description!.y).toBeGreaterThanOrEqual(title!.y+title!.height)
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
  }
  await gardenLink.screenshot({path:'/tmp/profile-garden-link-fixed.png'})
  await page.getByRole('tab',{name:'Tổng quan'}).click()
  await page.setViewportSize({width:1280,height:844})
  await page.screenshot({path:'/tmp/profile-desktop.png',fullPage:true})
  await page.setViewportSize({width:390,height:844})
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
  await page.screenshot({path:'/tmp/profile-mobile.png',fullPage:true})
  await page.getByRole('button',{name:'Tiếp tục học',exact:true}).click()
  await expect(page).toHaveURL(/\/profile#courses$/)
  await page.getByRole('button',{name:'Lịch học',exact:true}).click()
  await expect(page.locator('.learning-calendar')).toBeVisible()
})

test('anonymous profile asks for login',async({page})=>{
  await page.route('**/api/auth/session',r=>r.fulfill({json:{configured:true,user:null}}))
  await page.route('**/api/learning/courses',r=>r.fulfill({json:{courses:[]}}))
  await page.goto('/profile')
  await page.getByRole('button',{name:'Đăng nhập với Google'}).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await expect(page.locator('.profile-fire-number')).toHaveCount(0)
})

test('user edits display name, handles errors and sees saved name after reload',async({page})=>{
 let name='Google Name',fail=false
 await page.route('**/api/auth/session',r=>r.fulfill({json:{configured:true,user:{id:'rename',name,email:'rename@test.local',role:'guest'}}}))
 await page.route('**/api/learning/progress',r=>r.fulfill({json:{progress:[]}}))
 await page.route('**/api/learning/enrollments',r=>r.fulfill({json:{enrollments:[]}}))
 await page.route('**/api/learning/courses',r=>r.fulfill({json:{courses:[]}}))
 await page.route('**/api/notifications**',r=>r.fulfill({json:{items:[],unreadCount:0,total:0}}))
 await page.route('**/api/auth/profile',r=>{
  if(fail)return r.fulfill({status:503,json:{error:'Chưa lưu được. Vui lòng thử lại.'}})
  expect(r.request().method()).toBe('PATCH');name=r.request().postDataJSON().name.trim();return r.fulfill({json:{user:{id:'rename',name}}})
 })
 await page.setViewportSize({width:390,height:844});await page.goto('/profile')
 await page.getByRole('button',{name:'Chỉnh sửa hồ sơ',exact:true}).click()
 await page.getByRole('button',{name:'Đổi tên hiển thị'}).click()
 await expect(page.getByLabel('Tên hiển thị',{exact:true})).toHaveValue('Google Name')
 await page.getByLabel('Tên hiển thị',{exact:true}).fill('Nguyễn Thái')
 fail=true;await page.getByRole('button',{name:'Lưu tên',exact:true}).click()
 await expect(page.getByRole('alert')).toContainText('Chưa lưu được')
 await expect(page.getByLabel('Tên hiển thị',{exact:true})).toHaveValue('Nguyễn Thái')
 fail=false;await page.getByRole('button',{name:'Lưu tên',exact:true}).click()
 await expect(page.locator('.profile-identity h2')).toHaveText('Nguyễn Thái')
 await expect(page.locator('.auth-account-display-name')).toHaveText('Nguyễn Thái')
 await page.reload();await expect(page.locator('.profile-identity h2')).toHaveText('Nguyễn Thái')
 await page.getByRole('button',{name:'Đổi tên hiển thị'}).click()
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 await page.screenshot({path:'/tmp/profile-display-name-mobile.png',fullPage:true})
})

for(const avatar of ['missing','google','broken'] as const)test(`profile uses ${avatar} avatar and real XP`,async({page})=>{
 const image=avatar==='missing'?null:'https://avatar.example.test/photo.png'
 await page.route('**/api/**',r=>{const path=new URL(r.request().url()).pathname;let json:unknown={items:[],total:0,unreadCount:0}
  if(path==='/api/auth/session')json={configured:true,user:{id:'avatar-test',name:'Học viên',email:'avatar@example.test',role:'guest',image,attendance:{today:'2026-10-21',current:1,longest:1,total:1,days:['2026-10-21']}}}
  if(path==='/api/learning/progress')json={progress:[]};if(path==='/api/learning/courses')json={courses:[]};if(path==='/api/learning/enrollments')json={enrollments:[]};if(path==='/api/learning/badges')json={badges:[]};if(path==='/api/learning/garden')json={garden:{coins:0,version:1,xp:4170}};return r.fulfill({json})
 })
 if(image)await page.route(image,r=>avatar==='broken'?r.abort():r.fulfill({path:'public/images/profile/default-avatar-v1.png',contentType:'image/png'}))
 await page.goto('/profile')
 const picture=page.locator('.profile-avatar img')
 await expect(picture).toHaveAttribute('src',avatar==='google'?image!:'/images/profile/pineapple-simple-v2.png')
 await expect(page.locator('.profile-level-tag')).toContainText('Lv 12')
 await expect(page.locator('.profile-hero-progress')).toContainText('320 / 650 EXP')
 await expect(page.locator('.auth-account summary .auth-avatar img')).toHaveAttribute('src',avatar==='google'?image!:'/images/profile/default-avatar-v1.png')
 await page.setViewportSize({width:320,height:800});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
})

test('collection groups duplicate cards and wardrobe keeps separately acquired items',async({page})=>{
 const user={id:'inventory-test',name:'Học viên',email:'inventory@example.test',role:'plus'}
 const snapshot={
  collection:[
   {id:'starter',species:'data-starter-lime',starter:true},
   {id:'sql-card',species:'data-sql'},
   ...Array.from({length:30},(_,index)=>({id:`moon-${index}`,species:'dream-moon'})),
   {id:'oracle',species:'data-oracle'},
  ],
  products:[
   {id:'frame-green',name:'Khung xanh',kind:'frame'},
   {id:'bg-green',name:'Bìa xanh',kind:'background'},
  ],
  orders:['frame-green','bg-green','outfit-data-studio','outfit-data-headphones'].map(productId=>({productId})),
  unlockedOutfits:['outfit-set-sql-top','outfit-set-sql-bottom','outfit-set-sql-accessory'],
  companion:{cardId:'starter',outfits:{}},
 }
 await page.route('**/api/**',route=>route.fulfill({json:{items:[],courses:[],enrollments:[],progress:[]}}))
 await page.route('**/api/auth/session',route=>route.fulfill({json:{configured:true,user}}))
 await page.route('**/api/shop',route=>route.fulfill({json:snapshot}))
 await page.route('**/api/shop/equip',route=>{
  expect(route.request().postDataJSON()).toEqual({cardId:'starter',outfitSet:'data-sql'})
  return route.fulfill({json:{...snapshot,companion:{cardId:'starter',outfits:{starter:{top:'outfit-set-sql-top',bottom:'outfit-set-sql-bottom',accessory:'outfit-set-sql-accessory'}}}}})
 })
 await page.setViewportSize({width:390,height:844})
 await page.goto('/profile#collection')
 const collection=page.getByRole('region',{name:'Bộ sưu tập'})
 await expect(collection.getByRole('listitem').getByText('Kẻ ôm trăng ngủ',{exact:true})).toHaveCount(1)
 await expect(collection.getByText('×30',{exact:true})).toBeVisible()
 await expect(collection.getByRole('button',{name:'Thẻ thường · 32'})).toHaveAttribute('aria-pressed','true')
 const equipped=page.waitForRequest('**/api/shop/equip')
 await collection.getByRole('button',{name:/Trang bị bộ Dứa SQL/}).click()
 await equipped
 await expect(collection.getByRole('button',{name:'Đang mặc bộ Dứa SQL'})).toBeDisabled()
 await collection.getByRole('button',{name:'Secret · 1'}).click()
 await expect(collection.getByRole('listitem').getByText('Dứa Oracle',{exact:true})).toBeVisible()
 await page.getByRole('tab',{name:'Tủ đồ',exact:true}).click()
 const wardrobe=page.getByRole('region',{name:'Tủ đồ'})
 await expect(wardrobe.getByRole('heading',{level:3})).toHaveText(['Ảnh bìa','Khung avatar','Áo quần','Phụ kiện'])
 await expect(wardrobe.getByText('Áo Khoác Studio',{exact:true})).toBeVisible()
 await expect(wardrobe.getByText('Tai Nghe Studio',{exact:true})).toBeVisible()
 await expect(wardrobe.getByText('Áo SQL',{exact:true})).toHaveCount(0)
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
})
