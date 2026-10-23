import {test, expect} from '@playwright/test'
import type {Resource} from '../src/resourceModel'

for (const width of [1440, 390]) test(`admin publishes, hides and removes external resources at ${width}px`, async ({page}) => {
  const base = {description:'Tài liệu tham khảo.', source:'DUA Edu', viewUrl:'https://example.org/view', downloadUrl:'', visible:true, sortOrder:0, createdAt:1, updatedAt:1}
  let resources: Resource[] = [
    {...base, id:'book', title:'Sách Data', category:'book'},
    {...base, id:'cheat', title:'SQL cheatsheet', category:'cheatsheet'},
  ]
  let fail = true
  await page.route('**/api/auth/session', r => r.fulfill({json:{configured:true, user:{id:'admin', name:'Admin', email:'admin@example.test', role:'admin'}}}))
  await page.route('**/api/learning/progress', r => r.fulfill({json:{progress:[]}}))
  await page.route('**/api/learning/enrollments', r => r.fulfill({json:{enrollments:[]}}))
  await page.route('**/api/learning/courses', r => r.fulfill({json:{courses:[]}}))
  await page.route('**/api/admin/overview', r => r.fulfill({json:{counts:{admin:1}}}))
  await page.route(/\/api\/(admin\/)?resources(?:[/?].*)?$/, r => {
    const url = new URL(r.request().url()), admin = url.pathname.includes('/admin/'), method = r.request().method()
    if (method === 'GET') {
      const category = url.searchParams.get('category'), search = url.searchParams.get('search') || ''
      const items = resources.filter(item => (admin || item.visible) && (!category || item.category === category) && `${item.title} ${item.description} ${item.source}`.includes(search))
      return r.fulfill({json:{resources:items, total:items.length, page:1, pageSize:24}})
    }
    if (method === 'POST' && fail) {fail = false; return r.fulfill({status:500, json:{error:'Chưa lưu được tài nguyên. Vui lòng thử lại.'}})}
    const id = method === 'POST' ? 'orders' : url.pathname.split('/').at(-1)!
    if (method === 'DELETE') resources = resources.filter(item => item.id !== id)
    else {
      const resource = {...base, ...r.request().postDataJSON(), id}
      resources = [...resources.filter(item => item.id !== id), resource]
    }
    return r.fulfill({status:method === 'POST' ? 201 : 200, json:{ok:true, id}})
  })
  await page.setViewportSize({width, height:1000})
  await page.goto('/')
  await page.getByRole('button',{name:'Học thêm',exact:true}).click()
  await page.getByRole('navigation', {name:'Học thêm',exact:true}).getByRole('link', {name:'Tài nguyên', exact:true}).click()
  await expect(page).toHaveURL(/\/resources$/)
  await expect(page.getByRole('heading', {name:'Tài liệu cho hành trình học Data.'})).toBeVisible()
  await page.getByLabel('Lọc loại tài nguyên').selectOption('book')
  await expect(page.locator('.resource-card')).toHaveCount(1)
  await expect(page.locator('.resource-card')).toContainText('Sách Data')
  await page.getByLabel('Lọc loại tài nguyên').selectOption('dataset')
  await expect(page.getByRole('heading', {name:'Chưa tìm thấy tài nguyên phù hợp.'})).toBeVisible()
  await page.getByLabel('Lọc loại tài nguyên').selectOption('')
  await page.getByLabel('Tìm tài nguyên', {exact:true}).fill('SQL')
  await page.getByRole('button', {name:'Tìm kiếm', exact:true}).click()
  await expect(page.locator('.resource-card')).toHaveCount(1)
  await expect(page.locator('.resource-card')).toContainText('SQL cheatsheet')

  await page.goto('/admin?tab=resources')
  const editor = page.getByRole('form', {name:'Thông tin tài nguyên'})
  await editor.getByLabel('Tên tài nguyên').fill('Hướng dẫn xử lý Orders')
  await editor.getByRole('combobox', {name:'Loại tài nguyên', exact:true}).selectOption('guide')
  await editor.getByLabel('Mô tả', {exact:true}).fill('Dữ liệu đơn hàng để thực hành SQL và Python.')
  await editor.getByLabel('Nguồn / tác giả').fill('DUA Edu')
  await editor.getByRole('button', {name:'Lưu tài nguyên'}).click()
  await expect(page.getByRole('alert')).toContainText('ít nhất một link')
  await editor.getByLabel('Link xem bên ngoài').fill('https://example.org/orders')
  await editor.getByLabel('Link tải bên ngoài').fill('https://example.org/orders.csv')
  await editor.getByRole('button', {name:'Lưu tài nguyên'}).click()
  await expect(page.getByRole('alert')).toContainText('Chưa lưu được')
  await editor.getByRole('button', {name:'Lưu tài nguyên'}).click()
  await expect(page.locator('.admin-notice')).toHaveText('Đã lưu tài nguyên.')
  await page.goto('/resources')
  let card = page.locator('.resource-card').filter({hasText:'Hướng dẫn xử lý Orders'})
  await page.getByLabel('Lọc loại tài nguyên').selectOption('guide')
  await expect(page.locator('.resource-card')).toHaveCount(1)
  await expect(card.locator('.resource-category')).toHaveText('Hướng dẫn')
  await expect(card).toContainText('DUA Edu')
  await expect(card.getByRole('link', {name:'Xem tài liệu'})).toHaveAttribute('href', 'https://example.org/orders')
  await expect(card.getByRole('link', {name:'Tải tài nguyên'})).toHaveAttribute('href', 'https://example.org/orders.csv')
  await expect(card.getByRole('link', {name:'Tải tài nguyên'})).toHaveAttribute('target', '_blank')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)

  await page.goto('/admin?tab=resources')
  await page.getByRole('navigation', {name:'Danh sách tài nguyên'}).getByRole('button', {name:/Hướng dẫn xử lý Orders/}).click()
  await editor.getByLabel('Hiển thị công khai').uncheck()
  await editor.getByRole('button', {name:'Lưu tài nguyên'}).click()
  await expect(page.locator('.admin-notice')).toHaveText('Đã lưu tài nguyên.')
  await page.goto('/resources')
  await expect(page.locator('.resource-card')).toHaveCount(2)
  await expect(page.getByRole('heading', {name:'Hướng dẫn xử lý Orders'})).toHaveCount(0)

  await page.goto('/admin?tab=resources')
  await page.getByRole('navigation', {name:'Danh sách tài nguyên'}).getByRole('button', {name:/Hướng dẫn xử lý Orders/}).click()
  await editor.getByRole('button', {name:'Xóa tài nguyên', exact:true}).click()
  await expect(editor.getByRole('button', {name:'Xác nhận xóa'})).toBeVisible()
  expect(resources.some(item => item.id === 'orders')).toBe(true)
  await editor.getByRole('button', {name:'Xác nhận xóa'}).click()
  await expect(page.locator('.admin-notice')).toHaveText('Đã xóa tài nguyên.')
  await expect(page.getByRole('navigation', {name:'Danh sách tài nguyên'}).getByRole('button')).toHaveCount(2)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})

test('public resources work without login and retry a failed request', async ({page}) => {
  let failure = true
  await page.route('**/api/auth/session', r => r.fulfill({json:{configured:true, user:null}}))
  await page.route('**/api/learning/enrollments', r => r.fulfill({json:{enrollments:[]}}))
  await page.route('**/api/learning/courses', r => r.fulfill({json:{courses:[]}}))
  await page.route('**/api/resources?**', r => failure ? r.fulfill({status:503, json:{error:'Unavailable'}}) : r.fulfill({json:{resources:[], total:0, page:1, pageSize:24}}))
  await page.goto('/resources')
  await expect(page.getByRole('alert')).toContainText('Chưa tải được tài nguyên')
  failure = false
  await page.getByRole('button', {name:'Thử lại', exact:true}).click()
  await expect(page.getByRole('heading', {name:'Tài nguyên đang được bổ sung.'})).toBeVisible()
})
