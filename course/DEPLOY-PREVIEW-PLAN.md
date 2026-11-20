# Push, Vercel preview va kursni AI bilan tekshirish — reja

> **Claude Code uchun:** `CLAUDE.md` dagi BOSS tartibida bajaring. Maqsad: Academy (kurs) va yangi
> dizaynni **jonli saytga tegmasdan** ko'rish mumkin bo'ladigan preview muhitini tayyorlash, so'ng
> kursni AI bilan tekshirish. Bu fayl `course/DEPLOY-PREVIEW-PLAN.md` da turadi.

## 0. Qattiq qoidalar (buzmang)
1. **`main` ga push yoki merge QILMANG.** Jonli (Production) bazaga migratsiya QILMANG. Vercel'ning
   **Production** muhit o'zgaruvchilarini o'zgartirmang. Force-push (`-f`) yo'q.
2. Maxfiy qiymatlar (`DATABASE_URL`, `JWT_SECRET`, kalitlar) hech qachon chatga, hisobotga, commit'ga yoki
   logga yozilmasin. Faqat o'zgaruvchi **nomlari** va manzilning oxirgi qismi (host) ko'rsatilsin.
3. Tasdiq kerak bo'lgan qadamlar (foydalanuvchi aniq "ha" demaguncha to'xtang): Neon'da yangi branch
   yaratish, Vercel o'zgaruvchilarini yozish, jonli bazaga har qanday yozish, `main` ga merge.
   Bloklanmang: `06-Pending-Approval/` ga yozing va tasdiqsiz qismlarni davom ettiring.

## 1. Tayyorgarlik (tasdiqsiz)
- Har uch repoda `git status` toza ekanini tekshiring: `frontend` (`feature/brand-v1`, undan ichida
  `feature/academy-v1` ishi ham bor), `backend` (`feature/academy-v1`), asosiy `logistika`.
- Asosiy repo hozir `fix/broker-deal-phrase-…` branch'ida va `course/` papkasi commit qilinmagan.
  `main` dan yangi **`feature/course`** branch oching va **faqat `course/`** ni commit qiling
  (`Claude outputs/`, `reports/`, videolar va boshqa tasodifiy fayllar kirmasin; `.gitignore` ni tekshiring).
- Hech qanday maxfiy fayl (`.env`, kalitlar) commit'da yo'qligini `git diff --stat` va qidiruv bilan tasdiqlang.

## 2. Push (tasdiqsiz: `feature/*` ga ruxsat bor)
```
frontend: git push origin feature/academy-v1 feature/brand-v1
backend:  git push origin feature/academy-v1
logistika: git push origin feature/course
```
Push'dan so'ng Vercel GitHub integratsiyasi **preview** deploy yaratadi (loyihalar:
`dispatchsim-frontend`, `dispatchsim-backend`; ikkalasi allaqachon GitHub'ga ulangan). Preview
manzillarini Vercel dashboard yoki `vercel` CLI / MCP (`list_deployments`) orqali toping.
Taxminiy shakl: `dispatchsim-<backend|frontend>-git-<branch>-azizbek16.vercel.app`.

## 3. Staging baza (⛔ tasdiq kerak)
Academy `078_academy.sql` migratsiyasini talab qiladi; u deploy paytida avtomatik **ishlamaydi**
(`npm run migrate` qo'lda). Jonli bazaga tegmaslik uchun:
1. Neon konsolida jonli bazadan yangi **branch** yarating: `staging-academy` (yoki `neonctl branches create`,
   agar o'rnatilgan va ruxsat bo'lsa). Bu jonli ma'lumotning nusxasi — ya'ni **haqiqiy foydalanuvchi
   ma'lumoti nusxasi**: unga kirishni cheklang, ishdan so'ng branch'ni o'chirishni hisobotda eslatib qo'ying.
2. Staging `DATABASE_URL` ni oling (chatga yozmang).
3. Backend papkasida, **avval maqsad staging ekanini tekshirib** (host/branch nomi production'dan farq
   qilishini solishtiring, chiqarmay), migratsiyani ishga tushiring:
   `DATABASE_URL=<staging> npm run migrate`. Keyin mentor bering:
   `DATABASE_URL=<staging> npm run grant:mentor -- <foydalanuvchi emaili>`.
4. Migratsiya jonli bazada **ishlamaganini** tasdiqlang (production'da `academy_*` jadvallari yo'q).

## 4. Preview muhit o'zgaruvchilari (⛔ tasdiq kerak; faqat PREVIEW muhiti, imkon bo'lsa branch'ga biriktirilgan)
Backend (`feature/academy-v1` preview):
- `DATABASE_URL` = staging, `CORS_ORIGIN` = frontend preview manzili (to'liq, `https://…`),
  `JWT_SECRET` = **preview uchun alohida** yangi qiymat, `NODE_ENV=production`,
  qolgan majburiy o'zgaruvchilar (DEPLOY.md dagi ro'yxat: `OPS_TICK_SECRET`, `CRON_SECRET`, chat/AI kaliti
  agar kerak) — qiymatlarni Production'dan ko'chirib chiqarmang, preview uchun yangi/mos qiymat bering.
Frontend (`feature/brand-v1` preview):
- `VITE_API_URL` = backend preview manzili. Bu **build vaqtidagi** o'zgaruvchi: o'zgartirgandan keyin
  preview'ni **qayta deploy** qiling.
Eslatma: Vercel cron faqat Production'da ishlaydi va tashqi `/ops/tick` rejalashtiruvchi faqat
production'ni chaqiradi — staging'da simulyator vaqti yurmaydi (qabul qilinadi; hisobotda ayting).
⚠ Ikkala loyihada ham Vercel Authentication (SSO) **o'chiq**, preview manzillari ommaviy. Staging bazada
haqiqiy foydalanuvchi nusxasi borligi uchun: preview'ga Vercel Authentication yoqishni **taklif qiling**
(foydalanuvchi qaror qiladi) yoki bazani anonimlashtirishni tavsiya qiling.

## 5. Preview'da duman testi
Frontend preview'da (desktop 1360 va telefon 390; dark va light):
1. Login, Dashboard, Loads, Load Board, Broker Chat — ochiladi, xato yo'q, yangi dizayn.
2. `/academy`: 12 dars ro'yxati; `/academy/lesson/1…12` — har biri yuklanadi, konsolda xato yo'q.
3. Progress: darsda 2 ta EXIT bajaring → `academy_progress` (staging) da yozuv paydo bo'ladi, sahifa
   yangilanganda saqlanadi.
4. Mentor: `/academy/mentor` — kohorta, o'quvchi qo'shish, jadval, izoh; o'quvchi hisobi `/academy/mentor`
   ga kira olmaydi; `/academy/class/1` faqat mentorga.
5. Tarmoq: `fonts.googleapis.com` ga so'rov yo'q; shriftlar o'z serveridan.
6. `check:test-leaks` va mavjud testlar; simulyator UI'da taqiqlangan so'zlar yo'q.

## 6. Kursni AI bilan tekshirish (preview manzilda)
Natijalar `reports/course-review-<sana>/` ichiga: `README.md` (umumiy), skrinshotlar, har dars uchun jadval.
**Darslarning matni va mantig'iga o'zgartirish kiritmang** — faqat hisobot va taklif qilingan tuzatishlar.
**A. Texnik tekshiruv (Playwright, `frontend/scripts/review-course.mjs`):** har dars uchun desktop 1360
   va telefon 390 da: yuklanish, `pageerror`/`console.error`, gorizontal overflow, shriftlar yuklangani
   (`document.fonts`), barcha bo'limlarni aylantirib chiqish, har bo'limdagi `.opt`/tugmalar mavjudligi,
   kamida bitta mashqni bosib qayta aloqa chiqishini tekshirish; `@axe-core/playwright` bilan
   kirish imkoniyati va kontrast skanerlash. Dark va light, `prefers-reduced-motion`.
**B. Mazmun/fakt tekshiruvi:** har dars HTML'idan matnni oddiy matnga chiqaring. Dars pastidagi manbalar
   (footer) va qidiruv bilan raqam va qoidalarni solishtiring: jadval — *da'vo | manba | xulosa
   (to'g'ri / tasdiqlanmagan / noto'g'ri) | taklif*. **Birinchi navbatda 4 va 5-darslar** (raqamlar hali
   haqiqiy ma'lumot bilan tekshirilmagan), keyin 3 (HOS), 8, 9. O'quv misollari ("o'quv raqami") deb
   belgilanganlar xato emas, lekin real bozorga qo'pol zid bo'lsa belgilang.
**C. "Yangi o'quvchi" tekshiruvi:** persona — o'zbek tilida o'qiydigan, AQSh logistikasini bilmaydigan,
   ingliz tili B1 bo'lgan kattalar o'quvchisi. Har darsni o'qib: tushunarsiz joylar, noaniq atamalar
   (lug'at yetarlimi), vaqt (130 daqiqaga sig'adimi), mashq qiyinligi, uzun bo'limlar. Natija har dars uchun
   "eng yaxshi 3 / eng muammoli 3" ro'yxati.
Cheklov: AI haqiqiy o'quvchini va AQSh dispatcheri mutaxassisini almashtirmaydi — hisobotning oxirida
mutaxassis (tajribali dispatcher) ko'rib chiqishi kerak bo'lgan savollar ro'yxati bo'lsin.

## 7. Qabul mezonlari
1. Uch repoda branch'lar GitHub'da, `main` o'zgarmagan, jonli sayt va jonli baza o'zgarmagan.
2. Frontend va backend preview'lar READY; frontend backend preview'ga ulangan; staging bazada migratsiya bor.
3. Duman testi (5-bo'lim) o'tdi yoki muammolar aniq hisobotda.
4. Kurs tekshiruvi hisoboti (A, B, C) tayyor, har topilma uchun tuzatish taklifi bor.
5. Hech qanday maxfiy qiymat chiqarilmagan.

## 8. Hisobotda aytilsin
Preview manzillar (frontend va backend), staging baza nomi (qiymatsiz), qo'yilgan o'zgaruvchilar **nomlari**,
duman testi natijasi, kurs tekshiruvi xulosasi, hal bo'lmagan masalalar, va **jonli sayt uchun keyingi
(tasdiq kerak) qadamlar**: (a) jonli bazada `078` migratsiyasi, (b) `main` ga merge va production deploy,
(v) staging branch'ni o'chirish.
