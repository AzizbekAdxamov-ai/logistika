# Academy kirish introsi — 2026-11-27

**Holat:** `feature/academy-intro` branchiga push qilindi, preview deploy qilindi. `main` ga push QILINMAGAN. Production'ga chiqarish faqat Azizbek "ha" desa.

| | |
|---|---|
| Frontend repo | `AzizbekAdxamov-ai/dispatchsim-frontend` |
| Branch / commit | `feature/academy-intro` / `9f7c435` (`origin/main` `bdebff7` dan) |
| Preview (READY) | `https://dispatchsim-frontend-git-feature-academy-intro-azizbek16.vercel.app` — `dpl_GasQEBKL1QYQBbjFoXMaNB6yRAh2` (Vercel SSO bilan ochiladi) |
| Rollback nishoni (joriy production) | `dpl_DcM3Rh9o38y69LoTdi2PQgyXN13N` (main `bdebff7`, 2026-11-26) |
| Manba demo | `output/academy-transition-demo/v4-cinematic.html` |

## Nima qilindi
Demo React'ga ko'chirildi. Ko'rinish, vaqtlar, SVG path va WebAudio tovushi o'zgarmagan, yangi kutubxona qo'shilmagan.

**Qachon chiqadi.** Faqat sayt ichida academy bo'lmagan sahifadan `/academy*` ga o'tilganda (PUSH yoki REPLACE). Quyidagi holatlarda chiqmaydi:
- sahifa yangilanganda yoki birinchi yuklanishda;
- academy ichidagi o'tishlarda;
- brauzerning orqaga/oldinga tugmasida (POP);
- dars iframe'ida.

**Rejimlar.**
- **To'liq**: ≈3.3 s, tovush bilan. Sessiyadagi birinchi kirishda chiqadi (`sessionStorage gm.intro.seen`).
- **Qisqa**: ≈1.2 s, tovushsiz (demodagi `t*2.2+600` xaritasi).
- **Reduced-motion**: faqat 0.15 s fade va yonib turgan belgi. Truck, chizilish va tovush yo'q.

**Yuklanish bilan bog'lanishi.**
- Overlay minimal vaqt o'tganda **va** Academy tayyor bo'lganda yopiladi.
- `AcademyHome` birinchi ma'lumot kelganda yoki xato bo'lganda signal beradi. Boshqa academy sahifalari darrov signal beradi.
- Tayyor bo'lmasa, overlay oxirgi kadrda kutadi va pastda yuklanish chizig'i chiqadi.
- 6 s dan keyin baribir yopiladi.
- Esc yoki bosish bilan o'tkazib yuborish mumkin.
- Academy'dan chiqib ketilsa (masalan, ruxsat yo'q bo'lib `ProtectedRoute` yo'naltirsa), overlay darrov yopiladi.

**Tovush.**
- AudioContext faqat foydalanuvchi harakati faol paytda yaratiladi (`navigator.userActivation`, zaxira sifatida oxirgi bosishdan 1 s ichida).
- Tugagach (≈5 s quyruq bilan), o'tkazib yuborilganda, tab yashirilganda yoki unmount'da yopiladi.
- O'ng yuqori burchakda mute tugmasi bor, holati `localStorage gm.intro.mute` da saqlanadi. Balandlik demodagidek.

**Sifat.**
- rAF soati birinchi chizilgan kadrdan boshlanadi, shuning uchun sekin qurilmada chizilishning boshi tashlab ketilmaydi.
- Tab yashirilsa intro yopiladi.
- Unmount'da barcha timer, listener va obunalar tozalanadi. StrictMode ham xavfsiz.

**A11y.**
- Vizual qatlam `aria-hidden`.
- Ko'rinmas `aria-live`: "Academy ochilmoqda".
- Mute tugmasi `aria-hidden` dan tashqarida.
- Fokus olinmaydi, focus trap'larga tegilmagan.

## Fayllar (frontend)
- **Yangi:**
  - `src/components/academy/AcademyIntro.jsx`
  - `AcademyIntro.css`
  - `academyIntroLogic.js` (sof funksiyalar)
  - `academyIntroSignal.js` (tayyorlik signali)
  - `src/data/academyIntroCopy.js`
  - `test/academyIntro.test.js`
- **O'zgargan:**
  - `src/App.jsx` — `<AcademyIntro />`, `<Routes>` oldidan.
  - `src/theme/tokens.css` — `--intro-*` tokenlari, theme'dan mustaqil.
  - `AcademyHome.jsx`, `AcademyShell.jsx`, `AcademyClass.jsx` — faqat `signalAcademyReady()` qo'shildi.
- **Tegilmagan:** ProtectedRoute, role isolation, SidebarContext, Sidebar, focus trap.

## Sinovlar
- `npm test`: 305 pass, 0 fail (yangi: shouldPlayIntro, shouldDropIntro, pickMode, kalitlar, storage xatosi, signal bus, manba tekshiruvlari).
- `npm run lint`: xato yo'q. Bitta yangi ogohlantirish bor: `react(set-state-in-effect)`, `AcademyIntro.jsx:147`, repo'da shu turdagi boshqa ogohlantirishlar ham bor.
- `npm run build`: o'tdi.
- **Brauzer** (Edge headless, vercel.json CSP yoqilgan, API stub): `output/academy-intro/check.cjs` — 18/18 PASS.
  - Sidebar bosilganda chiqadi; mute tugmasi bor; AudioContext 1 marta yaratilib, 1 marta yopiladi.
  - Academy ichida chiqmaydi; qayta kirishda qisqa va ovozsiz; yangilanganda chiqmaydi.
  - Sekin ma'lumotda yuklanish chizig'i chiqadi, 6 s da yopiladi.
  - Esc va bosish skip qiladi.
  - 375 va 768 px'da gorizontal scroll yo'q, yozuv va mute ekranga sig'adi. Truck kengligi: 375 px'da 130 px, 768 px'da 190 px.
  - Reduced-motion ishlaydi; konsol va CSP xatolari yo'q.
- **Skrinshotlar** (`output/academy-intro/frames.cjs`): `output/academy-intro/shots/`
  - `desktop-1-draw.png`, `desktop-2-ignite.png`, `desktop-3-truck.png`, `desktop-4-end.png`
  - `phone-375-truck.png`, `tablet-768-truck.png`
  - `reduced-motion.png`
  - `desktop-5-wait.png` (sekin yuklanish)
- **Ko'rib chiqish:** reviewer 1-raundda 3 ta majburiy tuzatish berdi: rAF soati, academy'dan chiqilganda yopilish, matnni copy fayliga ko'chirish. Hammasi tuzatildi, 2-raund natijasi "QABUL QILINDI".

## Demodan farqlar
- Ranglar `--intro-*` tokenlariga ko'chirildi (repo qoidasi: komponentda rang literali bo'lmasligi kerak), qiymatlari demodagidek.
- Reduced rejimda demoda ko'rinib qolgan spark nuqtasi yashirildi.
- Yopilayotgan overlay `pointer-events:none`, ya'ni sahifani to'smaydi.

## Ochiq savollar
1. **Lazy chunk.** Academy sahifalari hozir lazy emas (App.jsx'da oddiy import). Shuning uchun intro faqat "birinchi ma'lumot"ni kutadi. Academy'ni `React.lazy` ga o'tkazish alohida vazifa bo'ladi (mavjud mantiqqa tegmaslik uchun qilinmadi).
2. **UI tili.** CLAUDE.md "UI matni inglizcha" deydi, vazifa esa o'zbekcha matnni so'radi. Academy UI allaqachon o'zbekcha bo'lgani uchun o'zbekcha qoldirildi; matn `src/data/academyIntroCopy.js` da.
3. **Headless sinovdagi kechikish.** Headless swiftshader'da Academy sahifasi mount bo'layotganda asosiy oqim ~0.5–1 s band bo'ldi (birinchi kadrlar kechikadi). Endi soat birinchi kadrdan boshlangani uchun chizilish yo'qolmaydi. Haqiqiy telefonda bir marta tekshirib ko'rish tavsiya etiladi.
4. **Tovush.** Tovush va uning balandligini haqiqiy qurilmada quloq bilan tekshirish kerak (headless'da faqat AudioContext hayot sikli tekshirildi).
