import {test,expect} from '@playwright/test'
import type {NotificationItem} from '../src/notificationModel'

for(const [width,signedIn] of [[1440,true],[390,false]] as const) test(`admin sends notifications and ${signedIn?'account':'visitor'} reads them at ${width}px`,async({page})=>{
  test.setTimeout(60000)
  await page.route('**/api/community/posts?**',r=>r.fulfill({json:{items:[],total:0,page:1,pageSize:20}}))
  let user: {id:string;name:string;email:string;role:string}|null={id:'admin',name:'Admin',email:'admin@example.test',role:'admin'}
  const items:NotificationItem[]=[], reads=new Map<string,number>(), views=new Set<string>()
  let clock=0,failPublish=true
  await page.route('**/api/auth/session',r=>r.fulfill({json:{configured:true,user}}))
  await page.route('**/api/learning/progress',r=>r.fulfill({json:{progress:[]}}))
  await page.route('**/api/learning/courses',r=>r.fulfill({json:{courses:[]}}))
  await page.route('**/api/learning/enrollments',r=>r.fulfill({json:{enrollments:[]}}))
  await page.route('**/api/admin/overview',r=>r.fulfill({json:{counts:{admin:1,guest:1}}}))
  await page.route(/\/api\/(admin\/)?notifications(?:[/?].*)?$/,r=>{
    const url=new URL(r.request().url()),path=url.pathname,method=r.request().method(),admin=path.includes('/admin/')
    if(method==='GET'){
      const through=user?reads.get(user.id)??0:Number(url.searchParams.get('seenAt')||0)
      const isRead=(item:NotificationItem)=>item.publishedAt!==null&&(item.publishedAt<=through||!!user&&views.has(`${user.id}:${item.id}`))
      const visible=(admin?items:items.filter(item=>item.publishedAt!==null)).filter(item=>admin||url.searchParams.get('filter')!=='unread'||!isRead(item))
      const page=Number(url.searchParams.get('page')||1)
      return r.fulfill({json:{items:visible.slice((page-1)*20,page*20).map(item=>({...item,read:isRead(item)})),total:visible.length,page,pageSize:20,unreadCount:items.filter(item=>item.publishedAt!==null&&!isRead(item)).length,latestPublishedAt:clock}})
    }
    if(path.endsWith('/view')) {const item=items.find(item=>item.id===path.split('/').at(-2));if(item){item.readCount=1;views.add(`${user!.id}:${item.id}`)};return r.fulfill({json:{ok:true}})}
    if(path==='/api/notifications/read') {reads.set(user!.id,clock);return r.fulfill({json:{readThrough:clock}})}
    if(path.endsWith('/publish')){
      if(failPublish){failPublish=false;return r.fulfill({status:500,json:{error:'Chưa gửi được thông báo. Vui lòng thử lại.'}})}
      const item=items.find(item=>item.id===path.split('/').at(-2))!
      if(item.publishedAt===null)item.publishedAt=clock=Math.max(clock+1,Date.now())
      return r.fulfill({json:{ok:true,publishedAt:item.publishedAt}})
    }
    if(method==='DELETE') {items.splice(items.findIndex(item=>item.id===path.split('/').at(-1)),1);return r.fulfill({json:{ok:true}})}
    const body=r.request().postDataJSON(),id=method==='POST'?`note-${items.length+1}`:path.split('/').at(-1)!
    const existing=items.find(item=>item.id===id)
    if(existing)Object.assign(existing,body)
    else items.push({...body,id,publishedAt:null,createdAt:1,updatedAt:1,read:false})
    return r.fulfill({status:method==='POST'?201:200,json:{ok:true,id}})
  })
  await page.setViewportSize({width,height:1000})
  await page.goto('/admin?tab=notifications')
  const editor=page.getByRole('form',{name:'Soạn thông báo'})
  await expect(editor.getByLabel('Người nhận thông báo').locator('option')).toHaveText(['Tất cả','Free','VIP','Pro','Admin'])
  await editor.getByLabel('Người nhận thông báo').selectOption('vip')
  await expect(editor).toContainText('Nhóm VIP sẽ nhận thông báo')
  await editor.getByLabel('Người nhận thông báo').selectOption('all')
  await editor.getByLabel('Tiêu đề thông báo').fill('Bài học mới đã sẵn sàng')
  await editor.getByLabel('Nội dung thông báo').fill('Khám phá tài nguyên mới.\nChúc bạn học tốt!')
  await editor.getByLabel('Nội dung nút CTA').fill('Khám phá tài nguyên')
  await editor.getByLabel('Liên kết xem thêm (tùy chọn)').fill('https://duaedu.net/resources')
  await editor.getByRole('button',{name:'Lưu bản nháp',exact:true}).click()
  await expect(page.locator('.admin-notice')).toContainText('Chưa gửi')
  await page.getByRole('button',{name:'Thông báo',exact:true}).click()
  await expect(page.getByRole('dialog',{name:'Thông báo'})).toContainText('Chưa có thông báo nào.')
  await page.getByRole('button',{name:'Đóng thông báo'}).click()
  await editor.getByRole('button',{name:'Gửi cho mọi người'}).click()
  await expect(page.locator('.notification-admin [role=alert]')).toContainText('Bản nháp đã được lưu')
  expect(items).toHaveLength(1);expect(items[0].publishedAt).toBeNull();expect(items[0].audience).toBe('all')
  await editor.getByRole('button',{name:'Gửi cho mọi người'}).click()
  await expect(page.locator('.admin-notice')).toHaveText('Đã gửi thông báo cho mọi người.')
  await expect(page.locator('.notification-admin-list')).toContainText('Đã gửi')
  await expect(page.locator('.notification-badge')).toHaveText('1')
  expect(items).toHaveLength(1)
  await page.screenshot({path:`/tmp/dua-admin-notifications-${width}.png`,fullPage:true})

  user=signedIn?{id:'learner',name:'An',email:'an@example.test',role:'guest'}:null
  await page.goto('/community')
  await page.locator('.notification-trigger').click()
  const panel=page.getByRole('dialog',{name:'Thông báo'})
  await expect(panel).toContainText('Bài học mới đã sẵn sàng')
  if(signedIn) await expect.poll(()=>items[0].readCount).toBe(1)
  await expect(panel).toContainText('Khám phá tài nguyên mới.')
  await expect(panel.getByRole('link',{name:'Khám phá tài nguyên'})).toHaveAttribute('href','https://duaedu.net/resources')
  if(signedIn){
    await expect(page.locator('.notification-badge')).toHaveCount(0)
    await panel.getByRole('tab',{name:'Chưa đọc (0)'}).click()
  }else{
    await panel.getByRole('tab',{name:'Chưa đọc (1)'}).click()
    await panel.getByRole('button',{name:'Đánh dấu tất cả đã đọc'}).click()
  }
  await expect(panel).toContainText('Bạn đã đọc hết thông báo.')
  await panel.getByRole('tab',{name:'Tất cả',exact:true}).click()
  await panel.getByRole('button',{name:'Xem lịch sử thông báo'}).click()
  await expect(panel.getByRole('heading',{name:'Lịch sử thông báo'})).toBeVisible()
  await panel.getByRole('button',{name:'Quay lại thông báo'}).click()
  await expect(page.locator('.notification-badge')).toHaveCount(0)
  await page.reload()
  await page.locator('.notification-trigger').click()
  await expect(panel.locator('.notification-item')).toHaveCount(1)
  await expect(page.locator('.notification-badge')).toHaveCount(0)
  items.push({id:'next',title:'Thông báo tiếp theo',body:'Nội dung tiếp theo',link:'',publishedAt:++clock,createdAt:2,updatedAt:2,read:false})
  await page.evaluate(()=>window.dispatchEvent(new Event('focus')))
  await expect(page.locator('.notification-badge')).toHaveText('1')
  await expect(panel).toContainText('Thông báo tiếp theo')
  await page.screenshot({path:`/tmp/dua-notification-bell-${width}.png`,fullPage:true})
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
  await page.keyboard.press('Escape')
  await expect(panel).toHaveCount(0)
  await expect(page.locator('.notification-trigger')).toBeFocused()
  user={id:'admin',name:'Admin',email:'admin@example.test',role:'admin'}
  await page.goto('/admin?tab=notifications')
  await page.getByRole('navigation',{name:'Danh sách thông báo'}).getByRole('button',{name:/Bài học mới đã sẵn sàng/}).click()
  await editor.getByLabel('Nội dung thông báo').fill('Nội dung được chỉnh sửa sau khi gửi.')
  await editor.getByRole('button',{name:'Lưu thay đổi',exact:true}).click()
  await expect(page.locator('.admin-notice')).toHaveText('Đã lưu thay đổi thông báo.')
  expect(items).toHaveLength(2)
  await editor.getByRole('button',{name:'Xóa thông báo',exact:true}).click()
  await expect(editor.getByRole('button',{name:'Xác nhận xóa'})).toBeVisible()
  expect(items).toHaveLength(2)
  await editor.getByRole('button',{name:'Xác nhận xóa'}).click()
  await expect(page.locator('.admin-notice')).toHaveText('Đã xóa thông báo.')
  await expect(page.getByRole('navigation',{name:'Danh sách thông báo'}).getByRole('button')).toHaveCount(1)
})
