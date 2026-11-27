// Records the intro's own state every frame from the click on, to check its timeline.
const fs = require('fs'), path = require('path')
process.env.DIST = process.env.DIST || path.resolve(__dirname, '../../frontend/dist')
const src = fs.readFileSync(path.join(__dirname, 'check.cjs'), 'utf8').split(';(async () => {')[0]
const main = async () => {
  const { srv, base } = await serve()
  const browser = await chromium.launch({ executablePath: EDGE, headless: true })
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const { pg } = await openPage(ctx, base, '/')
  await pg.evaluate(() => {
    window.__log = []
    document.addEventListener('pointerdown', () => {
      const t0 = performance.now()
      const tick = () => {
        const live = [...document.querySelectorAll('[aria-live]')].find((e) => /Academy ochilmoqda/.test(e.textContent))
        const root = live?.parentElement
        const fill = root?.querySelector('.gm-intro-outline')
        window.__log.push([Math.round(performance.now() - t0), root ? String(root.className) : '-', fill ? fill.style.opacity : '-'])
        if (performance.now() - t0 < 4500) requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    }, { capture: true, once: true })
  })
  await clickAcademy(pg)
  await pg.waitForTimeout(5000)
  const log = await pg.evaluate(() => window.__log)
  const out = []; let prev = ''
  for (const r of log) { const k = r[1] + '|' + (r[2] === '' ? '' : Math.round(+r[2] * 10) / 10); if (k !== prev) out.push(r.join('  ')); prev = k }
  console.log(log.length + ' frames\n' + out.join('\n'))
  await browser.close(); srv.close()
}
eval(src + ';(' + main.toString() + ')()')
