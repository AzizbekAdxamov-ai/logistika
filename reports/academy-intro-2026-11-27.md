# Academy kirish introsi — 2026-11-27

**Holat:** `feature/academy-intro` branchiga push qilindi, preview deploy qilindi. `main` ga push QILINMAGAN. Production'ga chiqarish faqat Azizbek "ha" desa.

| | |
|---|---|
| Frontend repo | `AzizbekAdxamov-ai/dispatchsim-frontend` |
| Branch / commit | `feature/academy-intro` / `3f9c018` (`9f7c435` intro + `3f9c018` lint tuzatishi; `origin/main` `bdebff7` dan) |
| Preview (READY) | `https://dispatchsim-frontend-git-feature-academy-intro-azizbek16.vercel.app` — `dpl_B2nkbjV7P3uwR8sGEwjfeeU6TiCS` (commit `3f9c018`; oldingi `dpl_GasQEBKL1QYQBbjFoXMaNB6yRAh2` = `9f7c435`), Vercel SSO bilan ochiladi |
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
- **Qisqa**: tovushsiz, ≈1.3 s animatsiya + 0.55 s fade (demodagi `t*2.2+600` xaritasi).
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
Frontend `feature/academy-intro` `3f9c018` ustida, 2026-11-27 da qayta ishga tushirildi.

| Buyruq | Natija | Sonlar |
|---|---|---|
| `npm test` | ✅ o'tdi (exit 0) | 305 test: **305 pass, 0 fail** |
| `npm run lint` | ✅ o'tdi (exit 0) | **0 error, 14 warning**, ulardan `AcademyIntro*` fayllarida **0 ta**. Avval `AcademyIntro.jsx:147` da bo'lgan `react(set-state-in-effect)` tuzatildi (`3f9c018`): Academy'dan chiqilganda sessiya endi render paytida tushiriladi, effekt faqat tovushni yopadi. Qolgan 14 ta ogohlantirish eski fayllarda |
| `npm run build` | ✅ o'tdi (exit 0) | `✓ built in 2.27s` |

Lint tuzatishini reviewer alohida tekshirib, "QABUL QILINDI" dedi.

### Brauzer tekshiruvi — 19/19 PASS
Edge headless, vercel.json CSP yoqilgan, API stub: `output/academy-intro/check.cjs`, natijalar `output/academy-intro-shots/results.json` da.

| Tekshiruv | Natija |
|---|---|
| Sidebar "Academy" bosilganda intro chiqadi | PASS |
| To'liq rejimda mute tugmasi bor | PASS |
| Gorizontal scroll yo'q (1440) | PASS (0 px) |
| Ma'lumot kelgach yopiladi, Academy sahifasi ko'rinadi | PASS |
| AudioContext bosishda 1 marta yaratiladi va yopiladi | PASS (made 1 / closed 1) |
| `gm.intro.seen` yoziladi | PASS |
| Academy ichida o'tishda intro yo'q | PASS |
| **Qisqa rejim (ikkinchi kirish)** | PASS: 1.28 s animatsiya, overlay 1.91 s da yo'qoladi, tovush va mute yo'q |
| Academy'da sahifa yangilanganda intro yo'q | PASS |
| Konsol va CSP xatolari yo'q | PASS (0) |
| **Sekin yuklanish: oxirgi kadrda kutadi, yuklanish chizig'i chiqadi** | PASS (4.2 s da ham ochiq, `gm-intro-wait`, chiziq opacity 1) |
| **Sekin yuklanish: 6 s chegara** | PASS (6.0 s + 0.55 s fade; test o'lchovi 6.6 s, polling bilan) |
| Esc bosilsa o'tkazib yuboriladi, tovush yopiladi | PASS |
| Ekran bosilsa o'tkazib yuboriladi, tovush yopiladi | PASS |
| **Intro paytida orqaga tugmasi** (yangi) | PASS: overlay 53 ms da yo'qoladi, AudioContext yopiladi |
| 375 px: scroll yo'q, yozuv va mute ekranga sig'adi | PASS |
| 768 px: scroll yo'q, yozuv va mute ekranga sig'adi | PASS |
| Reduced-motion: faqat fade, 1 s ichida yopiladi, tovush yo'q | PASS (AudioContext 0) |

**Qisqa rejim (ikkinchi kirish).** Bitta sessiyada Academy → Ish joyi → Academy:
- intro chiqadi;
- mute tugmasi yo'q, yangi AudioContext yaratilmaydi;
- birinchi kadrdan yopilish boshlangungacha 1.28 s (sahifa ichida rAF bilan o'lchandi), 0.55 s fade bilan overlay 1.91 s da yo'qoladi.

Vazifada "≈1 s" deyilgan edi; bu demodagi qisqa rejim (`t*2.2+600`) vaqti, o'zgartirilmadi.

**Sekin yuklanish.** `/academy/me` hech qachon javob bermaydigan qilib sinaldi:
- belgi oxirgi kadrda yonib turadi, pastda yuklanish chizig'i chiqadi;
- intro 6 s chegarada yopiladi.

### Skrinshotlar — `output/academy-intro-shots/`
**Avvalgi xato.** Oldingi topshiriqda `desktop-3-truck.png` va `desktop-4-end.png` bir xil edi (md5 `76e49de9…`) va ularda Academy sahifasi ko'rinardi. Sababi: `check.cjs` ham shu nomdagi fayllarni real vaqtda yozardi va u `frames.cjs` dan keyin ishga tushgani uchun aniq kadrlarni ustidan yozib yuborgan. Real vaqtda headless kechikishi sabab overlay surat olinguncha yopilib ulgurardi. Endi `check.cjs` kadr fayllarini yozmaydi, faqat `short-mode.png`, `desktop-5-wait.png` va `results.json` ni yozadi.

**Kadrlar qanday olinadi** (`output/academy-intro/frames.cjs`):
- Academy havolasi bosilganda sahifaning `performance.now()` va `requestAnimationFrame` funksiyalari skript boshqaradigan soatga o'tadi. Vaqt faqat `__step(ms)` chaqirilganda 16 ms qadam bilan oldinga suriladi, shuning uchun headless kechikishi kadrni o'tkazib yubora olmaydi.
- Har bir kadr yangi tabda olinadi.
- Academy ma'lumoti javob bermaydi, shuning uchun overlay surat ostida yopilib qolmaydi.
- Natijalar `output/academy-intro-shots/frames.json` da: geometriya va md5.

| Fayl | Nima | md5 |
|---|---|---|
| `desktop-1-draw.png` | 0.8 s: GM konturi chizilmoqda, uchqun bilan | `b7e06d870c4aba4d046cd7ec9c79c42d` |
| `desktop-2-ignite.png` | 1.5 s: belgi yonadi, zarba halqasi, nuqtalar to'lqini, flare | `07a104b61c82c3c9868eefdc74dd3f89` |
| `desktop-3-truck.png` | 2.2 s: truck yozuvni ochib o'tmoqda (yozuv 72% ochilgan) | `9700b40f957d30a8d89cb901c1c679bc` |
| `desktop-4-end.png` | 3.0 s: yakuniy kadr, yozuv to'liq (clip 0%), truck ekrandan chiqqan | `dd68fc7303614a0085d49640dec68b35` |
| `phone-375-truck.png` | 375×812, 2.2 s: truck to'liq ekranda, yozuv bilan to'qnashmaydi | `9ad415af1238a0ce6a80e70e9273d40f` |
| `phone-375-end.png` | 375×812, 3.0 s: yozuv to'liq, ekranga sig'adi | `1e86df4052bdbbe0a222ec9b5a3912db` |
| `reduced-motion.png` | reduced-motion: statik yonib turgan belgi, fade | `4cf05d4298e3a9b47954791a267e5684` |
| `short-mode.png` | qisqa rejim (ikkinchi kirish), ~0.5 s (real vaqt, check.cjs) | `1fa5e8b298043a77aa3d526637df8665` |
| `desktop-5-wait.png` | sekin yuklanish: oxirgi kadr + yuklanish chizig'i (real vaqt, check.cjs) | `910d5ffc195ff58dea0b620d0b577e7a` |

**md5 tekshiruvi:** 9 ta PNG'ning hammasi har xil (`frames.json` da `"duplicates": []`). Grain shovqini har ishga tushirishda tasodifiy, shuning uchun md5 har safar o'zgaradi. Kadrlar orasidagi farq esa geometriyada ham ko'rinadi: `tagClip` 100% → 28% → 0%, truck esa ekrandan tashqarida → ekranda → ekrandan chiqqan.

**375 px truck kadri (2.2 s):**
- truck korpusi x = 120…255 px, ekran kengligi 375, ya'ni kesilmagan (`truckFullyInView: true`);
- yozuv pastki chegarasi y = 453, truck yuqori chegarasi y = 463, oradagi masofa 10 px, to'qnashuv **0 px**;
- gorizontal scroll 0.

**Desktopda** truck yozuvning pastki qismini 17 px qoplab o'tadi: yozuv truck o'tgan joyda ochiladi. Bu tasdiqlangan v4 demodagi ko'rinish (190 px truck, demodagi `top` formulasi), o'zgartirilmadi.

### Ko'rib chiqish
Reviewer 1-raundda 3 ta majburiy tuzatish berdi:
1. rAF soati birinchi kadrdan boshlanishi;
2. Academy'dan chiqilganda overlay darrov yopilishi;
3. matnni copy fayliga ko'chirish.

Hammasi tuzatildi, 2-raund natijasi "QABUL QILINDI". Lint tuzatishi (`3f9c018`) ham alohida tekshirilib "QABUL QILINDI" bo'ldi. Brauzer tekshiruvida topilgan reduced-motion'dagi oq nuqta ham tuzatildi.

## Demodan farqlar
- Ranglar `--intro-*` tokenlariga ko'chirildi (repo qoidasi: komponentda rang literali bo'lmasligi kerak), qiymatlari demodagidek.
- Reduced rejimda demoda ko'rinib qolgan spark nuqtasi yashirildi.
- Yopilayotgan overlay `pointer-events:none`, ya'ni sahifani to'smaydi.

## Ochiq savollar
1. **Lazy chunk.** Academy sahifalari hozir lazy emas (App.jsx'da oddiy import). Shuning uchun intro faqat "birinchi ma'lumot"ni kutadi. Academy'ni `React.lazy` ga o'tkazish alohida vazifa bo'ladi (mavjud mantiqqa tegmaslik uchun qilinmadi).
2. **UI tili.** CLAUDE.md "UI matni inglizcha" deydi, vazifa esa o'zbekcha matnni so'radi. Academy UI allaqachon o'zbekcha bo'lgani uchun o'zbekcha qoldirildi; matn `src/data/academyIntroCopy.js` da.
3. **Headless sinovdagi kechikish.** Headless swiftshader'da Academy sahifasi mount bo'layotganda asosiy oqim ~0.5–1 s band bo'ldi (birinchi kadrlar kechikadi). Endi soat birinchi kadrdan boshlangani uchun chizilish yo'qolmaydi. Haqiqiy telefonda bir marta tekshirib ko'rish tavsiya etiladi.
4. **Tovush.** Tovush va uning balandligini haqiqiy qurilmada quloq bilan tekshirish kerak (headless'da faqat AudioContext hayot sikli tekshirildi).
