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
- **Qisqa**: tovushsiz, 1.37 s animatsiya + 0.55 s fade (demodagi `t*2.2+600` xaritasi).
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
Frontend `feature/academy-intro` (`9f7c435`) ichida, 2026-11-27 da qayta ishga tushirildi.

| Buyruq | Natija | Sonlar |
|---|---|---|
| `npm test` | ✅ o'tdi (exit 0) | 305 test: **305 pass, 0 fail**, 0 skipped, 0 cancelled |
| `npm run lint` | ✅ o'tdi (exit 0) | **0 error, 15 warning**. Yangi koddan bittasi: `react(set-state-in-effect)`, `AcademyIntro.jsx:147`. Qolgan 14 tasi eski fayllarda |
| `npm run build` | ✅ o'tdi (exit 0) | `✓ built in 4.99s`; faqat avvaldan bor chunk hajmi haqidagi ogohlantirish |

Yangi unit testlar (`test/academyIntro.test.js`): `shouldPlayIntro`, `shouldDropIntro`, `pickMode`, storage kalitlari va konstantalar, storage xatosi, signal bus, manba matnidagi talablar.

### Brauzer tekshiruvi — 18/18 PASS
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
| **Qisqa rejim (ikkinchi kirish)** | PASS, tafsiloti quyida |
| Academy'da sahifa yangilanganda intro yo'q | PASS |
| Konsol va CSP xatolari yo'q | PASS (0) |
| **Sekin yuklanish: oxirgi kadrda kutadi, yuklanish chizig'i chiqadi** | PASS, tafsiloti quyida |
| **Sekin yuklanish: 6 s chegarada yopiladi** | PASS, tafsiloti quyida |
| Esc bosilsa o'tkazib yuboriladi, tovush yopiladi | PASS |
| Ekran bosilsa o'tkazib yuboriladi, tovush yopiladi | PASS |
| 375 px: scroll yo'q, yozuv va mute ekranga sig'adi | PASS (scroll 0, truck CSS 130 px) |
| 768 px: scroll yo'q, yozuv va mute ekranga sig'adi | PASS (scroll 0, truck CSS 190 px) |
| Reduced-motion: faqat fade, 1 s ichida yopiladi, tovush yo'q | PASS (AudioContext 0) |

**Qisqa rejim (ikkinchi kirish).** Bitta sessiyada Academy → Ish joyi → Academy:
- intro chiqadi;
- mute tugmasi yo'q, yangi AudioContext yaratilmaydi (jami 1 ta, u ham birinchi kirishdan qolgan va yopilgan);
- birinchi kadrdan yopilish boshlangungacha **1.37 s** (sahifa ichida rAF bilan o'lchandi), 0.55 s fade bilan overlay **1.97 s** da yo'qoladi;
- kadr: `short-mode.png` (yozuv ochilgan, truck o'tib ketyapti).

Vazifada "≈1 s" deyilgan edi; bu demodagi qisqa rejim (`t*2.2+600`) vaqti, o'zgartirilmadi.

**Sekin yuklanish.** `/academy/me` hech qachon javob bermaydigan qilib sinaldi:
- 4.2 s da overlay hali ham ochiq, `gm-intro-wait` klassi qo'yilgan, belgi yonib turibdi, yuklanish chizig'i ko'rinadi (opacity 1);
- kadr: `desktop-5-wait.png`;
- intro 6 s chegarada yopiladi: mount'dan 6.0 s + 0.55 s fade. Test o'lchovi 6.8 s chiqdi, bunga polling va headless kechikishi ham kiradi.

### Skrinshotlar — `output/academy-intro-shots/`
Kadrlar `output/academy-intro/frames.cjs` bilan olindi. Har kadr yangi tabda olinadi: intro birinchi kadrdan kerakli vaqtgacha o'ynaydi, keyin rAF to'xtatilib surat olinadi.

| Fayl | Nima |
|---|---|
| `desktop-1-draw.png` | 0.8 s: GM konturi chizilmoqda, uchqun bilan |
| `desktop-2-ignite.png` | 1.5 s: belgi yonadi, zarba halqasi, nuqtalar to'lqini, flare |
| `desktop-3-truck.png` | 2.2 s: truck o'tib, yozuvni ochib bormoqda |
| `desktop-4-end.png` | 3.0 s: yakuniy kadr, yozuv to'liq |
| `phone-375.png` | 375×812, 1.9 s: truck va yozuv ekranga sig'adi |
| `reduced-motion.png` | reduced-motion: statik yonib turgan belgi, fade |
| `short-mode.png` | qisqa rejim, ~0.5 s |
| `desktop-5-wait.png` | sekin yuklanish: oxirgi kadr + yuklanish chizig'i |
| `phone-768.png` | 768 px, qo'shimcha kadr |

### Ko'rib chiqish
Reviewer 1-raundda 3 ta majburiy tuzatish berdi:
1. rAF soati birinchi kadrdan boshlanishi;
2. Academy'dan chiqilganda overlay darrov yopilishi;
3. matnni copy fayliga ko'chirish.

Hammasi tuzatildi, 2-raund natijasi "QABUL QILINDI". Brauzer tekshiruvida topilgan reduced-motion'dagi oq nuqta ham tuzatildi.

## Demodan farqlar
- Ranglar `--intro-*` tokenlariga ko'chirildi (repo qoidasi: komponentda rang literali bo'lmasligi kerak), qiymatlari demodagidek.
- Reduced rejimda demoda ko'rinib qolgan spark nuqtasi yashirildi.
- Yopilayotgan overlay `pointer-events:none`, ya'ni sahifani to'smaydi.

## Ochiq savollar
1. **Lazy chunk.** Academy sahifalari hozir lazy emas (App.jsx'da oddiy import). Shuning uchun intro faqat "birinchi ma'lumot"ni kutadi. Academy'ni `React.lazy` ga o'tkazish alohida vazifa bo'ladi (mavjud mantiqqa tegmaslik uchun qilinmadi).
2. **UI tili.** CLAUDE.md "UI matni inglizcha" deydi, vazifa esa o'zbekcha matnni so'radi. Academy UI allaqachon o'zbekcha bo'lgani uchun o'zbekcha qoldirildi; matn `src/data/academyIntroCopy.js` da.
3. **Headless sinovdagi kechikish.** Headless swiftshader'da Academy sahifasi mount bo'layotganda asosiy oqim ~0.5–1 s band bo'ldi (birinchi kadrlar kechikadi). Endi soat birinchi kadrdan boshlangani uchun chizilish yo'qolmaydi. Haqiqiy telefonda bir marta tekshirib ko'rish tavsiya etiladi.
4. **Tovush.** Tovush va uning balandligini haqiqiy qurilmada quloq bilan tekshirish kerak (headless'da faqat AudioContext hayot sikli tekshirildi).
