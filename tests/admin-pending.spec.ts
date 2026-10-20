import {test, expect} from '@playwright/test'

for (const width of [1440, 390]) test(`admin reviews requests across courses at ${width}px`, async ({page}) => {
  const requests = [
    {id:'learner', name:'An', email:'an@example.test', zaloPhone:'0912345678', course:'theory/sql', courseTitle:'SQL cơ bản', enrolledAt:1},
    {id:'learner', name:'An', email:'an@example.test', course:'theory/python', courseTitle:'Python cơ bản', enrolledAt:2},
  ]
  let fail = true
  await page.route('**/api/auth/session', r => r.fulfill({json:{configured:true, user:{id:'admin', name:'Admin', email:'admin@example.test', role:'admin'}}}))
  await page.route('**/api/learning/progress', r => r.fulfill({json:{progress:[]}}))
  await page.route('**/api/learning/enrollments', r => r.fulfill({json:{enrollments:[]}}))
  await page.route('**/api/learning/courses', r => r.fulfill({json:{courses:[]}}))
  await page.route('**/api/admin/overview', r => r.fulfill({json:{counts:{admin:1, guest:1}, summary:{courses:2, pending:requests.length}}}))
  await page.route('**/api/admin/pending-enrollments?**', r => {
    const params = new URL(r.request().url()).searchParams
    const search = params.get('search') || ''
    const course = params.get('course') || ''
    const matches = requests.filter(row => (!course || row.course === course) && (row.email.includes(search) || row.name.includes(search)))
    const courses = [{id:'theory/sql', title:'SQL cơ bản', kind:'Lý thuyết'}, {id:'theory/python', title:'Python cơ bản', kind:'Lý thuyết'}].map(item => ({...item, pending:requests.filter(row => row.course === item.id).length})).filter(item => item.pending > 0 || item.id === course)
    return r.fulfill({json:{courses, requests:matches, total:matches.length, page:1, pageSize:50}})
  })
  await page.route('**/api/admin/enrollments', r => {
    if (fail) { fail = false; return r.fulfill({status:500, json:{error:'Retry'}}) }
    const body = r.request().postDataJSON()
    const index = requests.findIndex(row => row.id === body.userId && row.course === body.course)
    expect(index).toBeGreaterThanOrEqual(0)
    requests.splice(index, 1)
    return r.fulfill({json:{ok:true}})
  })
  await page.setViewportSize({width, height:1000})
  await page.goto('/admin')
  await page.getByRole('link', {name:'2 yêu cầu chờ duyệt'}).click()
  await expect(page.locator('main h1')).toHaveText('Chờ duyệt')
  const queue = page.getByRole('region', {name:'Yêu cầu chờ duyệt'})
  await expect(queue.locator('tbody tr')).toHaveCount(2)
  await expect(queue).toContainText('SQL cơ bản')
  await expect(queue.getByRole('link',{name:'0912345678',exact:true})).toHaveAttribute('href','tel:0912345678')
  await expect(queue).toContainText('Python cơ bản')
  await page.getByLabel('Tìm người chờ duyệt').fill('unknown')
  await queue.getByRole('button', {name:'Tìm kiếm', exact:true}).click()
  await expect(queue).toContainText('Không tìm thấy yêu cầu chờ duyệt phù hợp.')
  await page.getByLabel('Tìm người chờ duyệt').fill('an@example.test')
  await queue.getByRole('button', {name:'Tìm kiếm', exact:true}).click()
  const filter = page.getByRole('combobox', {name:'Lọc lớp chờ duyệt'})
  await expect(filter.locator('option[value="theory/sql"]')).toContainText('1 chờ duyệt')
  await filter.selectOption('theory/sql')
  await expect(queue.locator('tbody tr')).toHaveCount(1)
  await expect(queue.locator('tbody')).not.toContainText('Python cơ bản')
  const approve = queue.getByRole('button', {name:'Duyệt an@example.test · SQL cơ bản', exact:true})
  await approve.click()
  await expect(queue.getByRole('alert')).toContainText('Chưa lưu được')
  await expect(queue.locator('tbody tr')).toHaveCount(1)
  await approve.click()
  await expect(queue.locator('tbody tr')).toHaveCount(0)
  await expect(filter).toHaveValue('theory/sql')
  await expect(filter.locator('option[value="theory/sql"]')).toContainText('0 chờ duyệt')
  await filter.selectOption('theory/python')
  await expect(queue.locator('tbody')).toContainText('Python cơ bản')
  await expect(page.locator('.admin-pending-count')).toHaveText('1')
  await queue.getByRole('button', {name:'Từ chối an@example.test · Python cơ bản', exact:true}).click()
  await expect(queue.locator('tbody tr')).toHaveCount(0)
  await expect(page.locator('.admin-pending-count')).toHaveCount(0)
  await page.getByLabel('Tìm người chờ duyệt').fill('')
  await queue.getByRole('button', {name:'Tìm kiếm', exact:true}).click()
  await expect(queue).toContainText('Lớp này không còn yêu cầu chờ duyệt.')
  await filter.selectOption('')
  await expect(queue).toContainText('Không còn yêu cầu chờ duyệt.')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})
