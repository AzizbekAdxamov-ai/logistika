// Academy v2 screenshots + checks. Reuses the server/API stubs of the intro check.
//   DIST=<frontend>/dist node shots.cjs
const fs = require('fs'), path = require('path')
const src = fs.readFileSync(path.join(__dirname, '../academy-intro/check.cjs'), 'utf8').split(';(async () => {')[0]
  .replace("path.resolve(__dirname, '../academy-intro-shots')", "path.resolve(__dirname, '../academy-v2-shots')")

const main = async () => {
  const { srv, base } = await serve()
  const browser = await chromium.launch({ executablePath: EDGE, headless: true })
  const res = {}
  const shot = async (pg, name, opts = {}) => { await pg.screenshot({ path: path.join(OUT, name + '.png'), ...opts }); console.log('shot', name) }
  const frameOf = async (pg) => { await pg.waitForSelector('iframe', { timeout: 15000 }); const f = pg.frames().find((x) => /\/course\/lesson-/.test(x.url())); await f.waitForLoadState('load'); await pg.waitForTimeout(1200); return f }
  // The lesson iframe may scroll itself or be sized to its content inside a scrolling app container: handle both.
  const scrollIn = async (f, sel) => {
    const y = await f.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; document.documentElement.style.scrollBehavior = 'auto'; e.scrollIntoView({ block: 'start', behavior: 'instant' }); window.scrollBy(0, -20); return e.getBoundingClientRect().top }, sel)
    if (y === null) return false
    if (y > 200) { // frame did not scroll internally: scroll the app's scroller
      await f.page().evaluate((y) => {
        const fr = document.querySelector('iframe'); let el = fr.parentElement
        while (el && !(el.scrollHeight > el.clientHeight + 5 && /auto|scroll/.test(getComputedStyle(el).overflowY))) el = el.parentElement
        const sc = el || document.scrollingElement
        sc.scrollTop += fr.getBoundingClientRect().top + y - 90 - (el ? el.getBoundingClientRect().top : 0)
      }, y)
    }
    return true
  }
  try {
    for (const theme of ['dark', 'light']) {
      // Academy home: lesson 0 first
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 })
      const { pg, log } = await openPage(ctx, base, '/academy', { theme })
      await pg.waitForTimeout(800)
      res['home-' + theme] = { firstLesson: await pg.evaluate(() => (document.body.innerText.match(/\b(\d{1,2})-dars\b/) || [])[1]), hasKirish: /Kirish/.test(await pg.innerText('body')), errors: log.errors }
      if (theme === 'dark') await shot(pg, 'academy-home-1440-dark')
      await ctx.close()
    }
    // Lessons 0, 1, 2 inside the app (1440 dark) + sections
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 })
    for (const [no, secs] of [[0, ['#s-quiz']], [1, ['#s-types', '#s-weight', '#s-haul']], [2, ['#s-update', '#s-pod', '#s-eld']]]) {
      const { pg, log } = await openPage(ctx, base, '/academy/lesson/' + no)
      const f = await frameOf(pg)
      await shot(pg, `lesson-0${no}-1440`)
      const puts = []
      pg.on('request', (r) => { if (r.method() === 'PUT') puts.push(r.url()) })
      for (const s of secs) { const okk = await scrollIn(f, s); await pg.waitForTimeout(900); if (okk) await shot(pg, `lesson-0${no}-${s.slice(3)}-1440`); else console.log('missing', s) }
      // in-lesson glossary block
      const hasBox = await f.evaluate(() => { const d = document.querySelector('.lg-box details'); if (!d) return false; d.open = true; return d.querySelectorAll('[data-gl]').length })
      await scrollIn(f, '.lg-remember'); await pg.waitForTimeout(900)
      if (no === 2) await shot(pg, 'lesson-02-lugat-block-1440')
      res['lesson-' + no] = { glossaryTerms: hasBox, errors: log.errors.concat(await f.evaluate(() => window.__err || [])) }
      if (no === 0) {
        // complete a glossary click: should navigate the app to the glossary anchor
        await scrollIn(f, '.lg-remember a[data-gl]')
        await f.locator('.lg-remember a[data-gl]').first().click()
        await pg.waitForURL(/\/academy\/glossary#term-/, { timeout: 5000 }).catch(() => {})
        await pg.waitForTimeout(1200)
        res.glossaryNav = { url: pg.url().replace(base, ''), puts }
        await shot(pg, 'glossary-from-lesson-1440')
      }
      await pg.close()
    }
    await ctx.close()
    // 375 lesson 2 exercises
    {
      const c = await browser.newContext({ viewport: { width: 375, height: 812 }, deviceScaleFactor: 2, hasTouch: true })
      const { pg } = await openPage(c, base, '/academy/lesson/2')
      const f = await frameOf(pg)
      for (const s of ['#s-pod', '#s-eld']) { await scrollIn(f, s); await pg.waitForTimeout(900); await shot(pg, `lesson-02-${s.slice(3)}-375`) }
      await f.evaluate(() => { const d = document.querySelector('.lg-box details'); if (d) d.open = true })
      await scrollIn(f, '.lg-box'); await pg.waitForTimeout(900); await shot(pg, 'lesson-02-lugat-block-375')
      res.lesson2_375_overflow = await f.evaluate(() => document.documentElement.scrollWidth - innerWidth)
      await c.close()
    }
    // Glossary page
    for (const [w, h, theme] of [[1440, 900, 'dark'], [1440, 900, 'light'], [375, 812, 'dark'], [375, 812, 'light'], [768, 1024, 'dark']]) {
      const c = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: w < 500 ? 2 : 1 })
      const { pg, log } = await openPage(c, base, '/academy/glossary', { theme })
      await pg.waitForTimeout(700)
      await shot(pg, `glossary-${w}-${theme}`)
      const r = { cards: await pg.locator('[id^="term-"]').count(), overflow: await pg.evaluate(() => document.documentElement.scrollWidth - innerWidth), errors: log.errors }
      if (w === 1440 && theme === 'dark') {
        await pg.locator('input').first().fill('jo‘natuvchi'); await pg.waitForTimeout(400)
        r.searchUz = await pg.locator('[id^="term-"]').count(); await shot(pg, 'glossary-1440-search-uz')
        await pg.locator('input').first().fill('detention'); await pg.waitForTimeout(400)
        r.searchEn = await pg.locator('[id^="term-"]').count()
      }
      if (w === 375 && theme === 'dark') {
        await pg.goto(base + '/academy/glossary#term-detention'); await pg.waitForTimeout(1500)
        r.anchorTop = await pg.evaluate(() => Math.round(document.getElementById('term-detention')?.getBoundingClientRect().top ?? -1))
        await shot(pg, 'glossary-375-anchor-detention')
      }
      res[`glossary-${w}-${theme}`] = r
      await c.close()
    }
  } finally { await browser.close(); srv.close() }
  fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify(res, null, 2))
  console.log(JSON.stringify(res, null, 2))
}
eval(src + ';(' + main.toString() + ')()')
