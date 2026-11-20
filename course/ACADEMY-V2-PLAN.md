# DispatchSim Academy — v2 rejasi (to'liq ekran, ikki rejim, animatsiya)

> **Claude Code uchun:** `ACADEMY-V1-PLAN.md` (v1) tayyor va `feature/academy-v1` branch'ida (frontend va
> backend ikkala repoda). Shu branch'da davom eting; har faza alohida commit. `CLAUDE.md` dagi BOSS
> tartibiga amal qiling. Bu reja **asosan frontend**: backend va bazaga tegmang (migratsiya yo'q).
> Darslarning manba fayllariga (`course/week-*/lesson-*/interactive.html`) **qo'l tegizmang** — barcha
> o'zgarishlar `frontend/scripts/sync-course.mjs` nusxalash paytida in'ektsiya orqali kiritiladi.

## 0. Muammo (foydalanuvchi skrinshoti, `/academy/lesson/1`)
1. Dars kichik iframe oynasida, ichki skroll bor, sidebar va yon panellar joyni olgan.
2. "Mustaqil / Darsda" tugmasi ikki joyda (shell sarlavhasida va dars ichida) va ikkalasi ham hamma
   uchun ko'rinadi.
3. "Uyda" va "Darsda" bitta sahifaning ikki ko'rinishi sifatida aralashib ketgan, aslida ular boshqa
   tajribalar.
4. Animatsiyalar kuchsiz.

## 1. Qarorlar (o'zgartirmang)
1. **Uyda (o'quvchi):** `/academy/lesson/:no` — mustaqil rejim. O'quvchi rejim tugmasini ko'rmaydi;
   rejim doim `self` (kirishda `writeMode(no,'self')`).
2. **Darsda (mentor):** alohida marshrut `/academy/class/:no` — faqat `user.isMentor || user.isAdmin`
   (aks holda `/academy/lesson/:no` ga qaytaring). O'quvchi uchun bu rejimga kirish yo'li yo'q.
3. Hozirgi shell'dagi "Mustaqil/Darsda" segmenti `AcademyLesson` sarlavhasidan **olib tashlansin**.
   Mentor/admin uchun o'rniga bitta tugma: "Darsda ochish" → `/academy/class/:no`.
4. Dars ichidagi o'z "Mustaqil/Darsda" tugmasi embed rejimida yashirinadi (2-bo'lim, in'ektsiya).
5. Animatsiya — **bir joydan** (`frontend/scripts/academy-fx.*`), 12 darsga sync paytida in'ektsiya
   qilinadi. Kutubxonasiz (CSS + Web Animations API + IntersectionObserver). Faqat `transform`/`opacity`.
   `prefers-reduced-motion` da animatsiya o'chadi (holat darhol ko'rinadi).

## 2. Faza A — to'liq ekranli dars ("fokus rejimi")
`sync-course.mjs` har dars nusxasiga `</head>` oldidan ikkita blok qo'shadi (idempotent, belgilangan
`<!-- academy:inject -->` ... `<!-- /academy:inject -->` oralig'ida, qayta ishga tushirganda takrorlanmasin):
- `<style>`: `body.embed .mode{display:none!important}` (lessondagi rejim tugmasi) va kerak bo'lsa
  `body.embed` uchun yon bo'sh joylarni moslash.
- `<script>`: `window.parent!==window` bo'lsa `document.body.classList.add('embed')`.
Frontend:
- `AcademyShell` ga `focus` varianti: `/academy/lesson/*` va `/academy/class/*` da **Sidebar yig'iladi/
  yashiriladi**, yuqori panel faqat: ← "Hamma darslar", dars nomi, (mentor uchun) "Darsda ochish",
  panellar tugmalari. Simulyator yorliqlari (Loads/Load Board/Map) va soatlar bu sahifalarda yashirilsin
  (ular `lesson.simulatorPath` tugmasida bor).
- Iframe: kenglik 100%, balandlik `calc(100dvh - <yuqori panel>)`, **sahifaning o'zida ortiqcha skroll yo'q**
  (skroll faqat darsning ichida, bitta joyda). `ac-lesson` ikki ustunli gridi o'rniga dars to'liq kenglikda.
- Yon panel (Topshiriq / Maslahatchi / Mentor izohlari) — **ochiladigan drawer** o'ngda (3 ta tugma:
  Topshiriq, Maslahatchi, Izohlar; ochiq panel iframe ustiga chiqadi, Esc bilan yopiladi). Telefonda
  (≤ 700px) pastdan chiqadigan bottom sheet. Mavjud `Advisor` va izoh logikasi o'zgarmaydi, faqat joyi.
- Progress sinxronlash (`sync`, `hydrateFromServer`, `ensureStorageOwner`) **o'zgarmaydi** — buzmang.

## 3. Faza B — "Darsda" mentor rejimi (`/academy/class/:no`)
Maqsad: proyektorda mentor dars o'tadi. Bir vaqtda bitta bo'lim ("EXIT"), katta shrift, o'quvchi
panellarisiz.
**In'ektsiya (har darsda, `present` parametri bilan):** URL `?present=1` bo'lganda:
1. Skript eng boshida (dars skriptlaridan oldin) `Storage.prototype.getItem/setItem/removeItem` ni
   o'rab, `ds-l` bilan boshlanuvchi kalitlarni `ds-cls-l...` ga yo'naltiradi → mentor sinfda mashqlarni
   bajarsa ham **o'z progressi ruxsatsiz o'zgarmaydi** va o'quvchilar ma'lumotiga tegmaydi.
   Sinf rejimiga kirishda shell `ds-cls-*` kalitlarini tozalaydi (har dars toza boshlanadi).
2. `body.teach.present` klasslari qo'yiladi (dars CSS'ida `body.teach` allaqachon mavjud: `--fs:19px`,
   `.teach-only` ko'rinadi, `.self-only` yashirinadi). Qo'shimcha: `body.present{--fs:22px}` va
   `.bar`/route-nav yashiriladi; ichki header o'rniga shell boshqaradi.
3. Bo'limlar ro'yxati: `hero` (indeks 0, "Kirish") + har `section.sec` (indeks 1..7, `data-sec`,
   sarlavha `h2`, vaqt `.time` matnidan daqiqa) + `finish`/`mentor` (oxirgi, "Yakun"). Faqat joriy bo'lim
   ko'rinadi (`display:none` qolganlarida), almashganda yumshoq fade.
4. Aloqa — `postMessage` (same-origin, lekin `event.origin` tekshirilsin):
   - lesson → shell: `{type:'ds-sections', items:[{index,id,title,minutes}]}` yuklanganda.
   - shell → lesson: `{type:'ds-goto', index}`.
**Shell (`AcademyClass.jsx`):** to'liq ekran, ustida yupqa, avtomatik yashirinadigan boshqaruv paneli:
EXIT stepper (Kirish, 1..7, Yakun) bosiladigan; ← → tugmalari (klaviatura ham: ←/→/PageUp/PageDown);
**bo'lim taymeri** (har bo'limning `minutes` qiymatidan teskari sanoq, to'xtatish/qayta boshlash,
tugasa yumshoq ogohlantirish); **A− / A+** shrift o'lchami (`--fs` ni yozadi, `localStorage` da mentor
afzalligi); **To'liq ekran** (Fullscreen API, `F` tugmasi); "Chiqish" → `/academy/lesson/:no`.
"Guruhga savol" bloklari (`.ask.teach-only`) sinf rejimida doim ko'rinadi — alohida ajratib, katta qilib.
`AcademyHome` kartalarida va `MentorDashboard` da mentor uchun "Darsda" tugmasi → `/academy/class/:no`.
**Keyingi bosqichga qoldiring (qilmang):** o'quvchilar jonli progressini sinfda ko'rsatish, har dars uchun
mentor yozuvlari (presenter notes) — faqat kengaytirish joyi qoldirilsin (`items[].notes` maydoni).

## 4. Faza C — animatsiya qatlami (hamma 12 darsga)
Manba: `frontend/scripts/academy-fx.css` va `academy-fx.js`; `sync-course.mjs` ularni har darsga
in'ektsiya qiladi (inline, tashqi kutubxonasiz). Mavjud dars klasslariga tayanadi: `.sec`, `.sign`,
`.stamp`, `.card`, `.tl`, `.bignums .big`, `.rules .rule`, `.scene`, `.prog-fill`, `.route a`, `.opt`,
`.fb`, `.finish`, `.toast`. Har bir dars biroz farq qilishi mumkin — **avval 1, 6 va 12-darsda klass
nomlarini tekshiring** va mos kelmasa, selektorlarni moslang.
Effektlar (hammasi 150–600 ms, `cubic-bezier(.2,.7,.2,1)` kabi yumshoq, Linear/Vercel/Notion hissi):
1. **Bo'lim paydo bo'lishi:** `.sec` ko'rinishga kirganda ichki kartalar ketma-ket (stagger 60 ms) pastdan
   8px siljib fade-in. Bir marta.
2. **EXIT belgisi:** `.sign` chapdan 12px siljib kirsin; ikonka bir marta yorqin "yonib" o'chsin.
3. **"O'TILDI ✓" muhri:** `.stamp` paydo bo'lganda katta (1.6×) dan joyiga "tushib" turadi, biroz aylanib
   (−6° → −3°), 120 ms "urilish" bounce; bir martalik.
4. **Hero sahna (`.scene`):** truck yo'l bo'ylab sekin yurib turadi (loop), g'ildiraklar aylanadi, yo'l
   chiziqlari harakatlanadi, belgilar (`HEAD/$$$` kabi) ketma-ket nafas oladi, yulduzlar miltillaydi.
   Ekrandan tashqarida bo'lsa (IntersectionObserver) yoki tab yashirin bo'lsa **pauza**.
5. **Raqamlar:** `.bignums .big b` (yoki `output`) ko'rinishga kirganda 0 dan sanab chiqadi (formatni
   saqlab: `$`, `,`, `%`, `/mil`). Kalkulyator sliderlari o'zgarganda sakramasin, 200 ms interpolyatsiya.
6. **Progress:** `.prog-fill` kengayishi silliq (easing); route nav nuqtasi bajarilganda "pop".
7. **Mashq qayta aloqasi:** to'g'ri javob — yumshoq yashil puls; xato — 2 marta 4px titrash (shake);
   `.fb` matni pastdan fade; toast pastdan sirg'alib kirib chiqadi.
8. **Timeline (`.tl`):** chiziq yuqoridan pastga "chizilib" boradi, elementlar ketma-ket ochiladi.
9. **Yakun (`.finish.won`):** 7/7 bo'lganda yengil konfetti/nuqtalar (CSS, 1.2 s, bir marta).
Sifat qoidalari: 60 fps; `will-change` faqat animatsiya paytida; layout-ni buzuvchi xususiyatlar
(width/height/top/left) animatsiya qilinmaydi (progress bar bundan mustasno — `transform:scaleX`);
`prefers-reduced-motion: reduce` da hammasi o'chadi; sinf rejimida (`present`) animatsiyalar bir oz
kattaroq, lekin bo'lim almashganda faqat fade.

## 5. Qabul mezonlari (reviewer tekshiradi)
1. `/academy/lesson/1` da dars sahifaning deyarli butun kengligida, **ikki karra skroll yo'q**; sidebar
   yashirin; drawer'dagi 3 panel ishlaydi (Esc, telefonda bottom sheet).
2. O'quvchi hisobida "Mustaqil/Darsda" tugmasi **yo'q** (na shell'da, na dars ichida); `/academy/class/1`
   ga kirsa `/academy/lesson/1` ga qaytariladi.
3. Mentor/admin: "Darsda ochish" → `/academy/class/1`: bir vaqtda bitta bo'lim, ←/→ ishlaydi, taymer,
   A−/A+, to'liq ekran; "Guruhga savol" ko'rinadi.
4. Sinf rejimida bajarilgan mashqlar mentorning **oddiy** progressini o'zgartirmaydi (`ds-l*` kalitlari
   o'zgarmagan), sinfdan chiqib qayta kirilganda toza boshlanadi.
5. Progress sinxronlash v1 dagidek ishlaydi (2 EXIT → bazada `academy_progress`).
6. Animatsiyalar 12 darsning hammasida ishlaydi; `prefers-reduced-motion` da o'chadi; konsolda xato yo'q;
   masofaviy kutubxona yuklanmaydi; Chrome DevTools Performance'da uzoq freymlar yo'q.
7. 390px kenglikda gorizontal skroll yo'q (ham dars, ham sinf rejimida), dark va light theme ishlaydi.
8. `sync-course.mjs` qayta ishga tushirilganda in'ektsiya **takrorlanmaydi** (fayl o'lchami o'smaydi).
9. `npm run lint` va testlar o'tadi; sync/in'ektsiya mantig'i uchun kamida bitta test (belgilar
   mavjudligi, idempotentlik).

## 6. Hisobotda aytilsin
Qaysi dars klass nomlari mos kelmadi va qanday moslandi; nima qoldirildi; foydalanuvchi ko'rishi uchun
qadamlar (o'quvchi hisobi va mentor hisobi bilan `/academy/lesson/1`, `/academy/class/1`).
