import {test, expect} from '@playwright/test'

for (const [role, label] of [['guest', 'Free'], ['student', 'Pro'], ['admin', 'Admin']]) {
  test(`account name shows ${label} for ${role} on desktop and mobile`, async ({page}) => {
    await page.route('**/api/auth/session', r => r.fulfill({json:{configured:true, user:{id:'tier-user', name:'Thai Nguyen', email:'thai@example.test', role}}}))
    await page.route('**/api/learning/progress', r => r.fulfill({json:{progress:[]}}))
    await page.route('**/api/learning/enrollments', r => r.fulfill({json:{enrollments:[]}}))
    await page.route('**/api/learning/courses', r => r.fulfill({json:{courses:[]}}))
    await page.setViewportSize({width:1440, height:1000})
    await page.goto('/roadmap')
    await expect(page.locator('.auth-account-name')).toHaveText(`Thai Nguyen ${label}`)
    await page.setViewportSize({width:390, height:844})
    await page.getByLabel('Menu tài khoản', {exact:true}).click()
    await expect(page.locator('.auth-account-menu > strong')).toHaveText(`Thai Nguyen ${label}`)
    if (role === 'admin') await expect(page.getByRole('link', {name:'Trang admin'})).toBeVisible()
    else await expect(page.getByRole('link', {name:'Trang admin'})).toHaveCount(0)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  })
}
