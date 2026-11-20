# DispatchSim Academy — v1 rejasi (localhost)

> **Claude Code uchun:** bu faylni oxirigacha o'qing, so'ng `CLAUDE.md` dagi BOSS tartibida
> (tashxis → planner → coder → reviewer → xotira → hisobot) bajaring. Maqsad — v1 ni
> `localhost` da ishga tushirib, foydalanuvchiga ko'rsatish. Hozircha deploy, PWA va offline YO'Q.

## 1. Maqsad
12 darslik "US Logistics Academy" kursini DispatchSim loyihasining **ichiga** qo'shish: bitta
login, bitta backend, bitta frontend. O'quvchi darsni Academy'da o'qiydi, dars topshirig'ini
simulyatorda bajaradi. **Mentor — dars o'tadigan inson (o'qituvchi).** **Dispatcher-maslahatchi —
o'quvchiga dars paytida yordam beradigan yordamchi** (mentorning o'rnini bosmaydi).

## 2. Qarorlar (o'zgartirmang, savol bo'lsa foydalanuvchidan so'rang)
1. Academy — frontend ichida alohida bo'lim: `/academy/*`, o'z shell'i bilan (AdminShell,
   FleetShell, FinanceShell naqshi bo'yicha: `AcademyShell`). Simulyator ish maydoniga aralashmaydi.
2. ⛔ "Simulation/Scenario/Score/Training/Test" taqiqi **simulyator ish maydoni** uchun. Academy —
   alohida o'quv qatlami: bu yerda matn **o'zbek tilida**, "dars", "test", "ball" so'zlari mumkin.
   Lekin simulyator sahifalarida (`/`, `/loads`, `/load-board` …) bu so'zlar hanuz taqiqlangan va
   Academy'dan simulyatorga o'tganda UI o'zgarmaydi.
3. Mentor — `users.is_mentor boolean` bayrog'i (`is_admin` naqshi: 002_admin_access.sql,
   `requireAdmin.js`). `ROLE_KEYS` ga QO'SHILMAYDI (u simulyator ish rollari uchun).
   Har so'rovda bayroq DB dan qayta o'qiladi (JWT ga ishonilmaydi).
4. O'quvchi = har qanday tasdiqlangan foydalanuvchi. Alohida student roli kerak emas.
5. Darslar — tayyor, o'zgarmas, o'zi-yetarli HTML fayllar (`course/week-0N/lesson-NN/interactive.html`).
   Ularni qayta yozmang. Frontend `public/course/lesson-NN.html` ga **nusxalanadi** (skript bilan),
   Academy ularni **same-origin iframe** da ochadi.
6. Progress: darslar `localStorage` da `ds-lN-*` kalitlari bilan saqlaydi (`ds-lN-done` — o'tilgan
   EXIT'lar obyekti, `ds-lN-qz` — yakuniy test balli, `ds-lN-mode` — `self`/`teach`).
   Same-origin bo'lgani uchun Academy shell shu kalitlarni **to'g'ridan-to'g'ri o'qiydi**
   (darsni o'zgartirmasdan) va backend'ga sinxronlaydi. Avval 1–12 darslarning haqiqiy kalitlarini
   `grep` bilan tekshiring (12-darsda qo'shimcha `sim`, `exa`, `exb` kalitlari bor); mos kelmasa,
   shell'da dars-bo'yicha adapter yozing.
7. Dispatcher-maslahatchi v1: UI panel + backend endpoint. Mavjud AI chat infratuzilmasidan
   (`backend/src/modules/brokerChat` / OpenRouter, `constants/chatBudget.js`) foydalaning. Agar
   byudjet/tuzoqlar tufayli murakkab bo'lsa — v1 da panel + "tez orada" holati, endpoint skeleti
   bilan chiqing va buni hisobotda ayting. Maslahatchi **javobni aytmaydi, yo'naltiradi** (mentor
   uslubi): dars mavzusi kontekstida qisqa tushuntiradi, topshiriqni o'zi bajarib bermaydi.

## 3. Ma'lumotlar bazasi (migratsiya `078_academy.sql`, mavjud `077_*` dan keyin)
- `users.is_mentor boolean NOT NULL DEFAULT false` + qisman indeks (`WHERE is_mentor`).
- `academy_cohorts` (id, name, mentor_id → users, mode `online|offline`, start_date, created_at).
- `academy_cohort_members` (cohort_id, user_id, joined_at, PK(cohort_id,user_id)).
- `academy_progress` (user_id, lesson_no 1..12, exits_done jsonb, quiz jsonb, mode text,
  completed_at, updated_at, PK(user_id, lesson_no)).
- `academy_notes` (id, student_id, author_id, lesson_no nullable, body, created_at).
- Skript: `npm run grant:mentor -- <email>` (`scripts/grant-admin.js` namunasi bo'yicha).
- Idempotent migratsiya (`IF NOT EXISTS`), `sql_traps` qoidalariga amal qiling.

## 4. Backend (`backend/src/modules/academy/`, `app.js` ga ulang)
Fayllar: `academy.routes.js`, `.controller.js`, `.service.js`, `.repository.js`, `.schemas.js`.
Yangi middleware: `requireMentor.js` (requireAdmin nusxasi, `is_mentor` bilan; admin ham o'tsin).
Endpointlar (hammasi `requireAuth` ortida):
- `GET  /academy/me` — mening progressim (12 dars), kohortam, mentorim.
- `PUT  /academy/progress/:lessonNo` — shell yuboradi: `{exitsDone, quiz, mode}`; server `completed_at`
  ni 7/7 bo'lganda qo'yadi. Faqat o'z yozuvi.
- `POST /academy/advisor` — `{lessonNo, message}` → maslahatchi javobi (2-qaror, 7).
- Mentor (`requireMentor`): `GET /academy/mentor/cohorts`, `POST /academy/mentor/cohorts`,
  `POST /academy/mentor/cohorts/:id/members` (email bo'yicha), `GET /academy/mentor/cohorts/:id/students`
  (har o'quvchi: o'tilgan darslar, oxirgi faollik, ballar), `GET /academy/mentor/students/:id`,
  `POST /academy/mentor/students/:id/notes`.
- Mentor faqat **o'z kohortasi** o'quvchilarini ko'radi (admin hammasini).
- Zod sxemalar (`admin.schemas.js` uslubida), xatolar `AppError` orqali.

## 5. Frontend (`frontend/src/`)
Yangi: `components/layout/AcademyShell.jsx`, `pages/academy/` (`AcademyHome`, `AcademyLesson`,
`MentorDashboard`, `MentorStudent`), `api/academy.js` (`client.js` dan foydalaning), CSS faqat
**CSS o'zgaruvchilari** bilan (rang qattiq yozilmaydi; dark va light theme ishlasin).
Marshrutlar `App.jsx` ga: `/academy` (ProtectedRoute), `/academy/lesson/:no`,
`/academy/mentor` va `/academy/mentor/students/:id` (faqat `user.isMentor || user.isAdmin`).
`AuthContext` va `/auth/me` javobiga `isMentor` qo'shing (`isAdmin` qanday o'tgan bo'lsa shunday).
Sahifalar:
1. **AcademyHome** — 6 hafta × 2 dars kartochkalari; har kartada progress halqasi (o'tilgan EXIT/7),
   "Davom etish" (keyingi tugallanmagan dars), yuqorida umumiy progress. Mentor va kohorta nomi ko'rinadi.
2. **AcademyLesson** — katta iframe (`/course/lesson-NN.html`), o'ng/yon panel: (a) "Simulyatorda
   topshiriq" tugmasi (6-bo'limga qarang), (b) **Dispatcher-maslahatchi** chati (qisqa, dars kontekstida),
   (c) mentor izohlari (o'qish uchun). Iframe localStorage'ini har ~3 soniyada va `visibilitychange`/
   chiqishda o'qib, `PUT /academy/progress/:no` ga yuboring (o'zgarsa). Yuqorida rejim tugmasi:
   "Mustaqil / Darsda" (`ds-lN-mode` ni yozadi va iframe'ni qayta yuklaydi).
3. **MentorDashboard** — kohortalar ro'yxati/yaratish, o'quvchi qo'shish (email), jadval: o'quvchi ×
   12 dars (yashil = 7/7, sariq = jarayonda, kulrang = boshlanmagan), oxirgi faollik, ballar.
   **"Darsda" tugmasi** — mentor sinf rejimida darsni to'liq ekranda `teach` rejimida ochadi.
4. **MentorStudent** — bitta o'quvchi: dars-ma-dars tafsilot, izoh yozish.
5. Simulyatordan qaytish: `AppShell` sidebar'iga "Academy" havolasi (faqat o'quvchi uchun) —
   mavjud UI matn qoidalariga rioya qiling (props orqali, ingliz tilida: "Academy").

## 6. Dars → simulyator topshiriq xaritasi
Har dars oxirida "DispatchSim'da bajaring" topshirig'i bor. `frontend/src/data/academyLessons.js`
da 12 dars metama'lumoti: `{no, week, title, minutes, simulatorPath, simulatorLabel}`.
Taklif (har birini **haqiqiy marshrutlar bilan tekshiring**, bo'lmasa eng yaqinini tanlang):
1 → `/`, 2 → `/dispatch-status` yoki `/`, 3 → `/compliance/hos`, 4 → `/loads`,
5 → `/load-board`, 6 → `/load-board`, 7 → `/loads`, 8 → `/broker-chat`,
9 → `/loads` (rate confirmation), 10 → `/routes`, 11 → `/driver-chat` yoki `/alerts`,
12 → `/` (to'liq kun). Maslahat: darslar sarlavhalari va hafta bo'linishi uchun
`course/week-0N/lesson-NN/interactive.html` ichidagi `<title>`/hero ga qarang.

## 7. Dars fayllarini ulash
`frontend/scripts/sync-course.mjs`: `course/week-*/lesson-*/interactive.html` →
`frontend/public/course/lesson-NN.html` (NN — ikki xonali). `package.json` ga `sync:course` skripti,
`dev`/`build` dan oldin avtomatik ishlasin (`predev`/`prebuild`). `public/course/` ni `.gitignore` ga
QO'SHMANG (deploy uchun kerak), lekin manba — `course/` papkasi. Darslarning CSP/Google Fonts bilan
ishlashini tekshiring (localhost'da shrift yuklanadi).

## 8. v1 doirasidan tashqari (qilmang)
PWA/service worker, offline rejim, Docker "sinf serveri", deploy, to'lov, sertifikat, o'quvchi ro'yxatdan
o'tish oqimini o'zgartirish. Faqat kelajak uchun joy qoldiring (`mode: online|offline` maydoni).

## 9. Qabul mezonlari (reviewer tekshiradi)
1. `start-dev.cmd` bilan backend + frontend ko'tariladi; migratsiya xatosiz; `/academy` ochiladi.
2. O'quvchi hisobida 12 dars ko'rinadi, 1-dars iframe'da to'liq ishlaydi (mashq, progress, toast).
3. Darsda 2 ta EXIT bajarilsa — AcademyHome'da progress halqasi yangilanadi va bazada
   `academy_progress` yozuvi bor (sahifani yangilash/boshqa brauzerda ham saqlanadi).
4. `grant:mentor` bilan berilgan hisob mentor paneliga kiradi; oddiy o'quvchi `/academy/mentor` ga kira
   olmaydi (UI va API 403). Mentor faqat o'z kohortasini ko'radi.
5. Mentor kohorta yaratadi, o'quvchi qo'shadi, jadvalda o'quvchi progressini ko'radi, izoh yozadi;
   o'quvchi izohni darsda ko'radi.
6. Dars topshiriq tugmasi simulyatorning to'g'ri sahifasini ochadi; simulyator sahifalarida taqiqlangan
   so'zlar paydo bo'lmaydi (`check:test-leaks` kabi mavjud tekshiruvlarni ishga tushiring).
7. Hardcoded rang yo'q, dark va light ishlaydi, telefon kengligida (390px) gorizontal skroll yo'q.
8. `npm run lint` va mavjud testlar o'tadi; yangi backend logikasi uchun kamida progress va
   mentor-ruxsat testlari qo'shilgan.

## 10. Hisobotda aytilsin
Nima tayyor, nima v1 da qoldirildi (ayniqsa maslahatchi chati), qaysi dars↔marshrut juftliklari
taxminiy, va foydalanuvchi ko'rishi uchun aniq qadamlar (URL, test hisoblar, mentor berish buyrug'i).
