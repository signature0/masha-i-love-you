# BUILD REPORT — ПАДЕЖ · Протокол, Gate 1 story slice

Build directory: `/AI/agents/workspaces/_active/padezh-mishima-build`
Date: 2026-12-29 · Lane: MISHIMA (Gate 1 direction per ADR-001 + BUILD-BRIEF/-2)
Signal: `npm run test` (engine 61) + `npm run test:story` (story 19) + browser smoke over `file://`.

---

## 1. What was built

The Gate 1 story game: a visual-novel / protocol-drama layer mounted **around**
the already-verified `PadezhEngine` (Russian past-tense falling-block game),
exactly as ADR-001 prescribes — keep the engine, extend a story layer around
it, seam = the engine's named-event bus (`onEvent`).

The slice walks the full narrative spine:

1. **Title card** — «ПАДЕЖ · Протокол» (title beat, no text box).
2. **Difficulty choice** — ЛЕГКО / СРЕДНЕ / ТЯЖЕЛО → modes chill / purist / hard
   (+ hints forced on/off). The choice is a story beat, not a settings menu.
3. **Prologue «Знакомство»** — Al Quoz studio, the water-damaged 1961
   «Капитанская дочка», the Deira bookstall, «Береги честь смолоду», montage.
4. **Act I «Условие»** — rooftop proposal, Masha's «Я уже согласилась», the
   father from Moscow, the condition («Прошедшее время — время сделанного»),
   the terminal out of the folio, the address record opens at «испытуемый».
5. **Tutorial** — Masha's whispers, three capped tip lines (`tipsUsed`).
6. **Protocol №1** — 30 verbs, the shipped engine, the father watching through
   event-keyed log lines (the ticker, non-blocking).
7. **Verdicts** — ПРИНЯТ (10 clears → letter-1 → closing) / ПРЕРВАН (pile-out →
   tea → restart, counters reset, story re-subscribed).
8. **Closing** — cond-gated letter beat, slice done → free play.
9. **Journal** — СВОДКА / ПРОТОКОЛЫ / АДРЕСНАЯ ЗАПИСЬ / ПИСЬМА / КОНЦОВКИ /
   ЖУРНАЛ ОТКЛОНЕНИЙ. The vy/tu meter is never visible in play — the journal
   *is* the meter.

Hidden approval meter: the vy/tu address ladder (испытуемый → Мазен → ты) is
recorded in the save from beat `set` fields; the journal renders it.

## 2. Files (new vs touched)

### New — story layer (~1,615 LOC incl. scene data)

| File | LOC | Role |
|---|---|---|
| `src/js/save.js` | 164 | `padezh.story.v1` store: shape-validated load (PI-FIX-2 defense), storage shim → in-memory fallback, vy/tu LADDER, DIFFICULTIES, LOG_MAX 60 |
| `src/js/story.js` | 643 | pure `create()` scene-runner + protocol state machine + event-keyed dialogue + difficulty + journal state (DOM-free, headless-testable); browser `attach()` glue: HUD buttons, journal modal, pause bookkeeping, art probing, boot decision |
| `src/js/dialogue.js` | 337 | DOM overlay: plate, typewriter (prefers-reduced-motion aware), gloss, portrait slot (art probe + text-bust fallback), choices, stamps, letters, history log, skip, event-line ticker, modal capture-phase keys |
| `src/js/scenes/scenes-prologue.js` | 107 | title card + «Знакомство»; documents the BEAT SCHEMA (the shared contract) |
| `src/js/scenes/scenes-act1.js` | 90 | «Условие» + Masha's three whisper tips |
| `src/js/scenes/scenes-protocol1.js` | 99 | p1-open (4 lines) + pass verdict (6) / interrupt verdict (5) + slice closing — interstitial budget ≤10 per boundary honoured |
| `src/js/scenes/scenes-flow.js` | 74 | `PADEZH_SCENES_FLOW`: flow (scene ids + protocol numbers), speakers, protocols, eventLines (every/cooldown/once/when), letters, endings. Adding a protocol later = level JSON + scene data + one registry entry — DATA, NOT CODE |
| `src/art/README.md` | 42 | orchestrator art drop zone manifest (portraits + bgs, rules, fallbacks) |
| `src/tools/gen-spotcheck.mjs` | 112 | dialogue spot-check generator → `src/data/dialogue-spot-check.md` |
| `tests/story-test.mjs` | 475 | 19 headless tests: save round-trip/corruption/sanitization, hard-mode line, cond branches, skip, difficulty, full flow, interrupt+restart re-subscribe, resume, snapshot-pause force-resume, intro gate, replay, boot decision, journal, event filtering |

### Touched (minimal, per ADR-001 §2/§8)

| File | Change |
|---|---|
| `src/js/engine.js` | **one line**: `hard: { speed: 1.35, nearMiss: 0.75, pile: 6 }` in MODES (the brief's table addition) |
| `src/js/game.js` | mount hooks only: `_storyPause/_storyRestart/_setHints/_setMode` on the `PadezhGame` export; `doRestart()` notifies the story (`window.PadezhStory.onRestart()`); boot attaches after `start()`; hard-mode label + 3-way mode cycle + `modeLoad` accepts hard |
| `src/index.html` | HUD: ИСТОРИЯ + ЖУРНАЛ buttons; story overlay + ticker + journal markup; 6 script tags (scenes ×4, save, story, dialogue) before game.js |
| `src/css/style.css` | story layer block (~330 lines): overlay, bg gradient fallbacks per scene id, portrait/bust, title card, box/plate/choices/stamp/letter, history, ticker, journal, mobile + reduced-motion; `#toast` z 50→70 (above the overlay) |
| `package.json` | `test:story`, `test:all` scripts (`test` stays the engine gate) |
| `src/data/dialogue-spot-check.md` | generated — 60 scripted lines + 8 event lines, quote + letter flagged, vy/tu marked |

## 3. The seam (ADR-001 §6, as implemented)

- **game.js drains `state.events` every frame** → the story subscribes through
  `PadezhEngine.onEvent(s, fn)` (the `_subs` list), not the queue.
- **`restartInto()` wipes `_subs`** → the story layer owns the restart path:
  `doRestart()` calls `PadezhStory.onRestart()`, which re-subscribes and resets
  per-sitting counters (wrongFirst, every-N, cooldowns).
- **Pause bookkeeping**: the story pauses only a *running* board
  (`pausedByStory`); on resume it also **force-resumes** a pause it doesn't own
  (the PI-FIX-2 session snapshot can restore `status: paused` across reloads)
  — except the first-run intro gate, which stays sacred until «ИГРАТЬ».
- **Boot decision** (`bootAction()`, pure + tested):
  `resume` (mid-protocol reload) → `start` (slice not complete: first run or
  mid-story reload → title card) → `free` (slice done: free play; ИСТОРИЯ replays).

## 4. Save schema (`padezh.story.v1`, VERSION 1)

```
{ version, started, act, protocol, done[], attempts{}, endings[], letters[],
  address, difficulty, tipsUsed{}, flags{}, log[{t,sp,ru,en}] (max 60) }
```
flags carry: `protocolActive`, `sliceDone`, `protocol1Done`, one flag per
collected letter (`letter-1`), and every beat `set` (vy/tu ladder moves).
Every field shape-validated on load; corrupt JSON / unknown version / wrong
types degrade to defaults; `localStorage` throwing (private mode, file://)
falls back to an in-memory store. Separate from `padezh.sr.v1` by design:
SR memory is the engine's, story progress is the story's.

## 5. Event-keyed lines (the father's log, `eventLines`)

| Event | Line | Throttle |
|---|---|---|
| `answerWrong` | Ничего. Я тоже ошибалась. (Masha) | once/run |
| `answerWrong` | Отклонение. | every 3 |
| `answerCorrect` | Записано. | every 7 |
| `rowCleared` | Непрерывно. Принято. | cooldown 45s |
| `levelUp` | Темп: выше. | cooldown 25s |
| `streakFrozen` (froze) | Поправка. Занесём. | once/run |
| `mistakeCleared` | Ошибка снята. Пиши дальше. | cooldown 45s |
| `restart` (hook) | Начинаем сначала. | on restart |

Rendered in the non-blocking ticker (`#story-log`) — the board keeps running.
`rotate/pause/resume` noise never reaches it (tested).

## 6. Difficulty

| Choice | Mode | Hints | Speed | Near-miss | Pile |
|---|---|---|---|---|---|
| ЛЕГКО | chill | forced ON | ×0.8 | 0.25 | 8 |
| СРЕДНЕ | purist | untouched | ×1.0 | 0.5 | 6 |
| ТЯЖЕЛО | hard | forced OFF | ×1.35 | 0.75 | 6 |

## 7. Verification evidence

**Headless (node v22.24.0):**
- `node tests/engine-test.mjs` → **61 passed, 0 failed** (baseline protected: engine.js +1 line only).
- `node tests/story-test.mjs` → **19 passed, 0 failed**.
- `npm run validate` → 30 entries checked, 0 rejected.

**Browser smoke (Chrome via CDP, `file://` boot, 390×844 mobile emulation):**
- Boot: all 7 story globals present, title card «ПАДЕЖ · Протокол» rendered,
  overlay open, game paused by the first-run intro underneath — no `#data-error`.
- Walk: skip → choice [easy/medium/hard] → EASY → mode chill + «РЕЖИМ: CHILL»
  + hints ON → skip ×4 → protocol live.
- Play: 10 correct drops → clears 10, score 16 (row-clear bonus), ticker fired
  «Темп: выше.» (level 5) and «Записано.» (7th correct) → verdict-pass scene,
  board paused by the story.
- Verdict: skip → closing (letter beat + cond beat) → phase play, board resumed.
- Journal: all six sections — chips (СЧЁТ 16 / ВЕРНО 10 / СЕРИЯ 10 / ЛУЧШАЯ 10
  / РЕЖИМ CHILL / СЛОЖНОСТЬ EASY), green ПРИНЯТ stamp, ladder
  ●испытуемый / ○Мазен / ○ты, letter card, 3 ending slots, 3 log lines.
- Save readback (`padezh.story.v1` in localStorage): done [1], letters
  [letter-1], address ispymuemy, tipsUsed {1:3}, full log.
- Keyboard: real Space keydown ×2 advanced the dialogue (capture handler).
- Mobile: innerW 390, scrollW 390 (no overflow), box 370.
- Reload matrix: mid-slice reload → title card + protocol force-resume →
  running; after-finish reload → free play, no interruption; ИСТОРИЯ replay →
  title card again.
- Screenshots (vision-checked): title card, dialogue box beat, journal,
  mobile — `/home/mazen/.hermes/cache/scratch/mishima-smoke-{dialogue,journal,mobile}.png`.

**Bugs found and fixed during the build (not after):**
1. `applyDifficulty` read a phantom `flowData.__difficulties` → wired through
   `opts.difficulties`.
2. Closing beat `cond: "letter-1"` read `save.flags` but `collectLetter` only
   pushed to `save.letters` → letters now set their flag too.
3. Reload boot decision dropped returning players into free play with no way
   back into the story mid-slice → `bootAction()` + `sliceDone` flag.
4. Session-snapshot restore (`status: paused`) stuck the board frozen under a
   live protocol → `storyResume` force-resumes non-intro pauses.

## 8. Russian-content status (proposal §1.7)

`src/data/dialogue-spot-check.md` — generated, 60 scripted lines + 8 event
lines, every line numbered with scene, speaker, vy/tu mark, RU + EN. Flagged:
«Береги честь смолоду» + 1961 edition (QUOTE row), letter-1 (LETTER row).
All beats carry `rev: 1`; scenes carry `review_status: "NEEDS HUMAN REVIEW"`.
**Sign-off is pending a native speaker** — the wiktionary flag on the level
JSON is not the sign-off. Verb-form grammar lines use only forms verified in
level data (reading/gender lessons) or natural speech flagged in the list.

## 9. Known limitations / next steps

- **Art**: no PNGs yet — gradients + text-bust fallbacks are the renderers
  today. Drop files per `src/art/README.md`; they swap in on next load.
- **Act II–IV** (protocols №2–№4: повторный контроль / Вид / Падежи): scene
  data + registry entries + level JSONs; the runner already walks numbers.
- **Endings gallery**: three slots render ☆ unseen; Act III fills them.
- **Native-speaker sign-off** of the spot-check list (risk R1).
- **TTS**: story lines are not spoken (the voice gate covers game feedback
  only) — deliberate for Gate 1.
- The vy/tu ladder currently moves only on scripted beats (Act I opens it at
  «испытуемый»); verdict-driven promotion lands with Act II.

## 10. How to run

```
# play (offline, no server needed — file:// boot is a hard constraint):
file:///AI/agents/workspaces/_active/padezh-mishima-build/src/index.html

# or served:
cd src && python3 -m http.server 8097     # http://localhost:8097/index.html

# tests:
npm run test        # engine gate (61)
npm run test:story  # story layer (19)
npm run test:all    # both
npm run validate    # level data validator

# regenerate the spot-check list after editing scenes:
node src/tools/gen-spotcheck.mjs
```

Reset the story: clear `padezh.story.v1` from localStorage (or DevTools →
Application → Local Storage → delete the key). `ПadezhStory._runner()._debug()`
exposes phase/scene/beat/flags for probes.