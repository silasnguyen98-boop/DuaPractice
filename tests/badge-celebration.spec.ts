import {test,expect} from '@playwright/test'
test('earned badges stay in notifications without opening a celebration',async({page})=>{
 let badgeRequests=0
 await page.route('**/api/**',r=>{
  const path=new URL(r.request().url()).pathname
  if(path==='/api/learning/badges'){badgeRequests++;return r.fulfill({json:{badges:[{id:'first-day',name:'Khởi đầu mới',detail:'Điểm danh ngày đầu tiên'}]}})}
  if(path==='/api/auth/session')return r.fulfill({json:{configured:true,user:{id:'badge-test',name:'Minh',email:'badge@test.local',role:'student',attendance:{today:'2026-11-04',current:1,longest:1,total:1,days:['2026-11-04']}}}})
  if(path==='/api/learning/home')return r.fulfill({json:{progress:[],xp:0,completedCourses:0,quizzes:{completed:0,total:0,active:0},daily:{complete:0,total:7,missions:[]}}})
  if(path==='/api/notifications')return r.fulfill({json:{items:[{id:'badge',title:'Huy hiệu mới: Khởi đầu mới',body:'Điểm danh ngày đầu tiên',link:'/profile',ctaLabel:'Xem huy hiệu',publishedAt:Date.now()}],total:1,unreadCount:1,page:1,pageSize:20}})
  return r.fulfill({json:{progress:[],enrollments:[],courses:[],items:[]}})
 })
 await page.goto('/')
 await expect(page.getByRole('heading',{level:1})).toBeVisible()
 await expect(page.getByRole('dialog',{name:'Bạn làm được rồi!'})).toHaveCount(0)
 await page.getByRole('button',{name:'Thông báo, 1 chưa đọc'}).click()
 await expect(page.getByText('Huy hiệu mới: Khởi đầu mới',{exact:true})).toBeVisible()
 await expect(page.getByRole('link',{name:'Xem huy hiệu',exact:true})).toHaveAttribute('href','/profile#badges')
 await page.getByRole('link',{name:'Xem huy hiệu',exact:true}).click()
 await expect(page.getByRole('tab',{name:'Tổng quan',exact:true})).toHaveAttribute('aria-selected','true')
 await expect(page.getByRole('region',{name:'Thành tựu'})).toBeFocused()
 await expect(page.locator('.profile-badge.is-earned')).toHaveCount(1)
 expect(badgeRequests).toBe(0)
})
