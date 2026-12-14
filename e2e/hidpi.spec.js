/**
 * E2E tests — HiDPI map rendering.
 * Backing store = CSS size × devicePixelRatio, while hit-testing stays in CSS px.
 */

import { test, expect } from '@playwright/test'
import { startNewBattle, placeNpcShipByProfile } from './helpers.js'

test.use({ deviceScaleFactor: 2 })

test.beforeEach(async ({ page }) => {
  await startNewBattle(page)
})

/** Backing and CSS sizes of the two map canvases (main + effects overlay). */
function canvasSizes(page) {
  return page.locator('canvas').evaluateAll((list) => list.slice(0, 2).map((c) => ({
    width: c.width, height: c.height, cssWidth: c.offsetWidth, cssHeight: c.offsetHeight,
  })))
}

async function expectBackingScale(page, dpr) {
  await expect.poll(async () => (await canvasSizes(page))
    .map((s) => [s.width / s.cssWidth, s.height / s.cssHeight]))
    .toEqual([[dpr, dpr], [dpr, dpr]])
}

test('both canvases use a 2× backing store', async ({ page }) => {
  await expectBackingScale(page, 2)
})

test('a click on a hex still hits the ship drawn there', async ({ page }) => {
  const { box, cx, cy } = await placeNpcShipByProfile(page, 'Patrol Cruiser')

  // The token is painted on the clicked hex, at 2× coordinates in the backing store
  // (pan offset is zero and zoom 1 in a new session; HEX_SIZE is 32).
  const clicked = { x: cx - box.x, y: cy - box.y }
  const centre = await page.evaluate(async ({ x, y }) => {
    const { pixelToHex, hexToPixel } = await import('/src/utils/hex.js')
    const { q, r } = pixelToHex(x, y, 32)
    return hexToPixel(q, r, 32, 0, 0)
  }, clicked)
  await expect.poll(() => page.locator('canvas').first().evaluate(
    (c, p) => c.getContext('2d').getImageData(Math.round(p.x * 2), Math.round(p.y * 2), 1, 1).data[3],
    centre,
  )).toBeGreaterThan(0)

  // Same hex: ship menu (no "Add ship here")
  await page.mouse.click(cx, cy, { button: 'right' })
  await expect(page.getByText(/Ship details|Remove/i).first()).toBeVisible()
  await expect(page.getByText('Add ship here')).toBeHidden()

  // A distant hex is still empty
  await page.mouse.click(box.x + 8, box.y + box.height / 2, { button: 'left' })
  await page.mouse.click(cx + 200, cy, { button: 'right' })
  await expect(page.getByText('Add ship here')).toBeVisible()
})

// Chromium does not emit the media-query change event when a DPR override is
// *applied*, only when it is cleared. So: start overridden at 2×, then fall back
// to the native 1× with the viewport unchanged. Needs a context without
// Playwright viewport emulation.
test('backing store follows a runtime DPR change', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, viewport: null, deviceScaleFactor: undefined, isMobile: undefined })
  const page = await context.newPage()
  const cdp = await context.newCDPSession(page)
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 2, mobile: false })
  await startNewBattle(page)
  await expectBackingScale(page, 2)

  await cdp.send('Emulation.clearDeviceMetricsOverride')
  await expectBackingScale(page, 1)
  await context.close()
})
