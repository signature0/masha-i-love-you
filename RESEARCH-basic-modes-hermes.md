# BASIC MODE — research (Hermes lane)

Status: RESEARCH ONLY. No code. Target build: `masha-i-love-you`.
Structure: BASIC click → stacked banner list (pixel art + title). Grammar mode
stays as built (Protocol №1 past tense). Basics feed the same journal.

## 1. Complete topic map — what a beginner must know (and what was missing)

PO list: letters, numbers, basic math later. **Missing and added (flagged):**

| # | Topic | RU anchor | Why it must exist before grammar |
|---|---|---|---|
| 1 | Alphabet | А–Я, case | already owed by prologue ("we start with the alphabet") |
| 2 | Numbers 1–1000 | один → тысяча | counts, prices, clock — no numbers, no daily Russian |
| 3 | Colors | красный, синий | describes everything; 8 words, huge payoff |
| 4 | Days / time | понедельник, сейчас | "when" questions unlock from day one |
| 5 | Greetings / pronouns | здравствуйте, я/ты/он | first spoken sentences |
| 6 | Family / people | мама, папа, друг | the story's own cast — free motivation |
| 7 | Body / feelings | голова, устал, рад | "how are you" beyond memorised phrase |
| 8 | Fruit & vegetables | яблоко, морковь | PO example: paposhka's dacha |
| 9 | Animals | курица, коза, корова | PO example: grandfather's farm |
| 10 | Food & kitchen | хлеб, суп, чай | PO example: mum's kitchen |
| 11 | House & clothes | дом, рубашка | "where things live" |
| 12 | Weather & nature | дождь, солнце | conversation filler, zero grammar cost |
| 13 | Transport & town | автобус, улица | directions need nouns first |
| 14 | Tools & mechanic | молоток, колесо | PO example: father's car fix |
| 15 | Money & shop | рубль, дорого | buy/sell is the first real transaction |
| 16 | School & work | школа, работа | identity words: "I am a…" |
| 17 | Phone & tech | телефон, сообщение | modern daily life |
| 18 | Basic math | +, −, × (later) | after numbers settle; 1+1 before × |
| 19 | Questions & requests | где? сколько? дай! | imperative "дай" is the first verb he uses |

NOT in basics (stay in grammar mode): past tense (Protocol №1), cases,
present tense, aspect, plurals beyond counting.

## 2. Banner stages (story order, one short story + art brief each)

1. **«Первый урок»** — Masha teaches letters at the bookshop counter.
   Art: counter, letter tiles, bookshop bg (have: bg-dubai-bookshop).
2. **«Считаем в саду»** — paposhka counts apples on the dacha fence.
   Art: dacha garden, apple tree, paposhka bust.
3. **«Цвета дома»** — painting the fence with Masha; every colour named.
   Art: fence, paint pots, dusk light.
4. **«Неделя в городе»** — days of the week on market stalls.
   Art: market stalls, clock tower.
5. **«Знакомые лица»** — family words via the address record (no faces shown
   until earned — ladder intact). Art: doorway, coats rack.
6. **«Сад папы»** — paposhka's dacha: vegetables + fruit harvest.
   Art: vegetable beds, fruit tree, basket.
7. **«Ферма деда»** — grandfather's chicken / goat / cow.
   Art: barn, fence, animals (pixel, no text).
8. **«Кухня мамы»** — mum's kitchen: food stuff, cooking verbs later.
   Art: kitchen, pots, table.
9. **«Одежда и дом»** — mum helps sort clothes; house rooms.
   Art: wardrobe, rooms.
10. **«Погода за окном»** — weather from the window (reuse corniche bg).
    Art: window, sky states.
11. **«Город и транспорт»** — bus stop, streets, town.
    Art: bus, street signs (DOM text only).
12. **«Гараж отца»** — father fixes the car; tools + mechanic words.
    Art: garage, car on blocks, tool wall.
13. **«Магазин»** — money, prices, buying. Art: shop counter, till.
14. **«Школа и работа»** — school/work identity words. Art: school gate.
15. **«Телефон»** — messaging, phone words. Art: phone, chat bubbles (DOM text).
16. **«Счёт»** — basic math: add/subtract in the market, × at the dacha.
    Art: abacus, market scale.

## 3. Games — one-touch only, open-source availability + art needed

### Flappy — «Летчик» (letters & numbers)
- One tap = flap. Pass gates labelled with the target letter/number;
  hit a gate = collect, hit a pipe = mistake.
- Open source: Phaser 3 clones (geongeorge/Flappy-Bird-Phaser3,
  ra-raptor/FlappyBirdPhaser) and framework-free canvas
  (giotiskl/Canvas-Bird). **Use the canvas one** — our stack is no-framework;
  ~150 lines, gravity + pipe spawn only.
- Art needed: 1 bird sprite (3-frame flap), 2 pipe skins, 1 bg. ~4 assets.

### Crossy Road — «Переход» (words)
- Tap to hop forward one cell; lanes of traffic (trucks, rivers, trains);
  hop onto the matching word tile, dodge the rest.
- Open source: original is Unity; JS route = Phaser isometric grid
  (zayennn/crossy-road.github.io is the HTML/CSS/JS reference).
  We build the grid ourselves — it's just rows + timers, no engine needed.
- Art needed: character top-down sprite (4 walk frames), car/truck/river
  tiles, 8 ground tiles. ~12 assets.

### Cut the Rope — «Разрезать» (fruit & food)
- Tap a rope to cut it; fruit swings and drops into the mouth below.
- Open source: Matter.js rope = `Constraint.create` chain + segment-intersection
  cut test (documented, single file, MIT). Unity clones exist but we don't
  need them — Matter.js IS the clone.
- Art needed: rope segment, fruit set (reuse Level 1 icons), mouth plate,
  background. ~6 assets. **Highest delight per line of code.**

### Stack — «Башня» (numbers & math)
- Tap to drop a moving block; align it, the overhang falls off. Block shows
  a number; collect in sequence / sum to target.
- Open source: trivially original — one moving rect + shrink logic, no
  library. (Stack.io style; no engine needed at all.)
- Art needed: 1 block skin, background gradient. ~2 assets.

### Card flip — «Карточки» (review / pairs)
- Flip pairs: icon ↔ word. Memory match as the between-category review.
- Open source: pure DOM/CSS, no library.
- Art needed: reuse word icons. ~0 new assets.

**Selection:** Cut the Rope (fruit/food), Crossy Road (words), Flappy
(letters/numbers), Stack (math), Card flip (review). Five games, one tap
each, zero frameworks — everything fits the existing canvas + DOM stack.

## 4. Stage & achievement board (Angry Birds, adapted)

Verified from Angry Birds wiki: **1★ = complete the level; 2★ = good score;
3★ = hard score / complex tactic; three-star all levels in an episode →
Golden Egg.** Cut the Rope uses the same 3-star + collectible model.

Ours, per stage:
- **1★** finish the stage (any mistakes).
- **2★** finish with ≤1 mistake.
- **3★** flawless **and** collect the hidden star (one per stage, placed
  in a side lane — finding it is the "complex tactic").
- Stage complete → stamp «СДЕЛАНО», next banner unlocks, score banked.
- **Achievement board** (journal tab, not a new screen): per-stage stars,
  word gallery (icons collected), streak, "Golden Egg" = all stages in a
  banner group three-starred → unlocks the group's bonus stage.
- Scores persist in `padezh.story.v1` flags (same store, separate keyspace).

## 5. Colors — Jujutsu Kaisen season 1 plate (derived from character colors)

Season 1 is built on saturated character colors over deep blacks:
Yuji = black + pink, Sukuna = pink/magenta, Megumi = black/white, Nobara =
orange. Applied as stage backgrounds (banner = full-bleed color, art on top):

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

Rules: banner = flat color block + dark outline (pixel, no gradients);
character colors stay as art, never as UI chrome; text always DOM with
contrast ≥ 4.5:1. This replaces the red-only identity for BASIC mode only —
grammar mode keeps its current themed palettes (neon/sand/dusk).
