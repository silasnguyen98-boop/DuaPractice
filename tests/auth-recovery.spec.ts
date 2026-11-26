import { test, expect, type Page } from '@playwright/test'

const user = { id: 'learner', name: 'Learner', email: 'learner@example.test', role: 'student', image: null }
async function openProbe(page: Page) {
  await page.route('**/__auth-recovery', route => route.fulfill({ contentType: 'text/html', body: `<div id="root"></div><script type="module">
    import RefreshRuntime from '/@react-refresh';
    RefreshRuntime.injectIntoGlobalHook(window);
    window.$RefreshReg$ = () => {};
    window.$RefreshSig$ = () => type => type;
    window.__vite_plugin_react_preamble_installed__ = true;
    await import('/tests/fixtures/auth-recovery.tsx');
  </script>` }))
  await page.goto('/__auth-recovery')
}

for (const failure of ['network', '503', 'timeout']) test(`preserves signed-in session during ${failure} and recovers`, async ({ page }) => {
  await page.route('**/api/auth/session', route => route.fulfill({ json: { user, configured: true } }))
  await openProbe(page)
  await expect(page.getByTestId('session')).toHaveText(user.id)
  await page.route('**/api/auth/session', route => failure === 'network' ? route.abort() : failure === '503' ? route.fulfill({ status: 503 }) : undefined)
  await page.getByRole('button', { name: 'Refresh session' }).click()
  await expect(page.getByTestId('error')).toContainText('Chưa kết nối')
  await expect(page.getByTestId('session')).toHaveText(user.id)
  await expect(page.getByTestId('configured')).toHaveText('true')
  await page.route('**/api/auth/session', route => route.fulfill({ json: { user, configured: true } }))
  await page.evaluate(() => window.dispatchEvent(new Event('online')))
  await expect(page.getByTestId('error')).toBeEmpty()
})

test('coalesces focus and visibility checks while a request is pending', async ({ page }) => {
  let calls = 0
  let release!: () => void
  const pending = new Promise<void>(resolve => { release = resolve })
  await page.route('**/api/auth/session', async route => {
    calls++
    await pending
    await route.fulfill({ json: { user, configured: true } })
  })
  await openProbe(page)
  await expect.poll(() => calls).toBe(1)
  await page.evaluate(() => {
    for (let i = 0; i < 5; i++) {
      window.dispatchEvent(new Event('focus'))
      document.dispatchEvent(new Event('visibilitychange'))
      window.dispatchEvent(new Event('pageshow'))
    }
  })
  release()
  await expect(page.getByTestId('session')).toHaveText(user.id)
  expect(calls).toBe(1)
})

test('clears session when server confirms expiry', async ({ page }) => {
  await page.route('**/api/auth/session', route => route.fulfill({ json: { user, configured: true } }))
  await openProbe(page)
  await expect(page.getByTestId('session')).toHaveText(user.id)
  await page.route('**/api/auth/session', route => route.fulfill({ json: { user: null, configured: true } }))
  await page.getByRole('button', { name: 'Refresh session' }).click()
  await expect(page.getByTestId('session')).toHaveText('anonymous')
})

test('retries an initial outage automatically without reloading the page', async ({ page }) => {
  await page.clock.install()
  await page.route('**/api/auth/session', route => route.fulfill({ status: 503 }))
  await openProbe(page)
  await expect(page.getByTestId('session')).toHaveText('anonymous')
  await expect(page.getByTestId('error')).toContainText('Chưa kết nối')
  await page.route('**/api/auth/session', route => route.fulfill({ json: { user, configured: true } }))
  await page.clock.fastForward(16000)
  await expect(page.getByTestId('session')).toHaveText(user.id)
  await expect(page.getByTestId('error')).toBeEmpty()
})

test('server denial still clears session after a transient failure', async ({ page }) => {
  await page.route('**/api/auth/session', route => route.fulfill({ json: { user, configured: true } }))
  await page.route('**/api/auth/access', route => route.fulfill({ status: 401 }))
  await openProbe(page)
  await expect(page.getByTestId('session')).toHaveText(user.id)
  await page.route('**/api/auth/session', route => route.abort())
  await page.getByRole('button', { name: 'Refresh session' }).click()
  await expect(page.getByTestId('error')).toContainText('Chưa kết nối')
  await page.getByRole('button', { name: 'Protected action' }).click()
  await expect(page.getByTestId('session')).toHaveText('anonymous')
})

test('late session response cannot undo explicit logout', async ({ page }) => {
  await page.route('**/api/auth/session', route => route.fulfill({ json: { user, configured: true } }))
  await page.route('**/api/auth/logout', route => route.fulfill({ json: { ok: true } }))
  await openProbe(page)
  await expect(page.getByTestId('session')).toHaveText(user.id)
  let release!: () => void
  const pending = new Promise<void>(resolve => { release = resolve })
  await page.route('**/api/auth/session', async route => {
    await pending
    await route.fulfill({ json: { user, configured: true } })
  })
  const request = page.waitForRequest('**/api/auth/session')
  await page.getByRole('button', { name: 'Refresh session' }).click()
  await request
  await page.getByRole('button', { name: 'Logout', exact: true }).click()
  await expect(page.getByTestId('session')).toHaveText('anonymous')
  const response = page.waitForResponse('**/api/auth/session')
  release()
  await response
  await expect(page.getByTestId('session')).toHaveText('anonymous')
})
