// Production smoke for the Academy intro release (no login, no API stubs).
//   node prod-smoke.cjs https://dispatchsim-frontend.vercel.app
const T = 'C:/Users/atxam/OneDrive/Desktop/logistika/output/playwright/tooling/node_modules/'
const { chromium } = require(T + 'playwright-core')
const fs = require('fs'), path = require('path')
const BASE = process.argv[2]
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
const OUT = path.resolve(__dirname, '../academy-intro-shots')

;(async () => {
  const out = { base: BASE, at: new Date().toISOString(), http: {}, pages: {} }
  // Plain HTTP status of the entry points (SPA rewrites to index.html).
  for (const p of ['/', '/academy', '/login']) {
    const r = await fetch(BASE + p, { redirect: 'manual' })
    out.http[p] = { status: r.status, csp: !!r.headers.get('content-security-policy') }
  }
  const browser = await chromium.launch({ executablePath: EDGE, headless: true })
  for (const p of ['/', '/academy']) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
    const pg = await ctx.newPage()
    const errors = [], failed = [], scripts = []
    pg.on('pageerror', (e) => errors.push('pageerror: ' + String(e.message).slice(0, 200)))
    pg.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text().slice(0, 200)) })
    pg.on('requestfailed', (r) => failed.push(r.url().slice(0, 120) + ' ' + (r.failure()?.errorText || '')))
    pg.on('response', (r) => { if (/\.js$/.test(new URL(r.url()).pathname)) scripts.push(r.url()) })
    await pg.addInitScript(() => document.addEventListener('securitypolicyviolation', (e) => console.error('CSP ' + e.violatedDirective + ' ' + e.blockedURI)))
    const resp = await pg.goto(BASE + p, { waitUntil: 'networkidle' })
    await pg.waitForTimeout(1500)
    // Is the new intro code in the shipped bundle?
    let introInBundle = false
    for (const u of scripts) { const t = await (await fetch(u)).text(); if (t.includes('gm-intro') && t.includes('gm.intro.seen')) { introInBundle = true; break } }
    const text = (await pg.innerText('body')).replace(/\s+/g, ' ').slice(0, 160)
    out.pages[p] = { status: resp.status(), finalPath: new URL(pg.url()).pathname, title: await pg.title(), text, errors, failed, introInBundle, introOverlayOnDirectLoad: await pg.evaluate(() => !!document.querySelector('.gm-intro')) }
    await pg.screenshot({ path: path.join(OUT, 'prod-' + (p === '/' ? 'root' : p.slice(1)) + '.png') })
    await ctx.close()
  }
  await browser.close()
  fs.writeFileSync(path.join(OUT, 'prod-smoke.json'), JSON.stringify(out, null, 2))
  console.log(JSON.stringify(out, null, 2))
})()
