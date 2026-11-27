# Academy intro — production reliz, 2026-11-27

**Holat:** ✅ production'da. Asos: Azizbek "ha" dedi (2026-11-27). Faqat frontend repo o'zgardi; backend, env o'zgaruvchilari va DB'ga tegilmadi. `feature/academy-intro` branchi o'chirilmadi.

| | |
|---|---|
| Repo | `AzizbekAdxamov-ai/dispatchsim-frontend` |
| Merge turi | **fast-forward** (`git merge --ff-only feature/academy-intro`), merge commit yo'q |
| `origin/main` oldin | `bdebff73a99e18aa60f7aa9a751c5fa197ca531c` |
| `origin/main` hozir | **`3f9c018b010ea842ceef2e0bcd9dbde7d480d408`** (push: `bdebff7..3f9c018 HEAD -> main`) |
| Main'ga kirgan commitlar | `9f7c435` feat(academy): cinematic intro when entering Academy from the workspace · `3f9c018` fix(academy): drop the intro during render when the route leaves Academy |
| Production deploy | **`dpl_AbgjbBMgsBgeQwG1mzbgfMdSgzR2`**: READY, target production, region iad1, commit `3f9c018` |
| Deploy URL | `dispatchsim-frontend-e810abk7r-azizbek16.vercel.app` |
| Production domeni | **https://dispatchsim-frontend.vercel.app** (tasdiqlangan). Aliaslar: `dispatchsim-frontend-azizbek16.vercel.app`, `dispatchsim-frontend-git-main-azizbek16.vercel.app` |
| Rollback nishoni | **`dpl_DcM3Rh9o38y69LoTdi2PQgyXN13N`** (main `bdebff7`, 2026-11-26, Vercel'da `isRollbackCandidate: true`) |

## Ketma-ketlik
1. `git fetch`: `origin/main` = `bdebff7`, kutilgandek. Undan keyin boshqa commit yo'q edi.
2. `origin/main` ga detached checkout qilindi (asosiy checkout'dagi `main` ga tegmaslik uchun ish worktree'da bajarildi) va `git merge --ff-only feature/academy-intro` → `Updating bdebff7..3f9c018, Fast-forward`. 11 fayl o'zgardi, 752 qator qo'shildi.
3. Shu HEAD (`3f9c018`) ustida sinovlar ishga tushirildi, natijalar quyida. Hammasi o'tdi.
4. Push oldidan `origin/main` yana tekshirildi (`bdebff7`), keyin `git push origin HEAD:main`.
5. Vercel production deploy `dpl_AbgjbBMgsBgeQwG1mzbgfMdSgzR2` taxminan 9 s da qurildi va READY bo'ldi.
6. Production smoke tekshiruvi, natijalar quyida.

## Sinovlar (main = `3f9c018` ustida)
| Buyruq | Natija | Sonlar |
|---|---|---|
| `npm test` | ✅ o'tdi (exit 0) | 305 test: **305 pass, 0 fail** |
| `npm run lint` | ✅ o'tdi (exit 0) | **0 error, 14 warning**, ulardan `AcademyIntro*` fayllarida 0 ta (14 tasi eski fayllarda) |
| `npm run build` | ✅ o'tdi (exit 0) | `✓ built in 2.45s` |

Reliz oldidan feature branch'da: brauzer tekshiruvi 19/19 PASS, reviewer "QABUL QILINDI". Batafsil: `reports/academy-intro-2026-11-27.md`.

## Production smoke (login talab qilmaydigan qismlar)
Skript: `output/academy-intro/prod-smoke.cjs` → `output/academy-intro-shots/prod-smoke.json`. Skrinshotlar: `prod-root.png`, `prod-academy.png`. Vaqt: 2026-11-27T15:16Z, Edge headless, haqiqiy production, API stub'siz.

| Tekshiruv | Natija |
|---|---|
| `GET /` | **200**, CSP header bor |
| `GET /academy` | **200**, CSP header bor (SPA) |
| `GET /login` | **200**, CSP header bor |
| Brauzerda `/` | sahifa yuklandi, login qilinmagani uchun `/login` ga yo'naltirildi ("Sign in" formasi) |
| Brauzerda `/academy` | sahifa yuklandi, `ProtectedRoute` login qilinmaganni `/login` ga yo'naltirdi, kutilgandek |
| Konsol xatolari / CSP buzilishlari / muvaffaqiyatsiz so'rovlar | **0 / 0 / 0** (ikkala sahifada ham) |
| Yangi kod production bundle'da | ✅ (`gm-intro` va `gm.intro.seen` JS'da topildi) |
| To'g'ridan-to'g'ri ochilganda intro chiqmaydi | ✅ (`.gm-intro` yo'q, talab bo'yicha) |

**Tekshirilmagan:** intro faqat login qilingan foydalanuvchi sayt ichidan Academy'ga o'tganda chiqadi. Productionda login bilan tekshirilmadi (parol kiritish bu ish doirasida emas). Bu oqim feature branch'da API stub bilan 19/19 sinovdan o'tgan. Azizbek production'da bir marta qo'lda ko'rib chiqishi tavsiya etiladi: sidebar → Academy, tovush va ovoz balandligini eshitib ko'rish.

## Rollback
Kerak bo'lsa: Vercel → dispatchsim-frontend → Deployments → `dpl_DcM3Rh9o38y69LoTdi2PQgyXN13N` → "Promote to Production" (yoki Instant Rollback). Kod bo'yicha qaytarish: `main` ustida `git revert 3f9c018 9f7c435`.

## Eslatmalar
- `www.grossmasters.com` loyihaga ulangan, lekin Vercel'da **tasdiqlanmagan** (TXT `_vercel.grossmasters.com` kutilmoqda). Shu sababli tekshiruv `dispatchsim-frontend.vercel.app` da o'tkazildi. Bu reliz bilan bog'liq emas.
- Asosiy checkout'dagi (`logistika/frontend`) lokal `main` endi `origin/main` dan orqada (`bdebff7`). Unga tegilmadi; kerak bo'lsa `git pull --ff-only` bilan yangilanadi.
