import {test, expect} from '@playwright/test'

for (const width of [1440, 390]) test(`enrollment workspace supports course search and roster actions at ${width}px`, async ({page}) => {
  const learners = [
    {zaloPhone:'0912345678', id:'a', name:'Minh Anh', email:'minhanh@example.test', role:'student', status:'approved', enrolledAt:1792110000000, lastStudiedAt:1792113000000, completedLessons:12},
    {id:'b', name:'Hà Linh', email:'halinh@example.test', role:'guest', status:'pending', enrolledAt:1792110000000, lastStudiedAt:null, completedLessons:0},
    {id:'c', name:'Tuấn Anh', email:'tuananh@example.test', role:'guest', status:'rejected', enrolledAt:1792110000000, lastStudiedAt:null, completedLessons:0},
  ]
  await page.route('**/api/auth/session', r => r.fulfill({json:{configured:true, user:{id:'admin', name:'Admin', email:'admin@example.test', role:'admin'}}}))
  await page.route('**/api/learning/progress', r => r.fulfill({json:{progress:[]}}))
  await page.route('**/api/learning/enrollments', r => r.fulfill({json:{enrollments:[]}}))
  await page.route('**/api/learning/courses', r => r.fulfill({json:{courses:[]}}))
  await page.route('**/api/admin/overview', r => r.fulfill({json:{counts:{admin:1, guest:2, student:1}}}))
  await page.route('**/api/admin/enrollments?**', r => {
    const params = new URL(r.request().url()).searchParams
    const course = params.get('course') || 'theory/python-data-analyst'
    const search = params.get('search') || '', status = params.get('status') || 'all'
    const matches = course === 'theory/python-data-analyst' ? learners.filter(row => (!search || row.name.includes(search) || row.email.includes(search)) && (status === 'all' || row.status === status)) : []
    return r.fulfill({json:{courses:[{id:'theory/python-data-analyst', title:'Python cho Data Analyst (Cơ bản)', kind:'Lý thuyết', count:3, approved:learners.filter(row => row.status === 'approved').length, pending:learners.filter(row => row.status === 'pending').length}, {id:'practice/sql', title:'SQL Cơ bản', kind:'Thực hành', count:0, approved:0, pending:0}], course, learners:matches, total:matches.length, pageSize:50}})
  })
  await page.route('**/api/admin/enrollments', r => {
    const body = r.request().postDataJSON()
    expect(body.course).toBe('theory/python-data-analyst')
    learners.find(row => row.id === body.userId)!.status = body.status
    return r.fulfill({json:{ok:true}})
  })
  await page.setViewportSize({width, height:1000})
  await page.goto('/admin?tab=enrollments&view=access')
  await expect(page.locator('.enrollment-learner-table tbody tr')).toHaveCount(3)
  await expect(page.getByRole('link',{name:'0912345678',exact:true})).toHaveAttribute('href','tel:0912345678')
  await page.screenshot({path:`/tmp/admin-enrollment-redesign-${width}.png`, fullPage:true})
  await page.getByLabel('Tìm lớp ghi danh').fill('Python')
  await expect(page.getByRole('navigation', {name:'Danh sách lớp và số người ghi danh'}).getByRole('button')).toHaveCount(1)
  await page.getByLabel('Tìm lớp ghi danh').fill('không tồn tại')
  await expect(page.getByText('Không tìm thấy lớp phù hợp.')).toBeVisible()
  await page.getByLabel('Tìm lớp ghi danh').fill('')
  await page.getByRole('navigation', {name:'Danh sách lớp và số người ghi danh'}).getByRole('button', {name:/SQL Cơ bản/}).click()
  await expect(page.getByText('Lớp chưa có người ghi danh.')).toBeVisible()
  await page.getByRole('navigation', {name:'Danh sách lớp và số người ghi danh'}).getByRole('button', {name:/Python cho Data Analyst/}).click()
  await page.getByLabel('Tìm người ghi danh').fill('Minh')
  await page.getByRole('button', {name:'Tìm kiếm', exact:true}).click()
  await expect(page.locator('.enrollment-learner-table tbody tr')).toHaveCount(1)
  await expect(page.locator('.enrollment-learner-table')).toContainText('Minh Anh')
  await page.getByLabel('Tìm người ghi danh').fill('')
  await page.getByRole('button', {name:'Tìm kiếm', exact:true}).click()
  await page.getByLabel('Lọc trạng thái ghi danh').selectOption('pending')
  await expect(page.locator('.enrollment-learner-table tbody tr')).toHaveCount(1)
  await page.getByRole('button', {name:'Duyệt halinh@example.test', exact:true}).click()
  await expect(page.getByText('Không có người học ở trạng thái này.')).toBeVisible()
  await page.getByLabel('Lọc trạng thái ghi danh').selectOption('approved')
  await expect(page.locator('.enrollment-learner-table tbody tr')).toHaveCount(2)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})
