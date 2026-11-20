# Yangi brend dizayni — v1 rejasi (ranglar + shriftlar)

> **Claude Code uchun:** `CLAUDE.md` dagi BOSS tartibida bajaring. Branch: **frontend** repoda
> `feature/academy-v1` dan yangi `feature/brand-v1` oching (Academy ham yangi dizaynda chiqishi uchun).
> Backend'ga tegmang. Bu reja faqat **ranglar va shriftlar**. Logo va sayt NOMI keyinroq o'zgaradi —
> hozir ularga tegmang (faqat 6-faza: kelajakda oson almashtirish uchun joy tayyorlash).

## 1. Brend (foydalanuvchi tasdiqlagan, YAKUNIY)
| Nomi | HEX | Vazifasi |
|---|---|---|
| Midnight Core | `#0B1020` | asosiy fon, navigatsiya |
| Graphite Panel | `#151C2F` | kartochkalar, panellar, UI |
| Electric Lime | `#B7FF3C` | CTA, urg'ular, asosiy elementlar |
| Signal White | `#F7F9FC` | matn, och sirtlar |
| Steel Gray | `#7E8799` | ikkilamchi matn, ikonkalar, chegaralar |

Shriftlar: **Space Grotesk** (Bold/Semibold) — sarlavhalar, katta urg'ular, UI yorliqlari;
**Inter** (Regular/Medium) — asosiy matn, interfeys, ta'lim kontenti. Raqam/ID uchun mavjud
**IBM Plex Mono** saqlansin (`.mono`).

## 2. Hozirgi holat (men tekshirdim, qayta kashf qilmang)
- Barcha ranglar `frontend/src/theme/tokens.css` da CSS o'zgaruvchilari: `:root[data-theme="dark"]` va
  `:root[data-theme="light"]`. Hardcoded rang deyarli yo'q (faqat `pages/Login.css` va tokens).
- Dark accent allaqachon lime (`#D9F35C`), light accent esa ko'k va krem fon. Holat ranglari
  (`--green/--amber/--red/--blue`, `*-bg`, `*-strong`) mavjud.
- Shrift `src/index.css` da Google Fonts'dan: Inter + IBM Plex Mono.
Demak ish asosan **o'zgaruvchi qiymatlarini** almashtirish. Komponentlarni qayta yozmang.

## 3. Faza 1 — Dark theme tokenlari (asosiy tema)
`:root[data-theme="dark"]` ni quyidagicha yangilang (qiymatlar taklif; **kontrastni tekshirib** moslang):
- `--bg #0B1020`, `--panel #151C2F`, `--panel-2 #1B2338`, `--panel-3 #222B42`,
  `--border #2A3350`, `--border-soft #1E2639`.
- `--text #F7F9FC`, `--text-2 #A7B0C2` (Steel Gray'ning yorqinroq hosilasi: kichik matnlar uchun),
  `--text-3 #7E8799` (Steel Gray — faqat `--bg`/`--panel` ustida, ikkilamchi/ikonka).
- `--accent #B7FF3C`, `--accent-dim` — lime'ning shaffof tusi (`rgba(183,255,60,.14)` yoki unga teng
  qattiq rang), `--accent-deep` — lime gradient oxiri (biroz to'qroq lime), `--on-accent #0B1020`.
- Holat ranglari (`--green/--amber/--red/--blue`) **o'zgarmaydi**, faqat navy fonda o'qilishini
  tekshiring. `--green` lime bilan aralashmasin: lime = harakat/urg'u, yashil = holat ("ontime/done").
- Qolgan o'zgaruvchilar (`--scrim`, `--shadow`, `--violet`…) mos ravishda kerak bo'lsa moslansin.
**Kontrast qoidasi (WCAG AA):** oddiy matn ≥ 4.5:1, katta matn va ikonka ≥ 3:1 — har bir
`--text/--text-2/--text-3` ni `--bg`, `--panel`, `--panel-2`, `--panel-3` ustida hisoblang (skript yozing:
`frontend/scripts/check-contrast.mjs`, natijani hisobotga qo'shing). Yetmagan juftlikda matn rangini
yorqinlashtiring, fonni emas.

## 4. Faza 2 — Light theme (yangi, brenddan hosila)
Brendda och tema yo'q, shuning uchun hosila qiling (foydalanuvchi keyin sozlaydi):
- `--bg #F7F9FC` (Signal White), `--panel #FFFFFF`, `--panel-2 #EEF1F7`, `--panel-3 #E4E9F2`,
  `--border #D5DBE8`, `--text #0B1020`, `--text-2 #4A5468`, `--text-3 #6B7487`.
- ⚠ **Lime oq fonda ko'rinmaydi (1.1:1).** Light'da `--accent` = `#0B1020` (to'q navy: asosiy tugma foni,
  havola, focus halqasi), `--on-accent #F7F9FC`. Lime light'da faqat **to'ldirilgan chip/urg'u foni**
  sifatida, ustidagi matn Midnight. Buning uchun ikkala temada ham ishlaydigan ikkita yangi token qo'shing:
  `--lime #B7FF3C`, `--on-lime #0B1020` (lime fon kerak bo'lgan joylarda).
- Holat ranglari light uchun mavjud qiymatlar saqlansin, kontrast tekshirilsin.
- Eski krem/ko'k palitra to'liq olib tashlansin.
`ThemeProvider` mantig'iga tegmang. Dark — standart.

## 5. Faza 3 — Shriftlar
- `src/index.css` dagi Google Fonts `@import` o'rniga **o'z serveridan yuklash**: `@fontsource-variable/space-grotesk`
  va `@fontsource-variable/inter` (yoki `@fontsource/ibm-plex-mono` — mavjud), `main.jsx`/`index.css` da
  import. Sabab: kelajakdagi offline/PWA va maxfiylik; Google'ga tashqi so'rov qolmasin.
- Tokenlar: `--font-display: 'Space Grotesk Variable','Inter Variable','Inter',sans-serif`,
  `--font-body: 'Inter Variable','Inter',sans-serif`. `body` — `--font-body`.
- Space Grotesk qayerga: sahifa sarlavhalari (`.page-title`/h1–h3), sidebar brend va bo'lim nomlari,
  tugma yorliqlari va tab'lar, KPI raqamlari katta ko'rinishda (agar mono emas bo'lsa), Academy
  sarlavhalari. Matn, jadval, forma — Inter. Vazn: 600–700. Sarlavhalarda `letter-spacing: -0.01em`
  kabi nozik sozlash mumkin.
- ⚠ **O'zbekcha belgilar testi:** `oʻ`, `gʻ`, `ʼ`, `’`, `‘` Space Grotesk'da to'g'ri chiqishini tekshiring
  ("Oʻzbekcha gʻoya, oʻqituvchi, qaydʼnoma"). Glif yetishmasa brauzer `Inter` ga o'tadi (stack to'g'ri
  bo'lsa) — bu qabul qilinadi, lekin hisobotda aytilsin.
- Jadval/raqam ustunlarida tekis raqamlar: `font-variant-numeric: tabular-nums`.

## 6. Faza 4 — Qolgan qattiq ranglar
`grep` bilan `src` ichida `#hex`, `rgb(`, `rgba(`, `hsl(` va nomli ranglarni qidiring (ayniqsa
`pages/Login.css`, **xarita (maplibre) stili va rang konstantalari**, Recharts/GSAP rang literallari,
SVG `fill/stroke`). Har birini tokenga o'tkazing (CLAUDE.md: hardcoded rang yo'q). Xarita fonini va
yo'l/chegara ranglarini yangi navy palitraga moslang, o'qilishi buzilmasin.

## 7. Faza 5 — Academy darslarini yangi dizaynga
Darslar o'zi-yetarli HTML (yashil "highway EXIT" uslubi, Overpass/Inter/JetBrains Mono). Manba fayllarga
(`course/week-*/…`) tegmang — `frontend/scripts/sync-course.mjs` in'ektsiya tizimiga (v2 dan mavjud:
`academy-inject`, `academy-fx.*`) yangi `academy-brand.css` qo'shing (belgilangan blokda, idempotent):
- Avval darslarning `:root` o'zgaruvchilarini o'qing (1, 6, 12-darslar) va ularni brend ranglariga
  **xaritalang** (fon → Midnight, kartalar → Graphite, urg'u → Lime, matn → Signal White/Steel Gray).
  Light rejim (`prefers-color-scheme`) ham bo'lsa, 4-fazadagi light qiymatlar bilan moslang.
- EXIT belgisi: Graphite fon, lime chegara/yorliq; "O'TILDI ✓" muhri lime foni va Midnight matn;
  hero sahnasi tun navy; yo'l belgilari lime/white.
- Sarlavhalar Space Grotesk, matn Inter (Overpass o'rniga), raqamlar JetBrains Mono qoladi.
  Shriftlar frontendning o'z fayllaridan (`/fonts/…` ga nusxalab yoki fontsource'dan) berilsin,
  darslarga Google Fonts havolasi qo'shilmasin.
- Hech bir dars matni, mantig'i yoki JS'iga tegilmaydi; faqat ko'rinish.
`academy-fx.css` animatsiyalarida qattiq ranglar bo'lsa, ularni ham tokenga/yangi rangga o'tkazing.

## 7b. Faza 6 — Brend nomi va logo uchun joy (qiymatlarni O'ZGARTIRMANG)
Keyingi qadamda nom va logo almashadi. Hozir faqat tayyorgarlik: `frontend/src/brand.js` yarating
(`name`, `shortName`, `tagline`, `logoAlt`) — **hozirgi qiymatlar bilan** ("DispatchSim", "DS" …). Sidebar/
Login/Academy sarlavhasi/`<title>`/favicon'dagi qattiq yozilgan nom va monogramma o'rniga shu
konstantalarni ishlating (CLAUDE.md: hardcoded UI matn yo'q). Natija vizual jihatdan **bir xil** bo'lsin.
Shiorlar ("Train Like It's Real", "Master the Market") **simulyator UI'ga kiritilmaydi** — "Training/Test/
Score" so'zlari simulyatorda taqiqlangan; ular faqat promo/landing/Academy uchun.

## 8. Qabul mezonlari (reviewer tekshiradi)
1. Dark (standart) va light temalar ikkala yangi palitrada; eski krem/ko'k qolmagan; ThemeProvider ishlaydi.
2. `check-contrast.mjs` natijasi: barcha matn/fon juftliklari AA (4.5:1 / 3:1) o'tadi yoki istisno
   asoslangan holda hisobotda.
3. `grep` — `src` da tokendan tashqari qattiq rang yo'q (tokens.css va asoslangan istisnolar bundan mustasno).
4. Shriftlar o'z serveridan; tarmoq so'rovlarida `fonts.googleapis.com` yo'q (frontend va darslarda);
   sarlavhalar Space Grotesk, matn Inter; o'zbekcha belgilar tekshirilgan.
5. Skrinshotlar (dark + light, desktop 1360 va telefon 390): Login, Dashboard, Loads, Load Board,
   Dispatch Board, Broker Chat, Tracking/Map, Finance, Fleet, Admin, Academy (Home, Lesson, Class, Mentor)
   va 3 ta dars (1, 6, 12). Hech qayerda o'qib bo'lmaydigan kontrast, siniq layout yoki "tasodifiy" eski rang yo'q.
6. Holat ranglari (ontime/warn/crit/done) lime'dan aniq ajraladi.
7. Darslar ko'rinishi yangilangan, lekin matn va interaktivlik o'zgarmagan (1 ta dars smoke test:
   mashq, progress, toast ishlaydi); `sync-course` qayta ishga tushganda in'ektsiya takrorlanmaydi.
8. Simulyator UI'da taqiqlangan so'zlar yo'q (`check:test-leaks` kabi mavjud tekshiruvlar o'tadi);
   `npm run lint` va testlar o'tadi; build xatosiz.
9. `brand.js` qo'shilgan, vizual natija avvalgidek.

## 9. Hisobotda aytilsin
Nimalar o'zgardi (token jadvali: eski → yangi), kontrast hisoboti, light tema qarorlari (foydalanuvchi
sozlashi mumkin), Space Grotesk'da yetishmagan glif bo'lsa — qaysi, topilgan qattiq ranglar soni,
skrinshotlar yo'li, va foydalanuvchi ko'rishi uchun qadamlar.
