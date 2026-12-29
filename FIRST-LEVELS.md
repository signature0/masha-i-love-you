# First levels — «МАША, Я ЛЮБЛЮ ТЕБЯ»

Status: CONCEPTS ONLY (no code). Target build: `masha-i-love-you`.
Constraint honoured: no Tetris needed — both levels are **fall + land on target**,
the same input as the main board. Only the landing rule changes.

Grounding notes (verified in the build):
- Prologue already promises: "we start with the alphabet" — Level 0 is owed canon.
- TTS (`src/js/tts.js`) already speaks Russian — word/letter audio is free.
- `level1-past-tense.json` already teaches the only letters that matter for
  Protocol №1: **-л, -ла, -ло, -ли**. The alphabet level should teach letters
  *through* those endings, not abstractly.
- Art: Node 2 Qwen-Image batch already runs (`tools/art-batch.py`); icons are
  one prompt per item. No new pipeline.

---

## Level 0 — АЗБУКА (Alphabet)

### Recommended: «Почта букв» — Letter Post
- A letter falls (А / а / Я / я …). Bottom row: **two mailboxes — big and small**.
  Drop each letter into the right case box.
- Why: case is the one alphabet skill that pays off immediately — endings
  -ла/-ло differ by the letter *shape* he must read fast, and Russian has no
  case ambiguity to trip on later. 33 letters → 12 shown per sitting, in
  pairs (А→а), vowels first (they appear in every ending).
- Wrong drop: letter bounces back, Masha re-speaks it (TTS), no punishment.
- Clear: stamp «СДЕЛАНО» → unlocks Level 1.

### Alt: «Охота на звук» — Sound Hunt
- Masha says a sound (TTS). A rain of letters falls; tap the one that makes it.
- Best for the first 8 minutes ever — pure ear→letter, zero reading.
- Weakness: TTS voices letters unevenly; needs the same native-speaker pass
  as dialogue. Keep as the *intro screen* of Почта букв, not a separate level.

### Alt: «Змейка» — Letter Ladder
- Collect letters in order А→Я; the snake grows, a wrong letter eats a segment.
- Good arcade feel, bad pedagogy: order-recall ≠ recognition, and Protocol №1
  never asks for order. Skip unless arcade > learning.

---

## Level 1 — ПОВСЕДНЕВНОСТЬ (Everyday words)

### Recommended: «Рынок» — Market Drop
- An **icon falls** (🍓 strawberry, 🍎 apple, 🔨 hammer …). Bottom row:
  **three word slots** — one correct Russian word, two distractors **from the
  same category** (яблоко / груша / слива). Drop the icon on its word.
- Categories unlock in order: **fruits → vegetables → tools → house →
  transport → money**. 12 words per category, 3 mistakes = tea break (not fail).
- Correct: word is spoken (TTS), word card lands in the journal's word gallery.
- Wrong: Masha says the right word once; the item returns twice (SR rule
  already in the engine, RULES-001 §5).
- Distractor rule is the whole lesson: same-category foils force real
  discrimination — «яблоко» vs «груша» is a vocabulary test, not a guess.

### Alt: «Заказ» — Shopkeeper's Order
- Customer speech bubble: «Хочу грушу». Pick the right basket from a grid.
- Dialogue-driven and story-adjacent (Dubai market → Moscow), but grid-picking
  is slower than falling drops and teaches recognition only — no production.
  Use as the **category-completion scene**, not the core loop.

### Alt: «Огород памяти» — Memory Orchard
- Pairs: icon column vs word column, match them (memory game).
- Excellent as a **review round** between categories (spaced repetition in
  disguise). Too passive as the main level — no falling, no timing, no stakes.

---

## Progression (the only part that matters)

```
Азбука (12 letters) → Рынок: fruits → vegetables → tools → house →
transport → money → ПРОТОКОЛ №1 (past tense)
```

- Each level: 12 items, 3 mistakes = tea break, completion = «СДЕЛАНО» stamp.
- Alphabet feeds endings; words feed the journal gallery; Protocol №1 stays
  the exam. Nothing here re-teaches the past tense early — that is the
  father's reveal, and it lands harder if kept.
- Data shape mirrors `level1-past-tense.json`: `level_id`, `items[]`
  (icon, ru, en, category), `distractors` rule. One JSON per level, no engine
  surgery: the board/render loop is reused, only the landing rule swaps
  (case box / word slot instead of lane verb).
- Native-speaker sign-off required for every word list before shipping
  (same gate as dialogue `NEEDS HUMAN REVIEW`).
