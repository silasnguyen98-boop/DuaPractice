import {test,expect} from '@playwright/test'

for(const tab of ['pending','enrollments']) test(`admin confirms deletion in ${tab}, handles errors and cancel`,async({page})=>{
  const course='classes/binh-dan-hoc-data'
  const rows=[{id:'learner',name:'Minh Anh',email:'learner@test.local',role:'guest',course,courseTitle:'Bình Dân học Data',status:'pending',enrolledAt:1,lastStudiedAt:null,completedLessons:0}]
  let calls=0
  await page.route('**/api/auth/session',r=>r.fulfill({json:{configured:true,user:{id:'admin',name:'Admin',email:'admin@test.local',role:'admin'}}}))
  await page.route('**/api/learning/courses',r=>r.fulfill({json:{courses:[]}}))
  await page.route('**/api/learning/enrollments',r=>r.fulfill({json:{enrollments:[]}}))
  await page.route('**/api/learning/progress',r=>r.fulfill({json:{progress:[]}}))
  await page.route('**/api/notifications**',r=>r.fulfill({json:{items:[],total:0,unreadCount:0}}))
  await page.route('**/api/admin/overview',r=>r.fulfill({json:{counts:{admin:1,guest:1},summary:{pending:rows.length}}}))
  await page.route('**/api/admin/pending-enrollments?**',r=>r.fulfill({json:{requests:rows,total:rows.length,page:1,pageSize:50,courses:[{id:course,title:'Bình Dân học Data',kind:'Học theo lớp',pending:rows.length}]}}))
  await page.route('**/api/admin/enrollments?**',r=>r.fulfill({json:{learners:rows,total:rows.length,page:1,pageSize:50,course,courses:[{id:course,title:'Bình Dân học Data',kind:'Học theo lớp',count:rows.length,pending:rows.length,approved:0}]}}))
  await page.route('**/api/admin/enrollments',r=>{
    expect(r.request().method()).toBe('DELETE')
    expect(r.request().postDataJSON()).toEqual({course,userId:'learner'})
    calls++
    if(calls===1) return r.fulfill({status:500,json:{error:'Retry'}})
    rows.splice(0)
    return r.fulfill({json:{ok:true}})
  })
  await page.setViewportSize({width:390,height:844})
  await page.goto(`/admin?tab=${tab}`)
  const button=page.getByRole('button',{name:/^Xóa ghi danh learner@test.local/})
  await expect(button).toBeVisible()
  page.once('dialog',dialog=>dialog.dismiss())
  await button.click()
  expect(calls).toBe(0)
  page.once('dialog',async dialog=>{expect(dialog.message()).toContain('Bình Dân học Data');await dialog.accept()})
  await button.click()
  await expect(page.getByRole('alert')).toContainText('Chưa lưu được')
  await expect(button).toBeVisible()
  page.once('dialog',dialog=>dialog.accept())
  await button.click()
  await expect(button).toHaveCount(0)
  await expect(page.getByRole('status')).toContainText('Đã xóa ghi danh')
  expect(calls).toBe(2)
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
})
