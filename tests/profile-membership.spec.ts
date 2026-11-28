import { test, expect } from '@playwright/test'

for (const variant of ['plus', 'pro', 'legacy', 'expired', 'free', 'admin'] as const) {
  test(`profile membership: ${variant}`, async ({ page }) => {
    const now = Date.now()
    const user = { id: 'membership', name: 'Minh Anh', email: 'minh@example.test', image: null,
      role: variant === 'plus' ? 'plus' : variant === 'admin' ? 'admin' : variant === 'pro' || variant === 'legacy' ? 'student' : 'guest',
      ...(variant === 'pro' || variant === 'expired' ? { proGrantedAt: now - 86400000 * 10, proExpiresAt: now + 86400000 * (variant === 'pro' ? 20 : -1), proDurationMonths: 1 } : {}) }
    await page.route('**/api/auth/session', r => r.fulfill({ json: { configured: true, user } }))
    await page.route('**/api/learning/progress', r => r.fulfill({ json: { progress: [] } }))
    await page.route('**/api/learning/enrollments', r => r.fulfill({ json: { enrollments: [] } }))
    await page.route('**/api/learning/courses', r => r.fulfill({ json: { courses: [] } }))
    await page.route('**/api/notifications**', r => r.fulfill({ json: { items: [], unreadCount: 0, total: 0 } }))
    await page.goto('/profile')
    const panel = page.getByRole('region', { name: variant === 'plus' ? 'EduLab Plus' : variant === 'admin' ? 'Quản trị viên' : variant === 'pro' || variant === 'legacy' ? 'EduLab Pro' : 'EduLab Free' })
    await expect(panel).toBeVisible()
    const navPlan = page.locator('.navigation-membership-link')
    const tier = variant === 'legacy' ? 'pro' : variant === 'expired' ? 'free' : variant
    await expect(navPlan).toBeVisible()
    await expect(navPlan).toHaveAccessibleName(tier === 'pro' ? 'Gói Pro của bạn' : tier === 'plus' ? 'Gói Plus của bạn' : tier === 'admin' ? 'Gói quản trị của bạn' : 'Nâng cấp')
    await expect(navPlan).toHaveAttribute('data-tier', tier)
    await expect(navPlan.locator('svg')).toHaveCount(1)
    await expect(navPlan).toHaveAttribute('href', '/upgrade')
    if (variant === 'plus') {
      await expect(panel).toContainText('Mở tất cả các lớp tự học')
      await expect(panel).toContainText('Mở tất cả bài thực hành')
      await expect(panel).not.toContainText('Tham gia các lớp E-learning miễn phí')
    } else if (variant === 'pro') {
      await expect(panel).toContainText('Còn 20 ngày')
      await expect(panel.locator('dd').nth(1)).toHaveText('1 tháng')
      await expect(panel.locator('dd').first()).not.toContainText('Chưa')
      await expect(panel).toContainText('Các lớp E-learning cần được duyệt ghi danh')
    } else if (variant === 'legacy') {
      await expect(panel).toContainText('Chưa thiết lập thời hạn')
      await expect(panel).not.toContainText('vĩnh viễn')
    } else if (variant === 'expired') {
      await expect(panel).toContainText('Gói Pro đã hết hạn')
      await expect(panel).not.toContainText('Tham gia các lớp E-learning miễn phí')
    } else if (variant === 'admin') {
      await expect(panel).toContainText('Có quyền truy cập Pro')
      await expect(panel.locator('dl')).toHaveCount(0)
    } else {
      await expect(panel.getByRole('link', { name: 'Khám phá EduLab Pro' })).toHaveAttribute('href', '/upgrade')
    }
    await page.setViewportSize({ width: 390, height: 844 })
    await expect(navPlan).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    if (variant === 'pro') await panel.screenshot({ path: '/tmp/profile-membership-mobile.png' })
    const profilePlan = page.getByRole('link', { name: 'Xem các gói đăng ký' })
    await expect(profilePlan).toHaveAttribute('href', '/upgrade')
    await profilePlan.click()
    await expect(page).toHaveURL('/upgrade')
    await page.goBack()
    await expect(panel).toBeVisible()
    await navPlan.click()
    await expect(page).toHaveURL('/upgrade')
  })
}
