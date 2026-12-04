# Academy v2: 3–12-darslar matnini yengillashtirish (PACKAGE C)

## Nima qilindi
Faqat **matn** soddalashtirildi. Mashqlar, animatsiyalar, scriptlar, stillar, SVG, raqamlar, javoblar, EXIT id'lari va `data-*` atributlari tegilmagan.
Qoidalar: `course/academy-v2-content.md` ("Yengillashtirish qoidalari"): qisqa gaplar, paragraf <= 3 gap, atamani birinchi uchrashganda tushuntirish, hayotiy o'xshatish, inglizcha broker/driver gapi ostida o'zbekcha tarjima, har dars boshida "Bugun nimani bilib olasiz" (3 qator), oxirida "Eslab qoling" (lug'at havolalari).

## Usul
1. Asl fayllar `before/` ga saqlandi (`git show 3f9c018:public/course/lesson-NN.html`).
2. Matn tahrirlari skript orqali asl fayldan qo'llandi, har bir tahrir noyob joyga tushishi tekshirildi.
3. `frontend/scripts/academy-prose-guard.mjs` (bog'liqliksiz) tekshiradi:
   - prose konteynerlari (`.lead .prose .callout .ask .tl .c .approx .trap .task li footer.foot p .sign h2` + `.story-cost`, `.rule`) ichidagi matn va inline teglar (`b strong i em br p span.mono/.lbl/.who a`) bitta belgiga yig'iladi, qolgan "skelet" asl bilan **bayt-bayt bir xil** bo'lishi shart;
   - barcha `script/style/svg` bloklari bayt-bayt bir xil;
   - `.ex .calc .chat .chatsim form` ichidagi matn ham muzlatilgan (skeletga kiradi);
   - prose ichidagi raqamlar multiset'i (oldin == keyin); tarjima qatorlari (`<i class="tr">`) faqat asldagi raqamlarni takrorlashi mumkin;
   - prose ichidagi tashqi havolalar (`<a href>`) o'zgarmagan;
   - `v2:learn` / `v2:remember` bloklari tekshirishdan oldin olib tashlanadi, ularning shartnomasi alohida tekshiriladi (3 ta `li`, 3–5 atama, slug va `href`, `lg-box data-lesson`);
   - prose'da yangi taqiqlangan so'z (Simulation/Scenario/Score/Training/Test, "simulyatsiya", "test") bo'lsa xato.
4. CLI: `node scripts/academy-prose-guard.mjs <before> <after>`. Test: `test/proseGuard.test.js` (fixture testlar + 3f9c018 bilan solishtirish; git obyekti topilmasa o'tkazib yuboriladi).
5. `add_reveal.py` 3–12 uchun aniq yo'llar bilan qayta ishga tushirildi: hammasi `unchanged` (idempotent).

## Guard natijalari
| Dars | Natija | Prose raqamlari | Tarjima qatorlari (`i.tr`) | `<br><br>` bo'lingan paragraflar | `<p>` soni (oldin → keyin)* |
|---|---|---|---|---|---|
| 03 | OK | 38 | 2 | 2 | 14 → 17 |
| 04 | OK | 36 | 2 | 3 | 16 → 17 |
| 05 | OK | 47 | 1 | 4 | 18 → 19 |
| 06 | OK | 19 | 1 | 6 | 20 → 21 |
| 07 | OK | 45 | 0 | 2 | 16 → 17 |
| 08 | OK | 44 | 5 | 3 | 16 → 17 |
| 09 | OK | 29 | 2 | 3 | 18 → 19 |
| 10 | OK | 64 | 1 | 4 | 14 → 15 |
| 11 | OK | 15 | 0 | 3 | 12 → 13 |
| 12 | OK | 16 | 0 | 2 | 11 → 12 |

\* `<p>` soniga "Eslab qoling" bloki (+1) ham kiradi. Uzun `p.prose` paragraflari `<br><br>` bilan bo'lindi (skelet o'zgarmasligi uchun yangi `<p>` qo'shilmadi); 03-darsda `div.prose` ichida 2 ta yangi `<p>` bor.
Brauzer tekshiruvi (Edge, headless): 3–12 darslar 0 ta page error bilan ochildi; `lg-learn`, `lg-remember` ko'rinadi, `lg-box` 3–11 da to'ldirildi.

## Ekspert ko'rib chiqishi uchun: yangi yozilgan qatorlar
"Bugun nimani bilib olasiz" (3–12 uchun manbada matn yo'q edi, dars kirish matni va mazmunidan yozildi):

- 3: HOS soat qoidalarining to'rtta asosiy chegarasini bilib olasiz / ELD driverning holatini qanday yozib borishini ko'rasiz / Dispatcher driverni qoidani buzishga majburlay olmasligini tushunasiz
- 4: Servisni oldindan rejalash buzilishdan arzonroq ekanini ko'rasiz / Yo'lda shina portlasa, harakatlar tartibini o'rganasiz / Yoqilg'i va bekor turish pulini hisoblashni o'rganasiz
- 5: Spot va contract narx farqini bilib olasiz / Yuk va truck nisbati narxni qanday o'zgartirishini ko'rasiz / Broker marjasini va yoqilg'i qo'shimchasini hisoblashni o'rganasiz
- 6: Load board e'lonini bo'lak-bo'lak o'qishni bilib olasiz / E'londagi narxni bozor narxi va deadhead bilan solishtirasiz / Brokerni tekshirishni va firibgarlik belgilarini tanishni o'rganasiz
- 7: Tushum (gross) va foyda (net) farqini bilib olasiz / Mil boshiga xarajatni (CPM) hisoblashni o'rganasiz / "Bundan past narxga ishlamayman" chegarasini raqam bilan topasiz
- 8: Narx aytishdan oldin floor, target va anchor raqamlarini belgilaysiz / Brokerga qisqa va hurmatli jumlalar bilan narx aytishni o'rganasiz / Broker bosimini va o'z pozitsiyangizni baholaysiz
- 9: Rate confirmation'ni o'qib, farqni to'g'ri topishni o'rganasiz / Yuk yo'lining 7 bosqichida dispatcher nima qilishini ko'rasiz / Hujjat kech ketsa, pul qachon kelishini hisoblaysiz
- 10: Yukni emas, truck'ning butun haftasini rejalashni o'rganasiz / Headhaul va backhaul farqini va aylanma yo'lni hisoblaysiz / Yo'lni haydovchining HOS vaqti bilan moslashni ko'rasiz
- 11: Truck buzilganda harakatlar tartibini bilib olasiz / Kechikish haqida brokerga qanday xabar berishni o'rganasiz / Yuk bekor bo'lganda (TONU) va qiyin suhbatda faktga tayanishni ko'rasiz
- 12: Bir dispatch kunini boshidan oxirigacha o'tkazasiz / Bozor, narx, muzokara, HOS va muammolar bo'yicha o'rganganingizni tekshirasiz / Yakuniy foyda hisobini o'zingiz bajarasiz

"Eslab qoling" atamalari (slug = ko'rinadigan atamadan; `glossary.json` dagi `lesson === N`):
- 3: 11-hour rule, 14-hour rule, 30-minute break, Out of service, Weigh station
- 4: Pre-trip inspection, DVIR, IFTA, Fuel card
- 5: Spot market, Contract rate, Headhaul / Backhaul, Fuel surcharge, Accessorials
- 6: Posted rate, FMCSA, Authority, DOT number, Fraud
- 7: Gross, Net, CPM, Driver pay, Deduction
- 8: Counter offer, Hot load (lug'atda 2 ta atama bor) + **to'ldirilganlar**: Deadhead (1-dars), CPM (7-dars). Ikkalasi 8-dars matnida uchraydi.
- 9: Lumper receipt, Scale ticket, Factoring, Invoice, Quick pay
- 10: Reload, Multi-stop, Team drivers + **to'ldirilgan**: Headhaul / Backhaul (5-dars; 10-dars matnida bor)
- 11: Breakdown, Late, Reschedule, Roadside assistance, Claim
- 12: lug'atda atama yo'q, hammasi **to'ldirilgan**: Rate con (1), Deadhead (1), CPM (7), Detention (2), HOS (2). Ularning hammasi 12-dars matnida bor.

Matnga qo'shilgan yangi mazmun (ekspert tekshirsin):
- Hayotiy o'xshatishlar (bak, qora quti, tish shifokori, taksi/avtobus, mehmonxona va h.k.) 3–12 da.
- Qo'shilgan tushuntirishlar: HOS, FMCSA, CSA (Compliance, Safety, Accountability), mpg, BOL, W-9, TONU, detention, lumper, repower, reload va boshqalar. CSA tavsifi (3-dars) va "Our CSA rating is clean." misoli yangi.
- 8-darsda "counter offer" va "hot load" (narx "ko'pincha yuqori", lug'at izohiga mos) jumlalari prose'ga qo'shildi, chunki matnda tushuntirilmagan edi.
- Inglizcha broker/driver gaplari tagiga o'zbekcha tarjima (`<i class="tr">`): 3 (1), 4 (2), 5 (1), 6 (1), 8 (5), 9 (2), 10 (1).
- Taqiqlangan so'zlar: `.sign h2` ichida almashtirildi: 8-dars "Muzokara simulyatori" → "Muzokara mashqi"; 12-dars "Dispatch kuni simulyatsiyasi" → "Dispatch kuni amaliyoti", "Test A/B: …" → "Savollar A/B: …"; prose'da "test" → "savollar to'plami", "simulyatsiya" → "amaliyot".

## Hal bo'lmagan masalalar (BOSS qarori kerak)
Quyidagi joylar topshiriq bo'yicha "muzlatilgan" (prose ro'yxatida yo'q), shuning uchun tegilmadi, lekin taqiqlangan so'z bor:
- `<h1>` va `<title>` 12-dars: "Yakuniy simulyatsiya va imtihon"; 11-dars footer'idagi so'z o'zgartirildi, lekin 12-dars nav/sarlavhalari (`bar-title`, `route` labellari, `.ex-head h3`, mentor savollari) qoldi.
- `.ex-head h3` / mashq sarlavhalari: 3-dars "HOS simulyatori…", 5-dars "Bozor simulyatori", 6-dars "Filtr simulyatori"; 3-dars mentor savolidagi "HOS simulyatorida…" (JS ichida). Lesson skriptlaridagi `t.replace(/simulyatsiya/gi,'amaliyot')` faqat ayrim matnlarga ishlaydi.
- 12-darsda "ball" so'zi (bal tizimi) qoldi; raqamlar muzlatilgan.
- 12-darsda `lg-box data-lesson="12"` bo'sh render qilinadi (glossary.js lug'atda lesson 12 atamasi yo'qligi uchun); "Eslab qoling" qatori esa to'ldirilgan.
- 6-darsda mavjud eski "Eslab qoling" callout'i (xavfsizlik bo'limida) saqlandi; yangi blok darsning oxirida.
- `.card.pm p.note`, `.sub-q`, `.card.ex > p`, `.basic`, `.st span`, `.hot-info` kabi izoh matnlari muzlatilgan sifatida qoldi (soddalashtirilmadi).
- Keyin ko'rilgan git "before" nuqtasi: `3f9c018` (frontend repo HEAD, tahrirdan oldingi holat).
