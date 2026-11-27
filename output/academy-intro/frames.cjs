// Exact intro frames: a fresh tab per frame; the page's rAF is held once the
// intro has run `target` ms since its first painted frame, then the shot is taken.
//   DIST=<frontend>/dist node frames.cjs
const fs = require('fs'), path = require('path')
const src = fs.readFileSync(path.join(__dirname, 'check.cjs'), 'utf8').split(';(async () => {')[0]

const main = async () => {
  const { srv, base } = await serve()
  const browser = await chromium.launch({ executablePath: EDGE, headless: true })
  const shots = [
    ['desktop-1-draw', 1440, 900, 900, {}],
    ['desktop-2-ignite', 1440, 900, 1560, {}],
    ['desktop-3-truck', 1440, 900, 2250, {}],
    ['desktop-4-end', 1440, 900, 3250, {}],
    ['phone-375-truck', 375, 812, 1900, { hasTouch: true }], ['phone-375-truck-b', 375, 812, 2100, { hasTouch: true }],
    ['tablet-768-truck', 768, 1024, 2000, { hasTouch: true }],
  ]
  for (const [name, w, h, target, extra] of shots) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, ...extra })
    await ctx.addInitScript(() => {
      const raf = window.requestAnimationFrame.bind(window)
      const q = []
      window.__hold = false
      window.requestAnimationFrame = (cb) => { if (window.__hold) { q.push(cb); return 0 } return raf(cb) }
      window.__held = false
      document.addEventListener('pointerdown', () => {
        let t0 = 0
        const tick = (now) => {
          const live = [...document.querySelectorAll('[aria-live]')].find((e) => /Academy ochilmoqda/.test(e.textContent))
          if (live && !t0) t0 = now
          if (t0 && now - t0 >= window.__target) { window.__hold = true; raf(() => { window.__held = true }); return }
          raf(tick)
        }
        raf(tick)
      }, { capture: true, once: true })
    })
    const { pg } = await openPage(ctx, base, '/', { academyDelay: 20000 })
    await pg.evaluate((t) => { window.__target = t }, target)
    await clickAcademy(pg)
    await pg.waitForFunction(() => window.__held, null, { timeout: 15000, polling: 50 })
    await pg.waitForTimeout(80)
    await pg.screenshot({ path: path.join(OUT, name + '.png') })
    console.log('shot', name)
    await ctx.close()
  }
  // Reduced motion: the static lit logo during its short fade.
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
    const { pg } = await openPage(ctx, base, '/', { academyDelay: 20000 })
    await clickAcademy(pg)
    await pg.waitForTimeout(400)
    await pg.screenshot({ path: path.join(OUT, 'reduced-motion.png') })
    console.log('shot reduced-motion')
    await ctx.close()
  }
  await browser.close(); srv.close()
}
eval(src + ';(' + main.toString() + ')()')
