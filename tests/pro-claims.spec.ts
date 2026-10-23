import {test,expect} from '@playwright/test'
const token='0123456789abcdefghijklmnopqrstuv'
for(const width of [1440,390])test(`admin publishes invitation; recipient claims with code; admin approves at ${width}px`,async({page})=>{
 let role='admin',campaign:null|{id:string;token:string;title:string;tier:string;durationMonths:number;quantity:number;referralRequired:boolean;referralCode:string;reserved:number;status:string}=null,claim:null|{id:string;status:string;requestedAt:number}=null
 await page.setViewportSize({width,height:900})
 await page.route('**/api/**',r=>{
  const path=new URL(r.request().url()).pathname,method=r.request().method()
  let json:unknown={items:[],entries:[],unreadCount:0,total:0},status=200
  if(path==='/api/auth/session')json={configured:true,user:{id:role==='admin'?'admin':'learner',email:role==='admin'?'admin@example.test':'learner@example.test',name:role==='admin'?'Admin':'Người nhận',role,image:null}}
  if(path==='/api/learning/courses')json={courses:[]}
  if(path==='/api/learning/enrollments')json={enrollments:[]}
  if(path==='/api/learning/progress')json={progress:[]}
  if(path==='/api/pro-program/stats')json={participantMilestone:20}
  if(path==='/api/admin/pro-claims')json={claims:[],total:0,pageSize:50}
  if(path==='/api/admin/overview')json={counts:{guest:1,admin:1},summary:{proClaimsPending:claim?.status==='pending'?1:0}}
  if(path==='/api/admin/gift-campaigns'){
   if(method==='POST'){
    expect(r.request().postDataJSON()).toEqual({title:'Quà riêng DA07',tier:'pro',durationMonths:12,quantity:1,referralCode:'DA07'})
    campaign={id:'campaign',token,title:'Quà riêng DA07',tier:'pro',durationMonths:12,quantity:1,referralRequired:true,referralCode:'DA07',reserved:0,status:'draft'};status=201;json={campaign}
   }else json={campaigns:campaign?[campaign]:[],total:campaign?1:0,pageSize:20}
  }
  if(path==='/api/admin/gift-campaigns/campaign'){expect(method).toBe('PATCH');campaign!.status=r.request().postDataJSON().status;json={campaign}}
  if(path===`/api/gift-campaigns/${token}`){
   if(!campaign){status=404;json={error:'Link không tồn tại.'}}else if(campaign.status==='draft'&&role!=='admin'){status=409;json={error:'Link này chưa được xuất bản.'}}
   else if(method==='POST'){
    if(r.request().postDataJSON().referralCode!=='DA07'){status=400;json={error:'Mã giới thiệu không đúng.'}}
    else {claim={id:'gift-claim',status:'pending',requestedAt:Date.now()};campaign.reserved=1;json={claim}}
   }else json={campaign:{...campaign,remaining:campaign.quantity-campaign.reserved},claim}
  }
  if(path==='/api/admin/gift-claims')json={claims:claim?.status==='pending'?[{...claim,name:'Người nhận',email:'learner@example.test',title:'Quà riêng DA07',tier:'pro',durationMonths:12,disabled:0}]:[],total:claim?.status==='pending'?1:0,pageSize:50}
  if(path==='/api/admin/gift-claims/gift-claim'){expect(method).toBe('PATCH');expect(r.request().postDataJSON()).toEqual({status:'approved',requestedAt:claim?.requestedAt});claim!.status='approved';json={claim}}
  return r.fulfill({status,json})
 })
 await page.goto('/admin?tab=pro-claims')
 await page.getByLabel('Tên chương trình').fill('Quà riêng DA07')
 await page.getByLabel('Số lượng nhận').fill('1')
 await page.getByRole('textbox',{name:/^Mã giới thiệu/}).fill('DA07')
 await page.getByRole('button',{name:'Tạo link nháp',exact:true}).click()
 await expect(page.getByText('Bản nháp',{exact:true})).toBeVisible()
 await expect(page.getByRole('textbox',{name:'Mã giới thiệu Quà riêng DA07',exact:true})).toHaveValue('DA07')
 await expect(page.getByRole('button',{name:'Sao chép link',exact:true})).toBeDisabled()
 await expect(page.getByRole('textbox',{name:'Link Quà riêng DA07',exact:true})).toHaveValue(`http://127.0.0.1:4173/claim/${token}`)
 await page.getByRole('button',{name:'Xuất bản',exact:true}).click()
 await expect(page.getByText('Đang nhận',{exact:true})).toBeVisible()
 await page.screenshot({path:`/tmp/gift-links-admin-${width}.png`,fullPage:true})
 role='guest';await page.goto('/upgrade')
 await expect(page.getByRole('heading',{name:'Quyền lợi EduLab Free, Plus và Pro'})).toBeVisible()
 await expect(page.getByLabel('Tên hoặc mã lớp đã học')).toHaveCount(0)
 await expect(page.getByRole('button',{name:'Nhận Pro 1 năm',exact:true})).toHaveCount(0)
 await page.goto(`/claim/${token}`)
 await expect(page).toHaveURL(new RegExp(`/claim/${token}$`))
 await expect(page.getByRole('heading',{name:'Quà riêng DA07',exact:true})).toBeVisible()
 await expect(page.locator('meta[name=robots]')).toHaveAttribute('content','noindex, nofollow')
 await expect(page.locator('.gift-full-benefits li')).toHaveCount(14)
 await expect(page.locator('.gift-benefit-conditions')).toContainText('duyệt ghi danh')
 if(width>1000)expect((await page.locator('.gift-experience').boundingBox())!.width).toBeGreaterThan(1000)
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 await page.getByLabel('Mã giới thiệu',{exact:true}).fill('wrong')
 await page.getByRole('button',{name:'Nhận quà Pro',exact:true}).click()
 await expect(page.getByRole('alert')).toContainText('Mã giới thiệu không đúng.')
 await page.getByLabel('Mã giới thiệu',{exact:true}).fill('DA07')
 await page.screenshot({path:`/tmp/gift-link-recipient-${width}.png`,fullPage:true})
 await page.getByRole('button',{name:'Nhận quà Pro',exact:true}).click()
 await expect(page.getByRole('status')).toContainText('Chờ admin duyệt')
 await page.reload();await expect(page.getByRole('status')).toContainText('Chờ admin duyệt')
 role='admin';await page.goto('/admin?tab=pro-claims')
 await expect(page.locator('.gift-queue')).toContainText('learner@example.test')
 await page.getByRole('button',{name:'Duyệt lên Pro',exact:true}).click()
 await expect(page.locator('.admin-gift-workspace > .admin-notice')).toContainText('Đã duyệt gói Pro')
 await expect(page.getByRole('button',{name:'Duyệt lên Pro',exact:true})).toHaveCount(0)
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
})
