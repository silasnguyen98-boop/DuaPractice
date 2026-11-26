import {test,expect,type Page} from '@playwright/test'
async function setup(page:Page){
 let items=[{userId:'one',name:'Minh Anh',email:'minhanh@example.test',phone:'0912345678',course:'classes/binh-dan-hoc-data-2026-11',courseTitle:'Lớp DA09 · Tháng 11/2026',kind:'Học theo lớp',enrolledAt:Date.now(),status:'new',accessStatus:'pending',paidVnd:null,note:'Muốn thực hành phân tích dữ liệu bán hàng.',availability:'Rảnh buổi tối',referral:'REF-1234',version:0},{userId:'two',name:'Hà Linh',email:'halinh@example.test',phone:null,course:'theory/sql',courseTitle:'SQL cho Data Analyst',kind:'Lý thuyết',enrolledAt:Date.now()-86400000,status:'contacted',accessStatus:'approved',paidVnd:3500000,note:'Đã tư vấn lịch học.',availability:null,referral:null,version:0}]
 const writes:object[]=[];let fail=false
 await page.route('**/api/**',async route=>{
  const url=new URL(route.request().url()),path=url.pathname
  if(path==='/api/auth/session')return route.fulfill({json:{configured:true,user:{id:'admin',name:'Admin',email:'admin@example.test',role:'admin'}}})
  if(path==='/api/admin/overview')return route.fulfill({json:{counts:{admin:1},summary:{courses:2,pending:1},popular:[],recent:[]}})
  if(path==='/api/admin/registrations'){
   if(route.request().method()==='PATCH'){
    const body=route.request().postDataJSON();writes.push(body)
    if(fail)return route.fulfill({status:409,json:{error:'Đăng ký vừa được người khác cập nhật. Hãy tải lại trước khi lưu.'}})
    items=items.map(item=>item.userId===body.userId?{...item,...body,version:item.version+1}:item)
    return route.fulfill({json:{ok:true}})
   }
   const params=url.searchParams,course=params.get('course'),status=params.get('status'),search=params.get('search')||'',category=params.get('category')
   const filtered=items.filter(item=>(!course||item.course===course)&&(!status||item.status===status)&&(!search||(item.name+item.email+(item.phone||'')).includes(search)))
   return route.fulfill({json:{courses:[{id:items[0].course,title:items[0].courseTitle},{id:items[1].course,title:items[1].courseTitle}],items:filtered.filter(item=>category!=='online'||item.course.startsWith('classes/')),total:category==='online'?filtered.filter(item=>item.course.startsWith('classes/')).length:filtered.length,pageSize:25,summary:{total:filtered.length,online:filtered.filter(item=>item.course.startsWith('classes/')).length}}})
  }
  return route.fulfill({json:{items:[],progress:[],enrollments:[],courses:[],requests:[],total:0,pageSize:25}})
 })
 return {writes,setFail:(value:boolean)=>{fail=value}}
}
for(const width of [1440,390])test(`registrations are grouped, filterable and editable at ${width}px`,async({page})=>{
 const state=await setup(page);await page.setViewportSize({width,height:1000});await page.goto('/admin?tab=enrollments')
 const nav=page.getByRole('navigation',{name:'Chức năng quản trị'})
 await expect(nav.getByRole('link',{name:/^Đăng ký(?: \d+)?$/})).toHaveCount(1)
 await expect(nav.getByRole('link',{name:'Chờ duyệt',exact:true})).toHaveCount(0)
 await expect(nav.getByRole('link').first()).toHaveText('Tổng quan')
 await expect(page.locator('.registration-table tbody tr')).toHaveCount(2)
 await expect(page.getByText('Chưa ghi nhận',{exact:true})).toBeVisible()
 await page.screenshot({path:`/tmp/admin-registrations-${width}.png`,fullPage:true})
 await page.getByRole('button',{name:'Online có phí',exact:false}).click();await expect(page.locator('.registration-table tbody tr')).toHaveCount(1)
 await page.getByLabel('Lọc trạng thái xử lý',{exact:true}).selectOption('paid');await expect(page.getByText('Chưa có đăng ký phù hợp')).toBeVisible()
 await page.getByLabel('Lọc trạng thái xử lý',{exact:true}).selectOption('')
 const request=page.waitForRequest(r=>r.url().includes('/api/admin/registrations?')&&new URL(r.url()).searchParams.has('from'))
 await page.getByRole('button',{name:'Hôm nay',exact:true}).click();const req=await request;expect(new URL(req.url()).searchParams.get('from')).toMatch(/^\d{4}-\d{2}-\d{2}$/)
 await page.getByRole('button',{name:'Tùy chọn',exact:true}).click();await expect(page.getByLabel('Từ ngày',{exact:true})).toBeVisible()
 await page.getByRole('button',{name:'Tất cả',exact:true}).click()
 await page.getByRole('button',{name:/Xem chi tiết đăng ký của Minh Anh/}).click()
 const dialog=page.locator('.registration-dialog');await expect(dialog).toBeVisible()
 await dialog.getByLabel('Ghi chú nội bộ',{exact:true}).fill('Đã nhận chuyển khoản và xác nhận lịch học.')
 await dialog.getByLabel('Trạng thái xử lý',{exact:true}).selectOption('paid')
 await dialog.getByLabel('Số tiền đã thanh toán (VNĐ)',{exact:true}).fill('3500000')
 await dialog.getByRole('button',{name:'Lưu thay đổi',exact:true}).click();await expect(dialog).toBeHidden()
 expect(state.writes).toContainEqual(expect.objectContaining({userId:'one',status:'paid',paidVnd:3500000,note:'Đã nhận chuyển khoản và xác nhận lịch học.',version:0}))
 await expect(page.locator('.registration-status').first()).toHaveValue('paid')
 await expect(page.locator('.registration-access').first()).toHaveText('Chờ duyệt')
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true)
 await page.locator('.registration-status').first().selectOption('onboarded');await expect(page.locator('.registration-status').first()).toHaveValue('onboarded')
})
test('failed detail save retains the note and does not close the editor',async({page})=>{
 const state=await setup(page);await page.goto('/admin?tab=enrollments');state.setFail(true)
 await page.getByRole('button',{name:/Xem chi tiết đăng ký của Minh Anh/}).click()
 const dialog=page.locator('.registration-dialog');await dialog.getByLabel('Ghi chú nội bộ',{exact:true}).fill('Ghi chú chưa lưu')
 await dialog.getByRole('button',{name:'Lưu thay đổi',exact:true}).click()
 await expect(dialog.getByRole('alert')).toContainText('vừa được người khác cập nhật');await expect(dialog.getByLabel('Ghi chú nội bộ',{exact:true})).toHaveValue('Ghi chú chưa lưu')
 await page.keyboard.press('Escape');await expect(dialog).toBeHidden()
})
