# RESEARCH — BASIC MODE · «МАША, Я ЛЮБЛЮ ТЕБЯ»

Status: RESEARCH (no code). 2026-12-29 · Lane: MISHIMA. Target build: `masha-i-love-you`.
**v2** — merges the lane first-pass draft (sibling subagent, 149 lines) with the
verified research pass (web_search + GitHub API + source-page extracts,
2026-12-29). The first pass contributed: the 19-topic map's school/phone rows,
the Stack + Card-flip game families, the hidden-star ★★★ rule, the golden-egg
group reward, and the character-color JJK derivation. The verified pass
contributed: real repo names/stars/licenses, real palette hex (SchemeColor 18
JJK plates, Endesga 32, AAP-64, Apollo, Sweetie 16, PICO-8), per-banner story
beats + art briefs, the save schema, and the flag roll-up.

Repo grounding: `FIRST-LEVELS.md`, `lane-mishima/characters.md`,
`lane-mishima/art-direction.md`, `lane-mishima/dialogue-outline.md`,
`BUILD-REPORT.md`, `src/art/README.md`, `src/css/style.css:8–48`,
`src/js/levels.js`, `src/README.md`.

Verification legend: ✔ = verified this pass (page/API output in hand) ·
⚠ = recalled, inferred, or from the first-pass draft — flag before use.
Every RU line in this document is **NEEDS HUMAN REVIEW** per the
dialogue-outline §0 policy (documents are English prose; quoted in-game lines
are RU first + EN gloss beneath).

Structure (the PO's ask): BASIC click → **stacked banner list**; each banner =
pixel-art scene + title = one lesson stage. Grammar mode stays as built
(Protocol №1 past tense). Basics feed the same journal.

---

## 0. What BASIC mode is (positioning)

The PO's ask, restated: a **BASIC mode that sits before grammar mode**. Clicking
BASIC opens a **stacked banner list**; each banner = one pixel-art scene + a
title = one lesson stage. The PO already gave four examples:

1. helping Masha's **paposhka** in the dacha — vegetables/fruit
2. **grandfather** with chicken/goat/cow — animals
3. her **mum** in the kitchen — food
4. her **father** fixing a car — mechanic

Where it lives in the game we already have:

- **Grammar mode** (built, `BUILD-REPORT.md`) is the father's exam: Protocol №1,
  past tense, the terminal, the vy/tu ladder. **BASIC mode is the world before
  the exam** — Masha's family, her dacha, her childhood vocabulary. Language
  lived, not tested. The father's protocol log can already bleed into it
  diegetically (he logs the dacha trips too), which is what makes BASIC the
  on-ramp, not a separate app.
- **FIRST-LEVELS.md already specced the first two banners**: Level 0 «Почта
  букв» (Letter Post — fall a letter into big/small case boxes) and Level 1
  «Рынок» (Market Drop — fall an icon onto its word slot). Both are **fall +
  land on target — the same input as the main board**, only the landing rule
  changes. That doctrine carries into every BASIC banner: **one touch, no new
  controls.**
- **The family is already cast** (`characters.md`): the father = Виктор
  Павлович Sokolov, 63, retired acceptance-test engineer, Moscow. His wife
  **Нина** is alive, in Moscow (§3.1). Masha = Маша Соколова, 29, book
  conservator. So the PO's "paposhka in the dacha" and "her father fixing a
  car" read as **the same man in two scenes** — папушка the gardener, папа the
  mechanic. ⚠ Alternative reading: the PO meant *бабушка* for the dacha banner
  (it would pair naturally with dedushka's yard). **Flag for PO confirmation**;
  this document proceeds with the same-person reading (B03 garden + B06 garage
  = one father, two hats), which costs nothing if the PO overrides — the banner
  is a scene, not a person.
- **Voice doctrine** (dialogue-outline §0): warm family-story narration,
  English prose in documents, RU quoted lines with EN glosses, every RU line
  flagged for native review. Masha's register: warm, dry, flat. The father's:
  clipped, numbers, «занесём». Dedushka and Нина are new casting — see
  B04/B05 flags.
- **Art doctrine** (art-direction.md): pixel direction A is the spine —
  480×270 painted backgrounds, integer-scaled, nearest-neighbor, **text-free**
  (Cyrillic is always real DOM text), 16–24 colors per scene, 2–3 parallax
  layers, tints via hue/value shift not repaints, protocol red `#C1121F` +
  cream `#F2E8DC` constant in every scene. Banners are backgrounds + a sprite
  cast; the existing `src/art/` drop-zone and `tools/art-batch.py` Qwen-Image
  pipeline carry them (FIRST-LEVELS.md grounding note: one prompt per item, no
  new pipeline).

**Paposhka/garage note for art:** the father gets two silhouettes across
banners — the gardener (hat, gloves, basket) and the mechanic (cardigan sleeves
rolled, wrench) — same vertical-line build, different props. Нина and dedushka
are the only two new busts BASIC needs (plus Masha-as-child if the story beats
want her; ⚠ optional — child Masha can stay a voice + small sprite, no bust).

---

## 1. The complete beginner topic list

What a learner must know before grammar mode. Status flags:
**COVERED** = already specced in FIRST-LEVELS.md / built engine · **NEW** = no
banner yet · **LATER** = deliberately deferred (the PO's "basic math later") ·
**FLAG** = weak spot, missing piece, or a gate.

### A. The script itself (letters)

| # | Topic | Covers | Status |
|---|---|---|---|
| A1 | 33 letters, upper + lower | А/а … Я/я; print form only | COVERED (Level 0 «Почта букв», 12 letters/sitting, pairs) |
| A2 | Letter **name vs sound** | «Эм» vs [м]; the sound is what reading uses | FLAG — TTS voices letters unevenly (FIRST-LEVELS Sound Hunt note); same native-speaker pass as dialogue |
| A3 | Vowels vs consonants | 10 vowels appear in every ending; teach first | COVERED (vowels-first ordering in Level 0) |
| A4 | Look-alike pairs | б/д, П/Н, И/Ш, з/с, у/ч — the pairs a beginner misreads | FLAG — NEW; distractor rule from Market Drop applied to letter shapes |
| A5 | Ъ / Ь — hard & soft sign, apostrophe | ь softens, ъ separates; neither is a sound | NEW — one banner's tail or a Level 0 late sitting |
| A6 | Upper↔lower matching | Я→я, ж→ж | COVERED (the case-box rule of Level 0) |
| A7 | **Stress** (ударение) | where the spoken emphasis falls; Маша/ма́ша | FLAG — NEW; no easy game fit; serve via TTS (the word is always spoken) + journal, not a banner |
| A8 | **Cursive** (прописи) | Russian schoolchildren learn it; print readers stumble at it | LATER — flag: BASIC is print-only by design (the board is print); cursive is a post-grammar expansion |

### B. Numbers and math

| # | Topic | Covers | Status |
|---|---|---|---|
| B1 | Numbers 0–20 | ноль…двадцать; counting objects | NEW — B02 banner |
| B2 | Tens + hundreds | тридцать…сто; the teen trap (три**надцать**); 200–1000 (тысяча) as a late sitting | NEW — B02 second/third sitting; ⚠ first-pass draft went to 1000 (тысяча) — keep as a flag, not a banner |
| B3 | Digits vs words | 7 vs семь; the board already renders numerals | COVERED-adjacent (engine HUD numerals) — formalize in B02 |
| B4 | Counting in context | «сколько кур?» — quantity ↔ word agreement (одна/две/три kur) | NEW — B02; ⚠ gender agreement of numerals is grammar-adjacent — keep recognition-only |
| B5 | **Basic math** | + and − with objects, до/от; × much later | **LATER** (PO: "basic math later") — B16 «Банки с огурцами», wave 4+; first pass: "1+1 before ×" |

### C. Vocabulary worlds (the noun banners)

| # | Topic | Covers | Status |
|---|---|---|---|
| C1 | Colors | красный…голубой + the gender trap (color nouns: синий/синяя/синее → keep recognition) | NEW — B07 |
| C2 | Family | папа, мама, бабушка, дедушка, брат, сестра | NEW — B08 |
| C3 | Animals | farm (курица, коза, корова, гусь, утка), pet (кот, собака), wild (волк, лиса, медведь, заяц) | NEW — B04 (the PO's example) |
| C4 | Food & drink | хлеб, молоко, каша, борщ, сыр, чай… | COVERED-adjacent (Market has fruits/veg) — NEW as a world: B05 kitchen |
| C5 | Fruits & vegetables | already a Market category | COVERED (FIRST-LEVELS Level 1, categories 1–2) — B03 re-skins it |
| C6 | House & furniture | дом, комната, окно, дверь, стол, диван, шкаф, крыша | COVERED-adjacent (Market category 4 "house") — expand in B09 |
| C7 | Tools | молоток, ключ, отвёртка, пила, лопата, грабли | COVERED (Market category 3 "tools") — re-home in B06 garage |
| C8 | Clothes | рубашка, платье, шапка, сапоги, куртка | NEW — B14 clothesline |
| C9 | Transport | машина, автобус, поезд, трактор, лодка, самолёт | COVERED (Market category 5) — re-home in B10 road |
| C10 | Body & feelings | голова, руки, глаза… + устал, рад | FLAG — NEW; cheapest fit: fold into B15 (first-aid beat, «дедушке — пластырь» as one phrase round) or one optional banner «Аптечка». Recommend: **fold, don't banner** (first-pass draft had body/feelings as topic 7) |
| C11 | Weather & seasons | дождь, снег, солнце, тепло/холодно; весна…зима | NEW — B11 (tint-variant art, cheapest banner to paint) |
| C12 | Time of day | утро, день, вечер, ночь; сейчас | NEW — B11 tail / B12 |
| C13 | Days of the week | понедельник…воскресенье (+ weekend) | NEW — B12 fridge calendar |
| C14 | Months | январь…декабрь | LATER — flag: low beginner payoff, hard forms; post-BASIC |
| C15 | Money & shop | деньги, рубль; магазин, покупка, дорого | COVERED (Market category 6 "money") — expand in B13 |
| C16 | Village places | дорога, мост, речка, лес, поле, колодец, улица | NEW — B10/B11 scenery + B13 |
| C17 | School & work | школа, работа; «кто по профессии?» | NEW — first-pass draft banner 14; stub **B17** (§2), fold-or-banner flag |
| C18 | Phone & tech | телефон, сообщение, звонок | NEW — first-pass draft banner 15; stub **B18** (§2), modern daily life |

### D. The glue (mini-grammar that is not "grammar mode")

Grammar mode owns tense/aspect/case. BASIC owns the **recognition glue** a
learner needs to survive sentences:

| # | Topic | Covers | Status |
|---|---|---|---|
| D1 | Pronouns | я, ты, он, она, оно, мы, вы, они | NEW — B08 (family = the pronoun cast) |
| D2 | **Gender recognition** | он/она/оно/они by noun | COVERED — the engine's whole lane rule + Protocol №1; BASIC banners must *pre-seed* it (every noun banner shows its gender color: м/ж/с/мн) |
| D3 | Plurals (recognition) | стол/столы, кур/куры — see, don't conjugate | FLAG — NEW; recognition-only in banners, production is grammar mode (first pass: "plurals beyond counting stay in grammar mode") |
| D4 | Prepositions of place | в, на, под, над, за, перед, около, между | NEW — B09 (the house-by-the-pond banner exists for this) |
| D5 | «У меня есть…» | possession | NEW — B15 frames |
| D6 | «Это / вот» | this/that, identification | NEW — B08/B15 frames |
| D7 | Question words | кто? что? где? когда? сколько? какой? | NEW — B13 (shop = «сколько?»); first pass: "«где? сколько?» unlock from day one" |
| D8 | Yes/no + politeness | да, нет, пожалуйста, спасибо, извините | NEW — B13/B15 |
| D9 | Greetings & farewells | привет, здравствуй, доброе утро, до свидания, пока | NEW — B15 (the arrival capstone) |
| D10 | Survival verbs (~10) | хочу, люблю, живу, иду, вижу, знаю, давай, смотри, **дай** | FLAG — boundary: verbs are grammar mode's territory; BASIC keeps them **as phrase chunks**, never conjugated. First-pass note: imperative «дай» is the first verb the learner *uses* — keep it in D11, not as a conjugation lesson |
| D11 | Imperatives (Masha's voice) | смотри, слушай, давай, дай | FLAG — free: Masha's tip lines already live here (dialogue-outline §0 tip voice) |
| D12 | Sentence frames | «Это Маша.» «У меня есть корзина.» «Сколько до магазина?» «Мне … лет» | NEW — B15 capstone; each frame is a drop-target shape |

**Not in basics (stay in grammar mode):** past tense (Protocol №1), cases,
present tense, aspect, plurals beyond counting. (First-pass draft, kept.)

### E. MISSING — flag roll-up (what the plan doesn't have yet)

1. **Numbers** — no banner, no level JSON, no data shape yet (B02); range
   decision 0–100 vs 0–1000 (⚠ PO call).
2. **Colors** — no banner (B07).
3. **Family / animals / food-world / clothes / weather / days / school / phone**
   — no banner (B04/B05/B08/B11/B12/B14 + stubs B17/B18).
4. **Phrases, question words, politeness, frames** — nothing in FIRST-LEVELS
   beyond Market money (B13/B15).
5. **Pronouns + gender pre-seed** — the engine teaches endings; nothing teaches
   *which* noun is она until Protocol №1. Banners must carry gender color from
   day one.
6. **Look-alike letter pairs + ь/ъ** — Level 0 shows 12 letters/sitting; the
   confusables and the two signs are unspecced.
7. **Stress** — no mechanism; TTS-only serve.
8. **Cursive** — deferred by design (print board).
9. **TTS letter voice** — uneven (FIRST-LEVELS flag); blocks A2 quality.
10. **Native-speaker gate** — every new RU list (titles, story lines, word
    lists) needs the sign-off pass that level1 + dialogue already require.
11. **BASIC save schema** — `padezh.basic.v1` doesn't exist (story v1 + sr v1
    do); see §4.5. ⚠ First-pass draft chose `padezh.story.v1` flags (same
    store, separate keyspace) — recommendation below.
12. **Banner hub UI** — no stacked-banner screen exists; the journal is the
    only hub today.
13. **Mini-game runner** — flappy/crossy/rope/stack loops are new modules
    (engine is fall+land only).
14. **Dacha-world art** — the 10-background inventory (art-direction §0) is
    Dubai/Moscow story scenes; the dacha world (fence, garden, yard, kitchen,
    garage, road, shop) is ~8 new backgrounds + sprite casts.
15. **Pixel Cyrillic font gate** — art-direction A.4: candidates unverified
    (Pixelify Sans / Handjet / Tiny5); BASIC chrome (banner titles, stars)
    needs it resolved.
16. **Paposhka identity** — dad or grandma (§0 flag).

---

## 2. Banners — one per topic (story + art brief + game)

Format per banner: **title** (RU + gloss) · scene · story beat (family-story
voice; RU lines flagged) · art brief (plate hex, sprites, parallax) · game
(family + data) · stars. Star rules are uniform (§4): ★ clear · ★★ ≤1 mistake ·
★★★ perfect + scene condition; per-banner notes only where the scene suggests
otherwise.

Plate codes: **JJK-nn** = the n-th SchemeColor Jujutsu Kaisen plate (§5.2, hex
in that table); **EDG** = Endesga 32 family (§5.3); **CC-n** = the first-pass
character-color plate (§5.2b). Every plate carries the two constants on top:
protocol red `#C1121F` + cream `#F2E8DC` (art-direction rule 4).

---

### B01 — «Почта букв» · The Letter Post  (A1–A6)  *[the PO's Level 0, re-skinned]*

- **Scene:** the dacha fence at the gate. Two mailboxes nailed to a post — one
  big, one small — morning light, the road off to the left.
- **Story:** «У папушки на заборе два ящика: большой и маленький. Большая буква
  — в большой ящик, малая — в маленький. Маша сортировала почту с шести лет.»
  — (Papushka's fence has two boxes: a big one and a small one. Big letter, big
  box; small letter, small box. Masha has sorted the post since she was six.)
- **Variant (first-pass draft):** open the whole mode at the **bookshop
  counter** («Первый урок» — Masha teaches letters where they met; reuses the
  existing `bg-bookshop` art, the cheapest opener in the game). Dacha mailboxes
  remain the dacha reskin. PO pick; both fit the voice.
- **Art brief:** plate JJK-09 (FFF1E9 cream / 30669B blue / 24321A + 9CA486
  greens — a morning dacha). Sprites: 33 letter tiles (DOM text on canvas tiles
  — the letter is text, not art), 2 mailboxes (big/small, red-painted trim),
  post, fence pickets, a cat on the rail (idle frame). Parallax: fence → road →
  tree line. Text-free: the mailbox plates are blank metal.
- **Game:** fall + land — the letter drops, steer it into the right case box
  (FIRST-LEVELS Level 0 spec, verbatim reuse). Wrong drop: bounce + Masha
  re-speaks it (TTS). Data: `level0-azbuka.json`, items = letters, pairs.
- **Stars:** ★ first 12 letters · ★★ all 33 in one sitting-run · ★★★ zero wrong
  drops. (The 3-sitting structure keeps ★★ honest.)

### B02 — «Считаем кур» · Counting the Hens  (B1–B4)

- **Scene:** dedushka's yard at dawn — coop, hen yard, egg baskets on a cart.
- **Story:** «Дедушка считает кур дважды: утром и вечером. Не сходится — идёт
  искать. Маша ведёт счёт с восьми лет и знает: если пропущена одна — пропущены
  все.» — (Dedushka counts the hens twice: morning and evening. If the number
  is off, he goes looking. Masha has kept the count since she was eight, and
  she knows: if one is missing, all of them are.)
- **Art brief:** plate JJK-14 (222D55 dawn navy / 416239 yard green / D7A03E
  straw gold / F0D9C9 blush / 37536C steel). Sprites: 6 hens (2-frame: peck,
  flutter), 1 rooster, coop, 3 egg baskets (0–9 / 10–20 labels are DOM chips),
  dedushka bust (new cast: round, ⚠ propose ushanka-lite, pipe unlit, seed in
  hand). Parallax: coop → yard → field.
- **Game:** fall + land — a number block falls (digit **and** word: 7 / семь);
  land it on the basket whose hen-count matches. Sittings: 0–20, then tens
  30–100, then (flag) hundreds/тысяча. Data: `level0-chisla.json`, items =
  {digit, ru, en, count}.
- **Stars:** ★ 0–10 · ★★ 0–20 sittings clear · ★★★ zero misses + the hen
  counter ends at the right number (the scene's own check).

### B03 — «Огород папушки» · Papushka's Garden  (C5 — the PO's example 1)

- **Scene:** the garden beds in rows, greenhouse at the back, baskets half-full,
  the father mid-harvest. (First-pass draft had two dacha banners — «Считаем в
  саду» counting apples on the fence + «Сад папы» harvest — merged here; the
  apple tree is a B03 prop.)
- **Story:** «Папушка говорит, что огород — как книга: открывай грядку — читай.
  Маша носит корзину, папа показывает, что растёт. „Свёкла — тяжёлая. Держи
  крепче."» — (Papushka says the garden is like a book: open a bed, read it.
  Masha carries the basket, papa shows what grows. «Beetroot is heavy. Hold it
  tight.»)
- **Art brief:** plate JJK-14 variant (garden shift: 416239 dominant, D7A03E
  soil, F0D9C9 path, + EDG greens 63c74d/3e8948/265c42 for the crops). Sprites:
  24 produce icons (one prompt each — `tools/art-batch.py`), apple tree, 2
  baskets, greenhouse, father-gardener silhouette (hat, gloves), watering can.
  Parallax: bed fence → beds → greenhouse → tree line.
- **Game:** fall + land — **Market Drop, the FIRST-LEVELS Level 1 spec**: icon
  falls, three word slots, two same-category distractors. Categories: fruits →
  vegetables (the Market's first two, re-skinned as harvest baskets). Data:
  `level0-ogorod.json`, items = {icon, ru, en, category}, distractor rule.
- **Stars:** ★ fruits · ★★ fruits + vegetables · ★★★ both, zero misses (the
  basket fills to the brim).

### B04 — «Двор дедушки» · Grandpa's Yard  (C3 — the PO's example 2)

- **Scene:** the animal yard — coop run, goat pen, cow by the low barn; three
  troughs, each with a blank wooden plate (the plate text is DOM, rule 1).
- **Story:** «У дедушки живут коза Зорька, корова и куры. Кормушки подписаны —
  по-русски. Корма подписаны. Неправильный мешок — Зорька ест его первой.»
  — (Grandpa keeps a goat named Zorka, a cow, and hens. The troughs are labeled
  — in Russian. The feed bags are labeled too. The wrong bag — Zorka eats it
  first.)
- **Art brief:** plate JJK-15 (26334D dusk blue / C8AB1A hay / FBD9B9 warm
  paper / 3A4C6E barn wood / 141D2C shadow). Sprites: 6 animals (курица, петух,
  коза, корова, утка, гусь) × 2 frames, 3 troughs, feed bags (icon on bag),
  dedushka (from B02), fence. Parallax: troughs → animals → barn.
- **Game:** **Cut the Rope family** (rope.js): a feed bag hangs on a rope over
  the yard; one tap cuts; the bag falls — land it on the trough whose animal
  matches the spoken word (TTS: «Коза»). Bells/stars optional collectibles
  (CTR homage). Data: `level0-dvor.json`, items = {icon, ru, en, animal}.
- **Stars:** ★ 6 animals · ★★ 6 animals + 3 distractors per round · ★★★ zero
  bags on the ground.

### B05 — «Кухня Нины» · Nina's Kitchen  (C4 — the PO's example 3)

- **Scene:** the dacha kitchen — stove, big table, pantry shelves, jars on the
  rack. Evening lamp light.
- **Story:** «Нина готовит. На столе — тарелки и ложки, и все подписаны.
  „Назови — и постави на полку," — говорит Нина. Маша ставит. Полка не
  ошибается.» — (Nina cooks. On the table — plates and spoons, all of them
  named. «Name it and put it on the shelf,» says Nina. Masha puts. The shelf
  doesn't err.) Cast note: Нина is the father's wife, alive, in Moscow
  (characters.md §3.1) — this is the **dacha kitchen**; a Moscow-kitchen prop
  variant (different window, different curtain) is a tint/prop swap later, not
  a new painting.
- **Art brief:** plate JJK-02 (6B4A41 wood / F1D3C0 plaster / E9F4F4 enamel /
  DCA9AA beet-pink / 365572 tile blue / 323651 shadow) — the warmest JJK plate;
  kitchen is its natural home. Sprites: 18 food/drink icons, 3 shelf rows,
  stove, table, Нина bust (new cast: apron, wooden spoon, the one warm shape).
  Parallax: table → shelves → window.
- **Game:** fall + land — icon falls onto the shelf slot whose word matches; 3
  distractors from the same shelf (milk shelf ≠ kvas shelf). Sittings: food,
  then drink. Data: `level0-kuhnya.json`, items = {icon, ru, en, shelf}.
- **Stars:** ★ food · ★★ food + drink · ★★★ both + the table set for tea at the
  end (the scene closes with dishes — a free delight beat).

### B06 — «Гараж папушки» · Papushka's Garage  (C7 + mechanic — the PO's example 4)

- **Scene:** the garage — car on jacks, tool wall (outlined slots, empty where
  a tool is missing), toolbox open, oil can.
- **Story:** «Папушка чинит машину сам — „зачем платить, если руки есть". Он
  подаёт ключи; папа называет. „Где ключ на восемь?" — и Маша приносит нужный.
  Стена инструментов помнит каждый слот.» — (Papushka fixes the car himself —
  «why pay when you have hands». He holds out the wrenches, papa names them.
  «Where's the eighteen?» ⚠ — «Где ключ на восемь?» — and Masha brings the
  right one. The tool wall remembers every slot.)
- **Art brief:** plate JJK-17 (282D3F charcoal / **C7383C rust red** — the JJK
  plate that sits closest to protocol red, the garage earns it / DD969A dust /
  F3CAAC skin-warm / 814E31 oil-brown / 2C352B moss). Sprites: 12 tools
  (молоток, ключ×3, отвёртка, пила, плоскогубцы…), car body (3/4 view), jacks,
  toolbox, oil can, father-mechanic (cardigan, sleeves rolled — same vertical
  line, B03's hat swapped for a rag). Parallax: tool wall → car → garage door.
- **Game:** **Cut the Rope family**: a tool hangs over the car; one tap cuts;
  the tool falls into the father's open hand (or the wall slot) matching the
  spoken word («Плоскогубцы»). The wall-slot variant doubles as B06's second
  sitting (spatial memory + vocabulary). Data: `level0-garazh.json`, items =
  {icon, ru, en, slot}.
- **Stars:** ★ tools · ★★ tools + car parts (колесо, домкрат, аккумулятор) ·
  ★★★ zero dropped tools; the car's headlight comes on at the close.

### B07 — «Цветы и краски» · Flowers and Paints  (C1)

- **Scene:** the dacha flowerbed by the porch + paint jars on the railing —
  the fence of B01, repainted every spring (first-pass draft: «Цвета дома» —
  painting the fence with Masha; merged — the fence repaint is the story).
- **Story:** «Каждую весну Нина красит забор. Маша красит цветы. „Какой это
  цвет?" — „Голубой." — „Верно. Как небо над курами."» — (Every spring Nina
  repaints the fence. Masha repaints the flowers. «What color is it?» —
  «Blue.» — «Right. Like the sky over the hens.»)
- **Art brief:** plate JJK-13 (9B3284 magenta / 110970 blue / 1DA4AC teal /
  D8CDAB paper / CA910D gold / 00646F deep teal) — the most saturated JJK
  plate; colors banner earns saturation. Sprites: 10 color gates (flappy gaps
  tinted), flowerbed rows, paint jars, fence (B01's fence, fresh paint).
  Parallax: porch rail → flowerbed → fence.
- **Game:** **Flappy family** (flappy.js): one tap to lift; fly through the gate
  of the spoken color. The flyer: ⚠ propose a hen (B02's cast, reused — the
  game's own economy: one flyer, many scenes; the hen flaps, the scarf is a
  later skin). Data: `level0-cveta.json`, items = {color_ru, color_en, hex,
  gate}.
- **Stars:** ★ 5 colors · ★★ 10 colors · ★★★ 10 colors + the wrong-gate rule
  (a gate pair, not a single gate — discrimination, not guess).

### B08 — «Семейное фото» · The Family Photo  (C2 + D1/D2/D6)

- **Scene:** the kitchen table (B05's set), a photo album open — the family
  portrait: папушка, Нина, Маша (child), dedushka, the cat.
- **Story:** «На фотографии — все. Папа показывал её всем: „Виктор Павлович —
  вот. Нина — вот. А это кто?" — „А это я, папа. Но ты знаешь."» — (The photo
  has everyone. Papa showed it to everybody: «Victor Pavlovich — this one.
  Nina — this one. And who's this?» — «That's me, papa. But you know.») The
  pronoun banner: я/ты/он/она/мы/они land here, on faces.
- **Variant (first-pass draft):** «Знакомые лица» — family words via the
  address record, **no faces shown until earned** (the vy/tu ladder intact —
  characters.md §5: faces unlock as the record climbs). Costs nothing: the bust
  sprites are the unlock art. PO pick.
- **Art brief:** plate JJK-12 (C8A092 warm gray / FAD7BB skin / F5F5F5 paper /
  A9964F brass / 293134 shadow) — a sepia-family plate. Sprites: 6 family busts
  (the existing portrait cast — masha/father/mazen + Нина/dedushka/child Masha),
  album, photo frame, cat. Parallax: album page → table → window (B05).
- **Game:** **card flip / memory pairs** (Memory Orchard, FIRST-LEVELS Level 1
  alt; first-pass draft: «Карточки»): face column ↔ word column (папа/мама/
  бабушка/дедушка/я/кошка). Second sitting: «Кто это?» — a bust appears, tap
  the word. Data: `level0-semya.json`, items = {bust, ru, en, pronoun, gender}.
- **Stars:** ★ 6 pairs · ★★ 6 pairs + pronoun round · ★★★ zero flips wasted.

### B09 — «Дом у пруда» · The House by the Pond  (C6 + D4)

- **Scene:** the dacha house beside a pond — exterior left, cutaway interior
  right (a doll's-house section: kitchen corner B05, stove, table, cat).
- **Story:** «Дом стоит у пруда. Внутри всё на своих местах: кот — под столом,
  самовар — на столе, часы — над дверью. „Где кот?" — „Под столом". „Где часы?"
  — „Над дверью". Дом учит предлоги лучше, чем папа.» — (The house stands by
  the pond. Inside, everything is in its place: the cat — under the table, the
  samovar — on the table, the clock — above the door. «Where's the cat?» —
  «Under the table.» «Where's the clock?» — «Above the door.» The house teaches
  prepositions better than papa does.)
- **Art brief:** plate JJK-06 (273333 slate / CDC1B5 plaster / 4D442B wood /
  23284E pond blue / 563E55 plum shadow / 93824A brass). Sprites: house shell
  (exterior + cutaway), 10 furniture icons, cat, samovar, clock, pond + reeds.
  Parallax: pond → house → tree line.
- **Game:** fall + land — a furniture icon falls; land it on the preposition
  zone (В / НА / ПОД / НАД) that matches where it belongs in the cutaway. The
  cutaway is the target picture — the lesson is spatial. Data:
  `level0-dom.json`, items = {icon, ru, en, prep}.
- **Stars:** ★ в/на · ★★ + под/над · ★★★ + за/перед/около + the cat lands under
  the table exactly once (the scene's punchline).

### B10 — «Дорога на дачу» · The Road to the Dacha  (C9 + C16)

- **Scene:** the road from the station to the dacha — fields, a level crossing,
  a river bridge, the village edge. (First-pass draft: «Город и транспорт» —
  bus stop + town; the road variant keeps the family voice, the town words fold
  into the same banner's lanes.)
- **Story:** «Дорога от станции до дачи — четыре километра и весь транспорт.
  Автобус, машина, поезд, трактор. „На чём едешь?" — „На автобусе". Маша
  считает повороты до моста.» — (The road from the station to the dacha — four
  kilometers and all the transport. Bus, car, train, tractor. «How do you get
  there?» — «By bus.» Masha counts the turns to the bridge.)
- **Art brief:** plate JJK-05 (212832 road navy / 3F4659 asphalt / 8592A7
  gravel / EEEFEA sky) + EDG greens for fields. Sprites: 8 vehicles (2-frame:
  idle, move), road tiles, river, bridge, crossing gate, fence posts.
  Parallax: road → fields → horizon.
- **Game:** **Crossy family** (crossy.js): tap-hop the hopper (the B02 hen, or
  Маша's basket) across road → river → field to the dacha gate; each lane
  carries a vehicle word; hop onto the lane whose spoken word matches its
  vehicle. Data: `level0-doroga.json`, lanes = {vehicle_ru, vehicle_en, kind}.
- **Stars:** ★ cross to the bridge · ★★ cross the river · ★★★ reach the gate +
  the word-lane rule on (lanes shift words, not just traffic).

### B11 — «Четыре сезона» · Four Seasons  (C11 + C12) — the cheapest banner to paint

- **Scene:** the **same yard** (B04's set, reused) in four tints — spring green,
  summer gold, rust autumn, blue snow. One painting, four hue/value shifts
  (art-direction A.3 doctrine: tints, not repaints). (First-pass draft: «Погода
  за окном» — weather from the window, reusing the corniche bg; the yard variant
  is cheaper than a new bg and reuses B04's cast. Window variant stays as the
  Dubai-tint option.)
- **Story:** «Двор один, а времён года четыре. „Какое время года?" — „Зима".
  — „Снег идёт. А что ты видишь?" — „Снег и куры!"» — (The yard is one; the
  seasons are four. «What season is it?» — «Winter.» — «Snow is falling. And
  what do you see?» — «Snow — and hens!») Time-of-day tails: утро/день/вечер/
  ночь as a second tint pass; «сейчас» joins here.
- **Art brief:** plate: B04's plate JJK-15 re-tinted ×4 (⚠ verify readability
  at 480×270; fallback: JJK-06 base). Sprites: snow/rain/leaf/petal particle
  layers (synth SFX too — the `tone()` bus), 4 sky gradients, the B04 cast
  reused. Parallax: as B04.
- **Game:** fall + land — a weather icon falls (снег, дождь, солнце, ветер);
  land it on the season slot matching the current tint. Second sitting: time of
  day. Data: `level0-sezony.json`, items = {icon, ru, en, season}.
- **Stars:** ★ 4 seasons · ★★ + time of day · ★★★ zero misses through all four
  tint flips in one run (the scene cycles under you — the game is the seasons).

### B12 — «Холодильник» · The Fridge  (C13)

- **Scene:** the kitchen fridge door — a magnetic week calendar, a note held by
  a magnet, the family's week magnet-moved. (First-pass draft: «Неделя в
  городе» — days on market stalls + clock tower; the fridge variant keeps the
  family voice. Market-stall variant folds into B13.)
- **Story:** «На холодильнике — магнитный календарь. Стрелку двигает Маша:
  сегодня понедельник — завтра вторник. „Какой сегодня день?" — „Сегодня
  среда". „А вчера?" — „Вчера был вторник". Папа двигает стрелку только по
  воскресеньям.» — (On the fridge — a magnetic calendar. Masha moves the arrow:
  today is Monday, tomorrow is Tuesday. «What day is today?» — «Today is
  Wednesday.» «And yesterday?» — «Yesterday was Tuesday.» Papa only moves the
  arrow on Sundays.)
- **Art brief:** plate JJK-04 (392B28 wood / E3E3E5 enamel / 2A292B shadow /
  F0E2D7 cream) — the fridge is enamel + magnet clutter. Sprites: fridge door,
  7 day magnets (DOM text on magnet chips), arrow, note, magnets (fish, star,
  house — blank, rule 1). Parallax: fridge → counter → window (B05).
- **Game:** fall + land — a day card falls; land it in the week grid slot that
  matches the spoken day («Вчера был…»). Second sitting: утро/вечер ordering.
  Data: `level0-holodilnik.json`, items = {day_ru, day_en, order}.
- **Stars:** ★ 7 days in order · ★★ + вчера/сегодня/завтра · ★★★ zero misses +
  the arrow lands on the right magnet.

### B13 — «Магазин у дороги» · The Village Shop  (C15 + D7/D8)

- **Scene:** the shop at the road's edge — counter, shelves, a scale, the shop
  woman's ledger (blank pages — rule 1).
- **Story:** «Магазин у дороги: хлеб, молоко, спички, конфеты. „Сколько?" —
  „Двадцать рублей". „Вот". „Спасибо. До свидания". Маша носит список; список
  пишет папа.» — (The shop at the road's edge: bread, milk, matches, candy.
  «How much?» — «Twenty rubles.» — «Here.» — «Thank you. Goodbye.» Masha
  carries the list; papa writes the list.)
- **Art brief:** plate JJK-11 (CD915C counter wood / 956959 shelf / F3DFE2
  paper / 515390 ledger blue / B69A6E jars / F0E7E5 light). Sprites: 10 shop
  goods, counter, scale, ledger, coins/notes (numerals are DOM), shop woman
  bust (new cast, 2 frames — optional; she can stay a voice). Parallax: counter
  → shelves → road window.
- **Game:** fall + land — a shopping-list item falls; land it in the basket;
  every 4th round is a **phrase round**: the spoken line («Сколько?» /
  «Спасибо!» / «До свидания!») picks the matching reply card. Money round: pay
  the right sum from coin chips. Data: `level0-magazin.json`, items = {icon, ru,
  en, kind} + `phrases[]`.
- **Stars:** ★ goods · ★★ + phrases · ★★★ + money round with exact change.

### B14 — «Верёвка и бельё» · The Clothesline  (C8) — Cut the Rope, pegged

- **Scene:** the clothesline strung across the yard between B04's fence and
  B09's house — pegs, baskets, wind (the wind is the rope's sway). (First-pass
  draft: «Одежда и дом» — mum sorts clothes + house rooms; rooms live in B09,
  clothes here.)
- **Story:** «Бельевая верёвка через двор. Прищепки держат — режь и вешай:
  „Рубашка — на верёвку". Корзина — для того, что унесёт ветер.» — (The
  clothesline crosses the yard. The pegs hold — cut and hang: «Shirt — on the
  line.» The basket is for whatever the wind takes.)
- **Art brief:** plate JJK-07 (EBBF9E warm gray / CA9688 linen / F3F3F3 paper /
  223148 shadow) or the JJK-18 blue-violet family for the dusk pass. Sprites:
  10 clothing icons, pegs, rope segments, baskets, wind particles (synth SFX).
  Parallax: line → yard → house (B09).
- **Game:** **Cut the Rope family** (rope.js, the peg variant): a garment hangs
  on the line; one tap cuts the peg; the garment swings on the rope — time the
  cut so it lands on the basket/line slot whose word matches the spoken
  garment. The rope physics is the lesson's only new mechanic; the landing rule
  is B04's. Data: `level0-belyo.json`, items = {icon, ru, en, slot}.
- **Stars:** ★ 6 garments · ★★ 10 + wind sway on · ★★★ zero garments in the
  basket the wind didn't take (the basket is the fail-state, gently).

### B15 — «Приезд» · The Arrival  (D5–D12 — the capstone)

- **Scene:** the dacha gate (B01's fence, B10's road) — the whole family at the
  gate: dedushka, Нина, the father, Masha (adult, from the present), basket in
  hand. Every prior banner's set piece visible in one frame.
- **Story:** «Все приезжают в один день. „Здравствуй, дедушка!" — „Здравствуй,
  Машенька". „У меня есть корзина". „Сколько до магазина?" — „Два километра".
  „Спасибо! До свидания!" — и все смеются, потому что никто никуда не едет:
  все уже дома.» — (Everyone arrives on the same day. «Hello, dedushka!» —
  «Hello, Mashenka.» «I have a basket.» «How far to the shop?» — «Two
  kilometers.» «Thanks! Bye!» — and everyone laughs, because nobody is going
  anywhere: everyone is already home.)
- **Art brief:** plate: the **greatest-hits plate** — JJK-16 (F2F0E2 paper /
  415F78 blue / FFD3B9 warm / E6B1A7 blush / BD4F4F red / 272420 ink) — a plate
  that already contains a red close to protocol red; the capstone banner earns
  the composite. Sprites: the full cast (6 busts + child Masha), baskets, road,
  gate, the B01 mailboxes. Parallax: gate → yard → road → horizon.
- **Game:** fall + land — **phrase-frame drops**: a spoken sentence frame
  (frame on the block, gap on the card): «У ___ есть корзина» → tap the gap
  card (меня/у меня/моя — recognition, not production). Frames from D5–D12.
  Data: `level0-priezd.json`, items = {frame_ru, frame_en, gap, answer}.
- **Stars:** ★ 5 frames · ★★ 10 frames · ★★★ 15 frames + the whole family
  crosses the gate at the close (the star gate for grammar mode lives here — §4).

### B16 — «Банки с огурцами» / «Счёт» · Jars of Pickles / The Count  (B5 — **LATER WAVE**, the PO's "math later")

- **Scene:** the pantry (B05's shelves, cellar variant) — rows of jars, labels,
  a ledger of counts. (First-pass draft: «Счёт» — abacus + market scale; the
  jars variant keeps the dacha. Abacus stays as a prop option.)
- **Story:** «Закатка — это когда банки стоят целую зиму. Считаем: три банки
  огурцов и две банки помидоров. Сколько всего? — Пять. — Сколько осталось,
  когда Маша съела одну?» — (Pickling: when the jars stand a whole winter. We
  count: three jars of cucumbers and two of tomatoes. How many together? —
  Five. — And how many left when Masha eats one?)
- **Game:** fall + land — jar icons fall in groups; land the group on the sum
  card (2+3=5). Counting-forward and counting-back sittings. **Stack variant**
  (first-pass draft, family 6): tap drops a moving block; the block shows a
  number; align to sum to target — the overhang falls off. Zero libraries,
  trivially original. Data: `level0-banki.json`, items = {a, b, sum, kind}.
- **Stars:** ★ sums to 5 · ★★ sums to 10 · ★★★ + the count-back round. No
  story beat ships until wave 4 — the banner is stubbed (locked, scene painted
  last).

### B17 — «Школа и работа» · School and Work  (C17 — stub, first-pass draft banner 14)

- **Scene:** the school gate / the father's plant gate — identity words: «кто
  по профессии?», «я иду в школу», «работа». School gate art; the plant gate
  is the father's world (a bridge into the grammar-mode flashbacks).
- **Game:** fall + land (identity cards) or memory pairs (B08's loop). Fold-
  or-banner flag (§1 C17). Stub: scene painted in wave 4 if the PO wants it.

### B18 — «Телефон» · The Phone  (C18 — stub, first-pass draft banner 15)

- **Scene:** the kitchen table (B05), a phone, chat bubbles (DOM text — rule 1).
- **Game:** phrase rounds (B13's loop) — «сообщение», «звонок», «где ты?» —
  the modern daily-life banner. Stub, wave 4+.

**Optional B19 — «Аптечка» (body/feelings, C10):** ⚠ recommend fold, don't
banner — the first-aid beat lives inside B15 («дедушке — пластырь» as one
phrase round). If the PO wants it: one banner, memory-pairs game, body icons.
Flagged, not specced.

---

## 3. One-touch games — engines, clones, art

### The doctrine first

The repo is **vanilla JS + Canvas 2D, no framework, no build step, offline
`file://` boot, synth audio** (`src/README.md` non-goals; BUILD-REPORT §3: the
story layer mounts *around* `PadezhEngine` via `onEvent`, engine untouched).
So the rule for every mini-game below: **the clone is a reference
implementation, not a dependency.** Mechanics port into the existing canvas loop
(one tap — the board already has tap/swipe/two-button input); Phaser 3 (MIT)
only if a mini-game outgrows the board; Matter.js (MIT) only for the rope
family — and even there, a **hand-rolled verlet rope (~100 lines, zero deps)**
is the recommended first pass, Matter.js as the upgrade if physics fidelity
matters (bubbles, multi-segment, swing arcs). First-pass draft, same verdict:
"everything fits the existing canvas + DOM stack — zero frameworks."

Input law: **one touch.** Flappy = tap to lift. Crossy = tap to hop (direction
= tap side, or swipe — the board already has swipe). Cut the Rope = tap to cut.
Stack = tap to drop. Memory = tap. No keyboard-only games.

### Family 1 — Fall + land (in-engine, zero new tech)

B01, B02, B03, B05, B09, B11, B12, B13, B15, B16, B17. This is the engine's own
loop: item falls, player steers, landing rule swaps (mailbox / word slot /
basket / shelf / preposition zone). FIRST-LEVELS.md: "no Tetris needed — both
levels are fall + land on target, the same input as the main board. Only the
landing rule changes." Data shape mirrors `level1-past-tense.json` (one JSON per
level, registry entry in `src/js/levels.js`, validator at `src/tools/validate.py`
extended per shape). **Art per item:** icon sprite (Qwen-Image batch, one prompt
per item) + DOM text labels. No new engine code beyond the landing-rule table.

### Family 2 — Flappy (tap to fly through gaps)

B07 (colors), optional reskins of B01/B11. First-pass draft: «Летчик» — gates
labelled with the target letter/number; hit a gate = collect, hit a pipe =
mistake. ~4 assets (1 bird 3-frame flap, 2 pipe skins, 1 bg).

Open-source references (GitHub API, 2026-12-29):

| Repo | License | Stars | Notes |
|---|---|---|---|
| `ssusnic/Machine-Learning-Flappy-Bird` | MIT | 1833 | JS; the classic NEAT/genetic demo — physics constants worth mining |
| `uralozden/flappy-bird` | — | 192 | Phaser browser game |
| `marksteve/dtmb` ("Don't Touch My Birdie") | — | 174 | Phaser; mobile-browser clone |
| `IgorRozani/flappy-bird` | MIT | 47 | **Phaser 3** — the cleanest reference port |
| `Diegodsha/Flappy-owl` | MIT | 9 | Phaser 3, inspired-by |
| `sourabhv/FlapPyBird` | — | (pygame) | the canonical Python reference — gravity/impulse tuning |
| `shivmsit/FlappyBird` | MIT | 15 | Godot 3.2 |
| `Hernandez712/FlappyBird` | Unlicense | 9 | Godot 4.4 |
| `Jibby-Games/Flappy-Race` | MIT | 45 | multiplayer variant — gap-spawn scheduling ideas |

⚠ First-pass draft also cited `geongeorge/Flappy-Bird-Phaser3`,
`ra-raptor/FlappyBirdPhaser`, `giotiskl/Canvas-Bird` — not in this pass's API
results; verify before use. Its recommendation stands either way: **use the
canvas route** — ~150 lines, gravity + pipe spawn only.

**Art needed:** 1 flyer (2–3 frame flap; hen from B02, scarf skin later), 3–5
gate/pipe variants (tinted per banner), parallax bg (reuse the banner
background), score digits (DOM text — rule 1). **Port cost:** ~150 lines canvas
(gravity, impulse, gap spawn, AABB, score). No framework needed.

### Family 3 — Crossy Road (tap to hop the grid)

B10 (road), reskin candidate for B02. First-pass draft: «Переход» — hop onto
the matching word tile, dodge the rest; "rows + timers, no engine needed."
~12 assets (character top-down 4-frame walk, car/truck/river tiles, 8 ground
tiles).

Open-source references:

| Repo | License | Stars | Notes |
|---|---|---|---|
| `EvanBacon/Expo-Crossy-Road` | MIT | 1168 | **the architecture reference** — Expo/React Native/Three.js, iOS+Android+web; lane/traffic/spawn system to study |
| `zayennn/crossy-road.github.io` | — | 8 | vanilla HTML/CSS/JS — closest to our stack (first-pass draft's pick too) |
| `kisernl/crossy-road-clone-tutorial` | — | — | StackBlitz tutorial repo |
| `CrossQuest/CrossQuest` | — | 0 | Phaser 3, "Crossy Road but with levels" — level shape = our banner shape |
| `Firnox/CrossyRoad` | — | — | Unity (YouTube tutorial series) |
| Frogger lineage: `denodell/frogger` (39★, HTML5 Canvas), `alexsales/frontend-nanodegree-frogger-arcade-game` (11★, OO JS + Canvas — the Udacity project), `Tombarr/kaios-frogger` (6★, MIT) | | | the 2D grid-hop ancestor — simpler than Crossy Road's 3D; our port target |

**Art needed:** top-down tileset (grass/road/river/field/flowerbed), 1 hopper
(3–4 frame hop), traffic sprites (car/tractor/train — 2-frame), goal (dacha
gate), word-lane chips (DOM). **Port cost:** ~200 lines canvas (grid state
machine, lane scroll, spawn, hop tween, collision). Isometric is optional —
flat top-down survives at 390px and matches the board's geometry better.

### Family 4 — Cut the Rope (one-touch physics cut)

B04 (feed troughs), B06 (tools to hand), B14 (clothesline pegs). First-pass
draft: «Разрезать» — fruit swings and drops into the mouth below; "highest
delight per line of code." ~6 assets (rope segment, fruit set reusing Level 1
icons, mouth plate, background).

Open-source references:

| Repo / source | License | Notes |
|---|---|---|
| `brm.io/matter-js` (+ demos) | MIT | the web physics engine — rope = `Constraint.create` chain + segment-intersection cut test, single file, documented (first-pass draft, correct); Cut the Rope's own lineage: Box2D (per daily.dev's engine comparison, Box2D powered the original + Angry Birds) |
| `LuukOV/Cut-the-rope` | — | TypeScript, Matter.js + Pixi.js — the cleanest web clone reference |
| `RicardoDuinkerken/CutTheRopeMatterPixi` (+ TS version) | — | single-level POC, same stack |
| `Compu-Visual-UNAL20262/CutTheRope` | — | p5.js + Matter.js, multi-segment ropes |
| `ssvendse/RW_SnipTheVine` | — | Ray Wenderlich tutorial clone — the mechanics write-up |
| `padfoot33/CutTheRope-Replica` | GPL-3.0 | Unity replica — ⚠ GPL: read for mechanics only, never paste |
| `ahmettopak/CutTheRopeClone`, `Ton-X/CutTheRope_Clone`, `ForrestS2017/Cut-The-Rope-Clone` | — | Unity tutorial clones (volume signal: the mechanic is well-documented) |

First-pass draft's verdict, kept: "Matter.js IS the clone" — the rope demo +
cut test is the whole mechanic; Unity clones are volume signal only.

**Art needed:** rope segments (4–8 px tiles), anchor/pin sprites, payload
(feed bag / tool / garment — the banner's own icon cast), target (trough /
hand / line slot / mouth), optional bubbles + bells (CTR homage). **Port cost:**
verlet rope ~100 lines zero-deps first pass; Matter.js (MIT, ~85 KB min) if
swing arcs/bubbles demand it. Pixi.js only if the rope family outgrows canvas.

### Family 5 — Card flip / memory (tap target, DOM-only)

B08 (family pairs), Sound Hunt (FIRST-LEVELS Level 0 alt — ear→letter, tap the
falling letter). First-pass draft: «Карточки» — flip pairs icon ↔ word, the
between-category review. Pure DOM/CSS, zero new assets (reuse word icons).
Zero new tech: DOM cards over the paused board, or the existing drop loop with
a tap rule.

### Family 6 — Stack (tap to drop, block-align)

B16 (math) and any number banner. First-pass draft: «Башня» — a moving block;
tap drops it; align it, the overhang falls off; the block shows a number;
collect in sequence / sum to target. Trivially original — one moving rect +
shrink logic, no library (Stack.io style). ~2 assets (1 block skin, bg
gradient).

### Topic → game map

| Banner | Game family | New tech |
|---|---|---|
| B01 letters | fall+land | none |
| B02 numbers | fall+land (+stack variant) | stack (~80 ln) optional |
| B03 garden | fall+land (Market Drop) | none |
| B04 yard/animals | cut-the-rope | rope (verlet) |
| B05 kitchen | fall+land | none |
| B06 garage | cut-the-rope | rope (reuse B04) |
| B07 colors | flappy | flappy (~150 ln) |
| B08 family | card flip / memory | none (DOM) |
| B09 house/preps | fall+land | none |
| B10 road | crossy | crossy (~200 ln) |
| B11 seasons | fall+land | none |
| B12 fridge | fall+land | none |
| B13 shop | fall+land + phrase rounds | none |
| B14 clothesline | cut-the-rope | rope (reuse B04) |
| B15 arrival | fall+land (frames) | none |
| B16 jars (later) | fall+land (math) / stack | stack (reuse B02) |
| B17/B18 stubs | fall+land / memory | none |

**The shape of the whole BASIC mode:** 3–4 mini-game modules (flappy, crossy,
rope, stack — ~530 lines total), everything else is the existing fall+land loop
with a swapped landing rule. That is the engine-seam story ADR-001 already
tells: mini-games mount *around* `PadezhEngine` the way the story layer does —
`onEvent` subscribe, no engine surgery, game.js mount hooks only.

---

## 4. Stage + achievement board (the Angry Birds grammar)

### 4.1 The hub — the banner stack

Clicking BASIC opens a **vertical stack of banners** (the PO's ask): each banner
is a horizontal pixel-art card — scene thumbnail (the 480×270 bg, letterboxed) +
title (RU display type + EN gloss) + star sockets (☆☆☆) + state. States:

- **locked** — desaturated, rope-tied, a wax seal; tap → the lock reason
  («нужно 8 звёзд» — gloss: "needs 8 stars").
- **open** — full color, gentle idle motion (the scene's parallax breathes).
- **cleared** — full color + the «СДЕЛАНО» rubber stamp (the verdict motif the
  game already owns) + best stars + best score.
- **mastered** — ★★★ + a gold thread along the banner's top edge (⚠ propose:
  Masha's red cord bracelet motif, one thread per mastered banner; the journal
  renders the same).

The stack scrolls; rows of 4 banners each (B01–04 / B05–08 / B09–12 / B13–16+).
Row headers are fence planks with the row's name (⚠ propose: ВЕРАНДА / ОГОРОД /
ДВОР / ДОРОГА). The hub is a DOM overlay over the paused board — the existing
pause + overlay infra (BUILD-REPORT §3), no navigation. First-pass draft: same
verdict — the achievement board lives **in the journal tab, not a new screen**.

### 4.2 Stars (the Angry Birds model, adapted)

Reference: Arqade (✔ verified) — in Angry Birds the end-of-level star rating is
**purely score-based**, each level with its own thresholds. First-pass draft
(⚠ wiki claim, not re-verified): 1★ = complete; 2★ = good score; 3★ = hard
score / complex tactic; **three-star all levels in an episode → golden egg**.
Our adaptation keeps the shape and adds the pedagogy:

| Star | Angry Birds | BASIC (proposed) |
|---|---|---|
| ★ | clear the level | clear the banner (protocol complete) |
| ★★ | higher score threshold | clear with **≤1 mistake** (the SR rule: one deviation is life) |
| ★★★ | highest threshold | **zero mistakes** + the banner's scene condition (the hen counter ends right, the headlight comes on, the cat lands under the table) |

- **Hidden-star variant (first-pass draft):** ★★★ additionally requires the
  stage's **hidden collectible** (one per stage, placed in a side lane —
  finding it is the "complex tactic"). Recommend: keep the scene condition as
  the ★★★ rule and let the hidden star be the *flavour* of the scene condition
  (B04's bell, B06's headlight, B09's cat) — same beat, no separate HUD.
- Thresholds live in each banner JSON (`stars: [t1, t2, t3]` score values +
  `mistake_caps: [∞, 1, 0]`) — data, not code; the validator checks them.
- **Best-of persists**; replay any cleared banner to improve stars (the journal
  shows best + last).
- Score model: the engine's existing score (row-clear bonus etc.) + per-game
  score (flappy distance, crossy hops, rope accuracy) folded into one number.
- ⚠ Design decision to confirm with the PO: AB-faithful (score thresholds only)
  vs the mistake-cap version above. Recommendation: **mistake caps** — AB's
  score-opacity punishes learners who play slow-and-right; the caps reward
  accuracy, which is the mode's whole point.

### 4.3 Unlocks + the golden egg

- **Row gates:** row 1 (B01–B04) open from the start (B01 first-run). Row 2 at
  **8★**, row 3 at **16★**, row 4 at **24★** (≈⅔ of the previous row's 12-star
  max — tune after playtest).
- **In-banner gates:** the Market categories (fruits → vegetables → …) and the
  second sittings (B02 tens, B05 drinks, B11 time-of-day) unlock by clear, not
  by stars — sitting gates are pedagogy, star gates are progression.
- **Golden egg (first-pass draft, AB motif):** all stages in a banner group
  three-starred → the group's **bonus stage** unlocks (a review round mixing
  the group's items — spaced repetition in disguise, FIRST-LEVELS' Memory
  Orchard instinct). The egg is a pixel asset + one flag.
- **B16/B17/B18** stub-locked until wave 4 regardless of stars.
- **Grammar-mode gate:** the Приёмка achievement (§4.4) is the soft unlock —
  BASIC complete → the father's protocol becomes reachable from the hub (the
  banner stack's last plank reads «ПРОТОКОЛ №1» — the bridge into the built
  mode). Hard or soft: ⚠ PO call; recommend **soft** (BASIC never locks the
  story; the story is the spine).

### 4.4 Achievements — the father's log, diegetic

Achievements are not a medal screen: they are **log entries the father writes**,
stamped into the journal's new **ЗАНЕСЕНО** tab (the журнал отклонений motif —
his log records your progress the way it records deviations). RU name + gloss +
condition:

| # | RU | EN (gloss) | Condition |
|---|---|---|---|
| 1 | Первая партия | The first batch | clear any banner |
| 2 | Без отклонений | No deviations | any banner at ★★★ |
| 3 | Ящики на месте | Boxes in place | B01 cleared |
| 4 | Счёт сходится | The count adds up | B02 cleared |
| 5 | Урожай | The harvest | B03 cleared |
| 6 | Зорька накормлена | Zorka is fed | B04 cleared |
| 7 | Вкусно | Tasty | B05 cleared |
| 8 | Под капотом | Under the hood | B06 cleared |
| 9 | Чайный перерыв | Tea break | survive a tea break (3 mistakes) without restarting — the SR rule, celebrated |
| 10 | Пять звёзд | Five stars | 5★ total → Masha's letter #2 (the letters gallery) |
| 11 | Двенадцать звёзд | Twelve stars | 12★ total → row 2 opens |
| 12 | Повторный контроль | Retest | replay any banner and improve its stars — the SR schedule, as an achievement |
| 13 | Дачник | The dacha hand | all of row 1 cleared |
| 14 | Золотое яйцо | The golden egg | a group fully three-starred (§4.3) |
| 15 | Приёмка | Acceptance | all BASIC banners cleared → grammar mode reachable |

The stamp motif closes each banner («СДЕЛАНО»), the journal records each
achievement once (`done`, `at`) — same discipline as `padezh.story.v1` flags.

### 4.5 Rewards + journal integration + save

- **Masha's letters** at 5★ / 12★ / 24★ — the letters gallery (ПИСЬМА) already
  exists in the journal; BASIC feeds it. Her letters voice: written Russian,
  slightly formal, self-flagged slips (characters.md §2.3).
- **Journal tabs:** add **БАННЕРЫ** (the star board, best scores, replay, word
  gallery of collected icons) and **ЗАНЕСЕНО** (achievements) to the existing
  СВОДКА / ПРОТОКОЛЫ / АДРЕСНАЯ ЗАПИСЬ / ПИСЬМА / КОНЦОВКИ / ЖУРНАЛ
  ОТКЛОНЕНИЙ.
- **Save schema.** Two options on the table:
  - **(a) `padezh.basic.v1`** (recommended) — mirrors the story v1 discipline:
    versioned, shape-validated on load, storage shim → in-memory fallback,
    separate from `padezh.sr.v1` and `padezh.story.v1` (the sr-vs-story
    precedent: separate stores, separate owners).
  - **(b) `padezh.story.v1` flags** (first-pass draft) — same store, separate
    keyspace. Cheaper (no new module), but BASIC progress would ride the
    story's save lifecycle (restart/re-subscribe paths touch it).
  Schema (a):

```
{ version: 1,
  banners: { "b01": { stars: 0|1|2|3, best: number, clears: n, bestMistakes: n }, ... },
  starsTotal: number,
  achievements: { "first-batch": { done: true, at: ts }, ... },
  flags: { row2: bool, row3: bool, row4: bool, basicDone: bool, egg: {...} },
  letters: [ ... ],            // fed from star milestones
  log: [ { t, sp, ru, en } ]   // the father's BASIC log lines (max 60)
}
```

- **Anti-frustration (carried, not invented):** 3 mistakes = tea break, not
  fail; hints forced on in chill mode; wrong answer → the item returns twice
  (SR rule, RULES-001 §5); the father's event lines already exist
  (`answerWrong` → «Отклонение.» every 3, `answerCorrect` → «Записано.» every 7)
  — BASIC reuses the same event bus, so the log writes itself.

---

## 5. Color palettes

### 5.1 The constants (already in the game)

- Protocol: red `#C1121F`, cream `#F2E8DC` / `#fdf6ea` / `#f4ecdc`, black
  `#0A0A0A`, grey `#6E6E6E` (art-direction §A.3).
- HUD themes (`src/css/style.css:8–48`, ✔ verified): **neon** (:root) — accent
  `#38bdf8`, bg `#0b0e1d`/`#121830`/`#1a2142`, line `#2b3560`, cream `#eef2ff`,
  ok `#34d399`, danger `#fbbf24`; **sand** — accent `#e8a13d`, cream `#f7ead3`,
  bg `#171310`/`#241d17`; **dusk** — accent `#2dd4bf`, cream `#e6f4f1`, bg
  `#0d131c`/`#141e2c`.
- Commit d83edf1: the canvas palette follows the HUD theme. **Interaction with
  banners:** the board keeps the theme palette (the machine stays the machine —
  art-direction rule 5); **the banners carry the color** (the world is painted,
  the terminal is not). The BASIC hub sits between: banner cards paint, the
  star sockets and stamps stay theme-colored.

### 5.2 Jujutsu Kaisen — the S1 color plates

What the PO is pointing at: **S1's per-episode color cards** — the eyecatch /
end-of-episode plates, each episode tinted in its own scheme. Verification:
✔ r/JuJutsuKaisen thread confirms the S1 eyecatch system (the OST even ships
"Eye Catch A" / "Eye Catch B" tracks); ✔ r/anime eyecatch thread names JJK S1
among the shows with beautiful per-episode eyecatches; ⚠ the full 24-episode
plate set is fan-documented (Pinterest/Twitter collections), not a single
canonical source — so the practical extraction below is from two curated
palette sites that already did the work:

- **SchemeColor — 18 Jujutsu Kaisen palettes** (✔ extracted, full hex):

| Plate | Hex | Suggested fit |
|---|---|---|
| JJK-01 | 2E2D35 C0C250 F2F1D8 C3CCCF 936743 503320 | B09 house (moss + plaster) |
| JJK-02 | 6B4A41 F1D3C0 E9F4F4 DCA9AA 365572 323651 | **B05 kitchen** (warmest plate) |
| JJK-03 | 7F5977 373A3F BABABA 2F3547 EED0BB | B12 fridge (enamel + plum) |
| JJK-04 | 392B28 E3E3E5 2A292B F0E2D7 | B12 alt / B13 shop wood |
| JJK-05 | 212832 3F4659 8592A7 EEEFEA | **B10 road** (asphalt + sky) |
| JJK-06 | 273333 CDC1B5 4D442B 23284E 563E55 93824A | **B09 house** (plaster + pond) |
| JJK-07 | EBBF9E CA9688 F3F3F3 223148 | B14 clothesline (linen) |
| JJK-08 | BACCCF 272633 DCD3C9 6B6F6F 25345A | B11 winter tint |
| JJK-09 | FFF1E9 DDD6D6 30669B 24321A 9CA486 E9E4C6 | **B01 letter post** (morning cream) |
| JJK-10 | 272452 C581DD E1ECF0 D4CDC2 F6E2D8 | B14 dusk pass (⚠ C581DD is loud — accent only) |
| JJK-11 | CD915C 956959 F3DFE2 515390 B69A6E F0E7E5 | **B13 shop** (counter + ledger) |
| JJK-12 | C8A092 FAD7BB F5F5F5 A9964F 293134 | **B08 family photo** (sepia) |
| JJK-13 | 9B3284 110970 1DA4AC D8CDAB CA910D 00646F | **B07 colors** (most saturated) |
| JJK-14 | 222D55 416239 D7A03E F0D9C9 37536C | **B02 hens / B03 garden** (dawn + field) |
| JJK-15 | 26334D C8AB1A FBD9B9 3A4C6E 141D2C | **B04 yard** (hay + barn) |
| JJK-16 | F2F0E2 415F78 FFD3B9 E6B1A7 BD4F4F 272420 | **B15 arrival** (the capstone plate — has its own red) |
| JJK-17 | 282D3F C7383C DD969A F3CAAC 814E31 2C352B | **B06 garage** (rust red) |
| JJK-18 | 27254C 564A94 9B8AB4 F2ECF8 45B0D2 1F232F | B11 night / B14 dusk |

- **Anime-Colors — Jujutsu Kaisen series character plates** (✔ site verified;
  the series page is paginated — the first page carries the minor characters
  (Juzo Kumiya, Manami Suda, Niji Ebina, Bayer, Larue, Kokun, Ogami, Haruta
  Shigemo, Toshihisa Negi, Ogami's grandson, Junpei Yoshino, Uraume — each with
  6–10 hex); the main-character plates (Gojo, Itadori, Fushiguro, Nobara,
  Sukuna, Hanami ✔ page exists) live on later pages / individual URLs. Use as
  **sprite-level** palettes (character tinting), not scene plates.

### 5.2b Character-color derivation (first-pass draft — ⚠ recalled hex, not plate-extracted)

The draft's alternative reading of "JJK plates": S1 is built on saturated
character colors over deep blacks (Yuji = black + pink, Sukuna = pink/magenta,
Megumi = black/white, Nobara = orange), applied as **flat full-bleed banner
backgrounds** with art on top:

| Stage group | Background | Accent | Source |
|---|---|---|---|
| Letters / numbers | `#FF4D8D` pink | `#1A1A1A` ink | Yuji/Sukuna pink |
| Fruit / dacha | `#FF8C42` orange | `#2E7D32` leaf | Nobara orange |
| Animals / farm | `#FFD93D` yellow | `#6D4C41` barn brown | warm farm |
| Kitchen / food | `#FF6B6B` coral | `#FFF3E0` cream | appetite red |
| Garage / mechanic | `#29B6F6` steel blue | `#FFEB3B` hazard | workshop |
| Town / transport | `#7E57C2` violet | `#FFCA28` taxi | night city |
| Weather | `#4FC3F7` sky | `#E1F5FE` cloud | sky states |
| Money / shop | `#66BB6A` green | `#FFD54F` coin | cash register |

Its rules (kept): banner = flat color block + dark outline (pixel, no
gradients); character colors stay as art, never as UI chrome; text always DOM
with contrast ≥ 4.5:1. Its scope claim: "replaces the red-only identity for
BASIC mode only — grammar mode keeps its current themed palettes."

**Merge verdict (two plate systems, one recommendation):** the SchemeColor
plates (§5.2) are *scene* palettes — painted 480×270 backgrounds, the
art-direction pipeline. The character-color table (§5.2b) is a *flat-block*
system — cheaper, louder, more "mobile game banner," but it fights
art-direction rule 4 (red constant) and rule 5 (the board stays severe).
Recommendation: **§5.2 plates for the painted scenes; §5.2b flat blocks for
the hub's banner cards** (the stack itself is UI, not scene — flat color +
title + stars reads better as a list than 16 thumbnails). Red stays the accent
in both (the stamp motif, the thread, the terminal). PO pick if it matters.

### 5.3 The Lospec standards (ready palettes, ✔ hex verified this pass)

- **Endesga 32** (lospec.com/palette-list/endesga-32, CC0, 210k downloads —
  the workhorse; ✔ all 32 hex via magicpixel.art):
  `be4a2f d77643 ead4aa e4a672 b86f50 733e39 3e2731 a22633 e43b44 f77622
  feae34 fee761 63c74d 3e8948 265c42 193c3e 124e89 0099db 2ce8f5 ffffff
  c0cbdc 8b9bb4 5a6988 3a4466 262b44 181425 ff0044 68386c b55088 f6757a
  e8b796 c28569`
- **AAP-64** (lospec.com/palette-list/aap-64, 85k downloads, by Adigun A.
  Polack; first 32 of 64 verified):
  `060608 ffffff 141013 3b1725 73172d b4202a df3e23 fa6a0a f9a31b ffd541
  000000 fffc40 d6f264 9cdb43 59c135 14a02e 1a7a3e 24523b 122020 143464
  285cc4 249fde 20d6c7 a6fcdb fef3c0 fad6b8 f5a097 e86a73 bc4a9b 793a80
  403353 242234` (+ 30 more on the page)
- **Apollo** (lospec.com/palette-list/apollo, 48 colors verified):
  `172038 ffffff 253a5e 3c5e8b 4f8fba 73bed3 a4dddb 000000 19332d 25562e
  468232 75a743 a8ca58 d0da91 4d2b32 7a4841 ad7757 c09473 d7b594 e7d5b3
  341c27 602c2c 884b2b be772b de9e41 e8c170 241527 411d31 752438 a53030
  cf573c da863e 1e1d39 402751 7a367b a23e8c c65197 df84a5 090a14 10141f
  151d28 202e37 394a50 577277 819796 a8b5b2 c7cfcc ebede9`
- **Sweetie 16** (lospec.com/palette-list/sweetie-16, by GrafxKid — "a modern
  PICO-8 alternative"; verified):
  `1a1c2c 5d275d b13e53 ef7d57 ffcd75 a7f070 38b764 257179 29366f 3b5dc9
  41a6f6 73eff7 f4f4f4 94b0c2 566c86 333c57`
- **PICO-8** (lospec.com/palette-list/pico-8 — the 16-color fantasy console
  set; verified):
  `000000 1D2B53 7E2553 008751 AB5236 5F574F C2C3C7 FFF1E8 FF004D FFA300
  FFEC27 00E436 29ADFF 83769C FF77A8 FFCCAA`

### 5.4 The rule set for stage backgrounds

1. **5–7 colors per scene plate** (JJK plate + EDG supplements), 16–24 max
   including tints (art-direction A.3).
2. **Protocol red `#C1121F` + cream `#F2E8DC` ride on every plate** — the world
   is colorful; the terminal is not (rule 5).
3. **Text-free backgrounds** — Cyrillic is DOM (rule 1); banner titles, day
   magnets, trough plates, tool labels are all DOM text over the art.
4. **Tints, not repaints** — B11's four seasons and every day/dusk/night
   variant are hue/value shifts of one painting.
5. **Nearest-neighbor, integer-scaled** — 480×270 base, ×2/×3/×4.
6. **Per-banner plate assignment** lives in the banner JSON (`plate: "jJK-14"`
   + hex list) — the art-batch prompt takes the plate hex as style guidance.
7. **The board stays theme-colored** — banners paint the world, the HUD theme
   paints the machine (§5.1 interaction).
8. **Flat-block banner cards** in the hub use the §5.2b character-color system
   (flat color + dark outline + DOM title, contrast ≥ 4.5:1) — the hub is UI,
   the scenes are painted. (Merge verdict, §5.2b.)

---

## 6. Flags, gaps, recommended build order

**Open flags for the PO:**
1. Paposhka = dad (B03/B06 same man) or grandma? (§0)
2. B01 opener: dacha mailboxes or the bookshop counter (existing bg)? (§2 B01)
3. Star model: AB-faithful score thresholds vs mistake caps (§4.2 — recommend caps) + hidden-star as scene condition vs separate collectible (§4.2).
4. Save: `padezh.basic.v1` vs `padezh.story.v1` keyspace (§4.5 — recommend basic.v1).
5. Palette system: painted JJK scenes + flat-block hub cards (§5.2b merge verdict) — or full flat-block BASIC identity (draft's claim: replaces red-only for BASIC only).
6. Numbers range: 0–100 vs 0–1000 (тысяча) (§1 B2).
7. Grammar-mode gate: hard unlock vs soft bridge (§4.3 — recommend soft).
8. Body vocabulary: fold into B15 vs optional B19 (§2).
9. School/phone: stubs B17/B18 shipped in wave 4 or folded? (§2)
10. Cursive: deferred post-BASIC — confirm.
11. Pixel Cyrillic font gate before any banner chrome ships (A.4 candidates unverified).
12. TTS letter-voice pass (blocks B01 quality) — same native-speaker gate as dialogue.

**Gaps (engine/art):** BASIC save schema (specced), banner hub UI (specced),
4 mini-game modules (flappy/crossy/rope/stack — ~530 lines), ~8 new dacha-world
backgrounds + 2–3 new busts (Нина, dedushka, shop woman optional) + produce/icon
sprite casts, validator extension for the new item shapes, `levels.js` registry
entries ×16+.

**Build order:**
- **Wave 1 (the PO's four + the alphabet):** B01, B02, B03, B04 — one new
  mini-game module (rope), the rest is the existing loop. B01–B03 need zero new
  tech; B04 introduces rope.js.
- **Wave 2:** B05, B06, B07, B08 — flappy.js (B07), card flip (B08); B06
  reuses rope.
- **Wave 3:** B09, B10, B11, B12 — crossy.js (B10); B11 is the tint-variant
  proof (cheapest paint).
- **Wave 4:** B13, B14, B15, B16 (+ stubs B17/B18) — phrase frames (B15), rope
  peg variant (B14), math + stack (B16). The Приёмка gate lands here.
- **Throughout:** every RU line on the spot-check list (the `gen-spotcheck.mjs`
  pattern), every icon through `tools/art-batch.py`, every plate in the banner
  JSON.

---

## Sources

- GitHub API repo searches (stars/licenses verified 2026-12-29): ssusnic/Machine-Learning-Flappy-Bird, uralozden/flappy-bird, marksteve/dtmb, IgorRozani/flappy-bird, Diegodsha/Flappy-owl, sourabhv/FlapPyBird, shivmsit/FlappyBird, Hernandez712/FlappyBird, Jibby-Games/Flappy-Race, EvanBacon/Expo-Crossy-Road, zayennn/crossy-road.github.io, kisernl/crossy-road-clone-tutorial, CrossQuest/CrossQuest, Firnox/CrossyRoad, denodell/frogger, alexsales/frontend-nanodegree-frogger-arcade-game, Tombarr/kaios-frogger, LuukOV/Cut-the-rope, RicardoDuinkerken/CutTheRopeMatterPixi, Compu-Visual-UNAL20262/CutTheRope, ssvendse/RW_SnipTheVine, padfoot33/CutTheRope-Replica, ahmettopak/CutTheRopeClone, Ton-X/CutTheRope_Clone, ForrestS2017/Cut-The-Rope-Clone.
- First-pass lane draft (sibling subagent, same dir, superseded by this file): topic map, Stack/Card-flip families, hidden-star + golden-egg rules, character-color JJK table, ⚠-flagged repo citations (geongeorge/Flappy-Bird-Phaser3, ra-raptor/FlappyBirdPhaser, giotiskl/Canvas-Bird) and the AB wiki star/golden-egg claim.
- https://www.schemecolor.com/palettes/jujutsu-kaisen — 18 JJK palettes, full hex (extracted).
- https://www.anime-colors.com/jujutsu-kaisen-series — character plates (series page paginated; Hanami page exists).
- https://lospec.com/palette-list/{aap-64, apollo, sweetie-16, pico-8} — hex verified via page extract (site-chrome hex stripped); endesga-32 via magicpixel.
- https://magicpixel.art/palettes/endesga-32 — all 32 Endesga hex (CC0).
- https://brm.io/matter-js/ — Matter.js (MIT) + rope-constraint demos; https://daily.dev/blog/top-9-open-source-2d-physics-engines-compared/ — Box2D lineage (Angry Birds, Cut the Rope).
- Reddit: r/JuJutsuKaisen "Episode interval song?" (OST Eye Catch A/B) + r/anime "Does anime still do the eye-catch any more?" (JJK S1 eyecatches named).
- Arqade (gaming.stackexchange.com) — Angry Birds star rating = score thresholds.
- Repo: FIRST-LEVELS.md, lane-mishima/{characters,art-direction,dialogue-outline}.md, BUILD-REPORT.md, src/art/README.md, src/css/style.css:8–48, src/js/levels.js, src/README.md.