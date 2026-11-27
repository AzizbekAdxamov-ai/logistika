// Academy intro check: serves a frontend dist (SPA fallback, CSP from vercel.json),
// stubs the API, enters Academy from the dispatch sidebar and checks every intro rule.
//   DIST=<frontend>/dist node check.cjs
const ROOT = 'C:/Users/atxam/OneDrive/Desktop/logistika/output/playwright/'
const T = ROOT + 'tooling/node_modules/'
const http = require('http'), fs = require('fs'), path = require('path')
const { chromium } = require(T + 'playwright-core')
const fx = require(ROOT + 'responsive-fixtures.cjs')
const DIST = path.resolve(process.env.DIST)
const OUT = path.resolve(__dirname, '../academy-intro-shots')
fs.mkdirSync(OUT, { recursive: true })
const vercel = JSON.parse(fs.readFileSync(path.join(DIST, '..', 'vercel.json'), 'utf8'))
const API_ORIGINS = ['http://localhost:4000', 'https://dispatchsim-backend.vercel.app']
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/vnd.microsoft.icon', '.webmanifest': 'application/manifest+json', '.mp4': 'video/mp4' }

function headersFor(p) {
  const h = {}
  for (const r of vercel.headers) if (new RegExp('^' + r.source + '$').test(p)) for (const x of r.headers) h[x.key] = x.value
  return h
}
function serve() {
  const srv = http.createServer((q, r) => {
    const u = decodeURIComponent(q.url.split('?')[0])
    let f = path.join(DIST, u)
    if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, 'index.html')
    const h = { 'content-type': MIME[path.extname(f)] || 'application/octet-stream', ...headersFor(u) }
    if (h['Content-Security-Policy']) h['Content-Security-Policy'] = h['Content-Security-Policy'].replace("connect-src 'self'", "connect-src 'self' http://localhost:4000")
    r.writeHead(200, h); fs.createReadStream(f).pipe(r)
  })
  return new Promise((res) => srv.listen(0, () => res({ srv, base: 'http://127.0.0.1:' + srv.address().port })))
}

// academyDelay: ms before /academy/me answers (Infinity = never).
async function openPage(ctx, base, route, { academyDelay = 80, theme = 'dark' } = {}) {
  const pg = await ctx.newPage()
  const log = { errors: [] }
  pg.on('pageerror', (e) => log.errors.push('pageerror: ' + String(e.message).slice(0, 200)))
  pg.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) log.errors.push('console: ' + m.text().slice(0, 200)) })
  await pg.addInitScript((theme) => {
    localStorage.setItem('dispatchsim.theme', theme)
    localStorage.setItem('dispatchsim.token', 'stub')
    // Count AudioContexts created / closed.
    window.__ac = { made: 0, closed: 0 }
    const Real = window.AudioContext
    if (Real) {
      window.AudioContext = class extends Real {
        constructor(...a) { super(...a); window.__ac.made++ }
        close() { window.__ac.closed++; return super.close() }
      }
    }
    document.addEventListener('securitypolicyviolation', (e) => console.error('CSP ' + e.violatedDirective + ' ' + e.blockedURI))
  }, theme)
  for (const origin of API_ORIGINS) {
    await pg.route(origin + '/**', async (r) => {
      const req = r.request(), u = new URL(req.url())
      const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' }
      if (u.pathname === '/academy/me' && academyDelay) {
        if (academyDelay === Infinity) return // never answers
        await new Promise((s) => setTimeout(s, academyDelay))
      }
      const hit = u.pathname === '/auth/me' ? { status: 200, body: fx.USER } : fx.handle(req.method(), u.pathname, u.search)
      if (!hit) return r.fulfill({ status: 404, contentType: 'application/json', headers: cors, body: '{"error":{"code":"NOT_FOUND"}}' }).catch(() => {})
      return r.fulfill({ status: hit.status, contentType: 'application/json', headers: cors, body: hit.body === null ? '' : JSON.stringify(hit.body) }).catch(() => {})
    })
  }
  await pg.route('https://tiles.openfreemap.org/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ version: 8, sources: {}, layers: [] }) }))
  await pg.goto(base + route, { waitUntil: 'load' })
  await pg.waitForFunction(() => (document.body.innerText || '').trim().length > 3, null, { timeout: 10000 }).catch(() => {})
  await pg.waitForTimeout(500)
  return { pg, log }
}

// The intro root: the element holding the aria-live status.
const overlay = (pg) => pg.evaluate(() => {
  const live = [...document.querySelectorAll('[aria-live]')].find((e) => /Academy ochilmoqda/.test(e.textContent))
  if (!live) return null
  const root = live.parentElement
  return { cls: [...root.querySelectorAll('[class]')].map((e) => String(e.className.baseVal ?? e.className)).concat(String(root.className)).join(' ') }
})

async function clickAcademy(pg) {
  if (!(await pg.locator('a[href="/academy"]:visible').count())) {
    // phone: open the menu drawer first
    const btns = pg.locator('button[aria-label]:visible')
    for (let i = 0; i < await btns.count(); i++) {
      const l = await btns.nth(i).getAttribute('aria-label')
      if (/men|menu|panel/i.test(l)) { await btns.nth(i).click(); break }
    }
    await pg.waitForTimeout(400)
  }
  await pg.locator('a[href="/academy"]:visible').first().click()
}

const results = {}
const ok = (k, v, extra) => { results[k] = { pass: !!v, ...(extra || {}) }; console.log((v ? 'PASS ' : 'FAIL ') + k + (extra ? ' ' + JSON.stringify(extra) : '')) }

;(async () => {
  const { srv, base } = await serve()
  const browser = await chromium.launch({ executablePath: EDGE, headless: true })
  try {
    // 1. Desktop full intro, 4 frames, then sound/rAF cleanup.
    {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 })
      const { pg, log } = await openPage(ctx, base, '/')
      await pg.waitForTimeout(100)
      await clickAcademy(pg)
      const t0 = Date.now()
      await pg.waitForTimeout(50)
      const o = await overlay(pg)
      ok('desktop: overlay appears on sidebar click', !!o)
      let muteN = -1
      const frames = [['1-draw', 900], ['2-ignite', 1550], ['3-truck', 2250], ['4-end', 3200]]
      for (const [name, t] of frames) {
        await pg.waitForTimeout(Math.max(0, t - (Date.now() - t0)))
        // frame shots come from frames.cjs (manual clock); this run only checks behaviour
        if (name === '1-draw') muteN = await pg.locator('button[aria-label*="Ovoz"]').count()
      }
      ok('desktop: mute button in full mode', muteN === 1, { muteN })
      const scroll = await pg.evaluate(() => document.documentElement.scrollWidth - innerWidth)
      ok('desktop: no horizontal scroll', scroll <= 0, { scroll })
      await pg.waitForTimeout(1500); await pg.waitForTimeout(200)
      ok('desktop: overlay closed after ready', !(await overlay(pg)))
      ok('desktop: academy page rendered', /Dispatcher kursi/.test(await pg.innerText('body')))
      await pg.waitForTimeout(5000); await pg.waitForTimeout(300)
      const ac = await pg.evaluate(() => window.__ac)
      ok('desktop: AudioContext created on click and closed', ac.made === 1 && ac.closed === 1, ac)
      ok('desktop: gm.intro.seen set', !!(await pg.evaluate(() => sessionStorage.getItem('gm.intro.seen'))))

      // Inside academy navigation → no intro.
      await pg.locator('a[href="/academy/settings"]:visible').first().click()
      await pg.waitForTimeout(100); await pg.waitForTimeout(100)
      ok('inside academy nav: no intro', !(await overlay(pg)))

      // Back to workspace and in again → short mode, no sound.
      await pg.locator('a[href="/"]:visible').first().click()
      await pg.waitForTimeout(600); await pg.waitForTimeout(300)
      await pg.evaluate(() => {
        window.__short = {}
        document.addEventListener('pointerdown', () => {
          const t0 = performance.now(), r = window.__short
          const tick = (now) => {
            const live = [...document.querySelectorAll('[aria-live]')].find((e) => /Academy ochilmoqda/.test(e.textContent))
            if (live && r.firstFrame == null) r.firstFrame = Math.round(now - t0)
            if (live && r.out == null && /gm-intro-out/.test(live.parentElement.className)) r.out = Math.round(now - t0)
            if (!live && r.firstFrame != null) { r.gone = Math.round(now - t0); return }
            if (now - t0 < 5000) requestAnimationFrame(tick)
          }
          requestAnimationFrame(tick)
        }, { capture: true, once: true })
      })
      await clickAcademy(pg)
      const s0 = Date.now()
      await pg.waitForTimeout(50)
      const o2 = await overlay(pg)
      const mute2 = await pg.locator('button[aria-label*="Ovoz"]').count()
      await pg.waitForTimeout(450)
      await pg.screenshot({ path: path.join(OUT, 'short-mode.png') })
      let shortMs = 0
      while (Date.now() - s0 < 4000) { if (!(await overlay(pg))) { shortMs = Date.now() - s0; break } await pg.waitForTimeout(40) }
      const ac2 = await pg.evaluate(() => window.__ac)
      const sh = await pg.evaluate(() => window.__short)
      const playMs = sh.out - sh.firstFrame
      ok('second entry: short intro ~1.2 s from first frame to fade-out, no sound, no mute button', !!o2 && playMs > 900 && playMs < 1700 && ac2.made === 1 && mute2 === 0, { shown: !!o2, firstFrameMs: sh.firstFrame, fadeOutStartMs: sh.out, goneMs: sh.gone, playMs, wallClockMs: shortMs, ac2, mute2 })

      // Refresh on /academy → no intro.
      await pg.evaluate(() => sessionStorage.removeItem('gm.intro.seen'))
      await pg.reload({ waitUntil: 'load' })
      await pg.waitForTimeout(400)
      ok('refresh on academy: no intro', !(await overlay(pg)))
      ok('desktop: no console/CSP errors', log.errors.length === 0, { errors: log.errors })
      await ctx.close()
    }

    // 2. Slow data: waits on the lit frame with the loading bar; 6 s hard cap.
    {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
      const { pg } = await openPage(ctx, base, '/', { academyDelay: Infinity })
      await pg.waitForTimeout(100)
      await clickAcademy(pg)
      const w0 = Date.now()
      await pg.waitForTimeout(4200)
      const o = await overlay(pg)
      const bar = await pg.evaluate(() => { const b = document.querySelector('.gm-intro-bar'); return b ? +getComputedStyle(b).opacity : null })
      await pg.screenshot({ path: path.join(OUT, 'desktop-5-wait.png') })
      ok('slow data: waits on lit frame with loading bar', !!o && /wait/.test(o.cls) && bar > 0.5, { barOpacity: bar })
      let capMs = 0
      while (Date.now() - w0 < 9000) { if (!(await overlay(pg))) { capMs = Date.now() - w0; break } await pg.waitForTimeout(50) }
      ok('slow data: closes by 6 s hard cap', capMs > 0 && capMs <= 7000, { closedAfterMs: capMs })
      await ctx.close()
    }

    // 3. Esc skip; 3b. click skip.
    for (const how of ['Escape', 'click']) {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } })
      const { pg } = await openPage(ctx, base, '/')
      await pg.waitForTimeout(100)
      await clickAcademy(pg)
      await pg.waitForTimeout(600); await pg.waitForTimeout(100)
      if (how === 'Escape') await pg.keyboard.press('Escape'); else await pg.mouse.click(200, 400)
      await pg.waitForTimeout(700); await pg.waitForTimeout(200)
      const ac = await pg.evaluate(() => window.__ac)
      ok(`${how} skips and closes audio`, !(await overlay(pg)) && ac.closed === ac.made, ac)
      await ctx.close()
    }

    // 3c. Leaving academy while the intro shows (browser back) drops it at once and closes audio.
    {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } })
      const { pg } = await openPage(ctx, base, '/', { academyDelay: 60000 })
      await clickAcademy(pg)
      await pg.waitForTimeout(700)
      const before = !!(await overlay(pg))
      const b0 = Date.now()
      await pg.goBack()
      let goneMs = 0
      while (Date.now() - b0 < 3000) { if (!(await overlay(pg))) { goneMs = Date.now() - b0; break } await pg.waitForTimeout(20) }
      await pg.waitForTimeout(300)
      const ac = await pg.evaluate(() => window.__ac)
      const pathNow = await pg.evaluate(() => location.pathname)
      ok('leaving academy during intro: overlay gone at once, audio closed', before && goneMs > 0 && goneMs < 700 && ac.closed === ac.made && !pathNow.startsWith('/academy'), { before, goneMs, ac, pathNow })
      await ctx.close()
    }

    // 4. Phone 375 + tablet 768: one frame each, sizes, no horizontal scroll.
    for (const w of [375, 768]) {
      const ctx = await browser.newContext({ viewport: { width: w, height: w < 500 ? 812 : 1024 }, deviceScaleFactor: 1, hasTouch: true })
      const { pg } = await openPage(ctx, base, '/')
      await pg.waitForTimeout(100)
      await clickAcademy(pg)
      await pg.waitForTimeout(2150)
      const m = await pg.evaluate(() => {
        const svgs = [...document.querySelectorAll('svg')].filter((s) => s.getAttribute('viewBox') === '0 0 300 76')
        const tk = svgs[0]?.getBoundingClientRect()
        const tag = [...document.querySelectorAll('div,span')].find((e) => e.textContent === 'US LOGISTICS ACADEMY')?.getBoundingClientRect()
        const mute = document.querySelector('button[aria-label*="Ovoz"]')?.getBoundingClientRect()
        return { scroll: document.documentElement.scrollWidth - innerWidth, truckW: tk && Math.round(tk.width), tag: tag && { l: Math.round(tag.left), r: Math.round(tag.right) }, vw: innerWidth, mute: mute && { r: Math.round(mute.right), b: Math.round(mute.bottom) }, vh: innerHeight }
      })
      // phone frame shots come from frames.cjs
      ok(`${w}px: no horizontal scroll, tag fits, mute in view`, m.scroll <= 0 && m.tag && m.tag.l >= 0 && m.tag.r <= m.vw && m.mute && m.mute.r <= m.vw && m.mute.b <= m.vh, m)
      await ctx.close()
    }

    // 5. Reduced motion: fade only, no audio.
    {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
      const { pg } = await openPage(ctx, base, '/')
      await pg.waitForTimeout(100)
      await clickAcademy(pg)
      await pg.waitForTimeout(60)
      const o = await overlay(pg)
      // reduced-motion shot comes from frames.cjs
      await pg.waitForTimeout(700); await pg.waitForTimeout(200)
      const ac = await pg.evaluate(() => window.__ac)
      ok('reduced motion: shown, closes < 1 s, no audio', !!o && !(await overlay(pg)) && ac.made === 0, { shown: !!o, ac })
      await ctx.close()
    }
  } finally {
    await browser.close(); srv.close()
    fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify(results, null, 2))
    const fails = Object.entries(results).filter(([, v]) => !v.pass).map(([k]) => k)
    console.log(fails.length ? `\n${fails.length} FAIL: ${fails.join('; ')}` : '\nALL PASS')
  }
})()
