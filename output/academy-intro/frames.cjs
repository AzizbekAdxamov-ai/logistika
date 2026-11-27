// Exact intro frames with a manual clock. From the click on, the page's
// performance.now() and requestAnimationFrame are driven by this script: time
// only moves when __step(ms) is called (16 ms ticks), so headless lag cannot
// push a shot past its moment. One fresh tab per frame; the Academy data never
// answers, so the overlay cannot close underneath the shot.
//   DIST=<frontend>/dist node frames.cjs
const fs = require('fs'), path = require('path'), crypto = require('crypto')
const src = fs.readFileSync(path.join(__dirname, 'check.cjs'), 'utf8').split(';(async () => {')[0]

const CLOCK = () => {
  const realNow = performance.now.bind(performance)
  const realRaf = window.requestAnimationFrame.bind(window)
  let manual = false, vt = 0
  const q = []
  performance.now = () => (manual ? vt : realNow())
  window.requestAnimationFrame = (cb) => { if (manual) { q.push(cb); return q.length } return realRaf(cb) }
  // pointerdown comes before the click that navigates, so the intro starts on the manual clock.
  // Only the Academy link press switches it (the phone menu button must still animate in).
  document.addEventListener('pointerdown', (e) => {
    if (manual || !e.target.closest?.('a[href="/academy"]')) return
    vt = realNow(); manual = true
  }, { capture: true })
  window.__clock = () => ({ manual, vt, queued: q.length })
  window.__step = (ms) => {
    const end = vt + ms
    while (vt < end) {
      vt = Math.min(end, vt + 16)
      for (const cb of q.splice(0)) cb(vt)
    }
  }
}

// Geometry of the intro at the current frame.
const MEASURE = () => {
  const r = (el) => { if (!el) return null; const b = el.getBoundingClientRect(); return { l: Math.round(b.left), t: Math.round(b.top), r: Math.round(b.right), b: Math.round(b.bottom), w: Math.round(b.width), h: Math.round(b.height) } }
  const truckSvg = [...document.querySelectorAll('svg')].find((s) => s.getAttribute('viewBox') === '0 0 300 76')
  const tk = truckSvg?.parentElement
  // The truck body (trailer + cab + wheels), without the headlight beam that overflows the svg.
  const body = truckSvg ? [...truckSvg.querySelectorAll('rect, path, circle')].map((e) => e.getBoundingClientRect()) : []
  const box = body.length ? { l: Math.round(Math.min(...body.map((b) => b.left))), t: Math.round(Math.min(...body.map((b) => b.top))), r: Math.round(Math.max(...body.map((b) => b.right))), b: Math.round(Math.max(...body.map((b) => b.bottom))) } : null
  const tag = document.querySelector('.gm-intro-tag')
  const tagR = r(tag)
  const vw = innerWidth
  return {
    vw,
    truckOpacity: tk ? +getComputedStyle(tk).opacity : null,
    truckBody: box,
    truckFullyInView: !!box && box.l >= 0 && box.r <= vw,
    tag: tagR,
    tagClip: tag ? tag.style.clipPath : null,
    truckTagOverlapPx: box && tagR ? Math.max(0, Math.min(box.b, tagR.b) - Math.max(box.t, tagR.t)) : null,
    scroll: document.documentElement.scrollWidth - vw,
    rootClass: [...document.querySelectorAll('[aria-live]')].find((e) => /Academy ochilmoqda/.test(e.textContent))?.parentElement.className || null,
  }
}

const main = async () => {
  const { srv, base } = await serve()
  const browser = await chromium.launch({ executablePath: EDGE, headless: true })
  const shots = [
    ['desktop-1-draw', 1440, 900, 800, {}],
    ['desktop-2-ignite', 1440, 900, 1500, {}],
    ['desktop-3-truck', 1440, 900, 2200, {}],
    ['desktop-4-end', 1440, 900, 3000, {}],
    ['phone-375-truck', 375, 812, 2200, { hasTouch: true }],
    ['phone-375-end', 375, 812, 3000, { hasTouch: true }],
  ]
  const report = {}
  for (const [name, w, h, target, extra] of shots) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, ...extra })
    await ctx.addInitScript(CLOCK)
    const { pg } = await openPage(ctx, base, '/', { academyDelay: 60000 })
    await clickAcademy(pg)
    // The overlay is mounted and its first rAF is queued on the manual clock.
    await pg.waitForFunction(() => window.__clock().manual && window.__clock().queued > 0 && [...document.querySelectorAll('[aria-live]')].some((e) => /Academy ochilmoqda/.test(e.textContent)), null, { timeout: 15000, polling: 50 })
    // First callback sets the intro's clock origin; then advance to the target.
    await pg.evaluate(() => window.__step(16))
    await pg.evaluate((t) => window.__step(t), target)
    await pg.waitForTimeout(400) // let the compositor paint (CSS fade-in, glow filters)
    const m = await pg.evaluate(MEASURE)
    const file = path.join(OUT, name + '.png')
    await pg.screenshot({ path: file })
    m.target = target
    report[name] = m
    console.log(name, JSON.stringify(m))
    await ctx.close()
  }
  // Reduced motion: no rAF loop, only a fade; shot while it is shown.
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
    const { pg } = await openPage(ctx, base, '/', { academyDelay: 60000 })
    await clickAcademy(pg)
    await pg.waitForTimeout(400)
    report['reduced-motion'] = await pg.evaluate(MEASURE)
    await pg.screenshot({ path: path.join(OUT, 'reduced-motion.png') })
    console.log('reduced-motion', JSON.stringify(report['reduced-motion']))
    await ctx.close()
  }
  await browser.close(); srv.close()
  // md5 of every shot in the folder; frames must all differ.
  const md5 = {}
  for (const f of fs.readdirSync(OUT).filter((f) => f.endsWith('.png')).sort()) md5[f] = crypto.createHash('md5').update(fs.readFileSync(path.join(OUT, f))).digest('hex')
  const seen = {}, dup = []
  for (const [f, h] of Object.entries(md5)) { if (seen[h]) dup.push(f + ' = ' + seen[h]); seen[h] = f }
  fs.writeFileSync(path.join(OUT, 'frames.json'), JSON.stringify({ frames: report, md5, duplicates: dup }, null, 2))
  console.log('\nmd5:'); for (const [f, h] of Object.entries(md5)) console.log(h, f)
  console.log(dup.length ? 'DUPLICATES: ' + dup.join('; ') : 'all shots differ')
}
eval(src + ';(' + main.toString() + ')()')
