import { test, expect } from '@playwright/test'

for (const variant of ['pro', 'legacy', 'expired', 'free', 'admin'] as const) {
  test(`profile membership: ${variant}`, async ({ page }) => {
    const now = Date.now()
    const user = { id: 'membership', name: 'Minh Anh', email: 'minh@example.test', image: null,
      role: variant === 'admin' ? 'admin' : variant === 'pro' || variant === 'legacy' ? 'student' : 'guest',
      ...(variant === 'pro' || variant === 'expired' ? { proGrantedAt: now - 86400000 * 10, proExpiresAt: now + 86400000 * (variant === 'pro' ? 20 : -1), proDurationMonths: 1 } : {}) }
    await page.route('**/api/auth/session', r => r.fulfill({ json: { configured: true, user } }))
    await page.route('**/api/learning/progress', r => r.fulfill({ json: { progress: [] } }))
    await page.route('**/api/learning/enrollments', r => r.fulfill({ json: { enrollments: [] } }))
    await page.route('**/api/learning/courses', r => r.fulfill({ json: { courses: [] } }))
    await page.route('**/api/notifications**', r => r.fulfill({ json: { items: [], unreadCount: 0, total: 0 } }))
    await page.goto('/profile')
    const panel = page.getByRole('region', { name: variant === 'admin' ? 'Quản trị viên' : variant === 'pro' || variant === 'legacy' ? 'EduLab Pro' : 'EduLab Free' })
    await expect(panel).toBeVisible()
    await expect(page.locator('.navigation-upgrade-link')).toHaveAccessibleName(variant === 'pro' || variant === 'legacy' || variant === 'admin' ? 'Gói Pro của bạn' : 'Nâng cấp')
    if (variant === 'pro') {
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
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    if (variant === 'pro') await panel.screenshot({ path: '/tmp/profile-membership-mobile.png' })
  })
}
