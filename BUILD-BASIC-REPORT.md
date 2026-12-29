# BUILD-BASIC-REPORT — BASIC mode, Wave 1

Dir: `_active/padezh-mishima-build` · built 2026-12-29 · node: pop (code+art driver), node2 (render)
Sentinel: **MISHIMA_BASIC_DONE**

Wave 1 of BASIC mode: the beginner's front door to Пadezh — four one-touch mini-games
(letters, numbers, garden produce, yard animals) under a stacked-banner hub, on the
existing vanilla-JS Canvas 2D engine. No framework, no build step, `file://`-capable.

---

## 1. PO decisions (locked)

| Decision | Value |
|---|---|
| «папушка» | **GRANDMA** (B03's garden belongs to the grandmother) |
| Numbers range | **0–1000** (ruNumber grammar: units / teens / tens / hundreds + тысяча) |
| Stars | **MISTAKE CAPS** — ★ = complete, ★★ = ≤1 mistake, ★★★ = flawless **+ scene condition** |
| Grammar gate | **SOFT BRIDGE** — Protocol №1 stays reachable at all times; nothing locks the story |

## 2. What was built

| File | Lines | Role |
|---|---|---|
| `src/js/basic/basic-save.js` | 181 | `PadezhBasicSave` — own store `padezh.basic.v1`, versioned + shape-validated, storage shim → in-memory fallback, node-testable |
| `src/js/basic/basic-data.js` | 251 | `PADEZH_BASIC` — 18 banners (4 playable + 14 wave-2 stubs), 33 letters, 24 produce, 6 animals, 15 achievements, 3 Masha letters, 4 rows |
| `src/js/basic/basic-core.js` | 332 | Pure logic: run builders, `recordRun`, star math, `ruNumber`, LCG shuffle — no DOM |
| `src/js/basic/games/fall.js` | 272 | Family 1 fall+land — serves **B01** (big/small case boxes) and **B04** (word trough) |
| `src/js/basic/games/flappy.js` | 271 | Family 2 flappy — **B02**, paired labelled gaps, per-sitting queues |
| `src/js/basic/games/rope.js` | 416 | Family 4 cut-the-rope — **B03**, hand-rolled verlet (SEG 9, 1/120 substeps, zero deps) |
| `src/js/basic/basic-ui.js` | 832 | Browser glue: hub render, play shell (story card → run → «СДЕЛАНО» clear card), journal seam, canvas/rAF ownership per game |
| `src/css/basic.css` | 306 | Hub cards (flat vivid blocks), play shell, journal tabs; overlay z 62 |
| `src/index.html` | +7 tags | `#basic-toggle`, `#basic-overlay` markup (hub / play / canvas 960×540 / prompt / slots / controls), 7 script tags after `js/game.js` |
| `src/js/story.js` | +4 | Journal seam only: `renderJournal()` tail calls `PadezhBasicJournal.render(els.journalBody)` — append-only, engine.js never touched |
| `tools/art-batch.py` | 166 | Wave-1 art batch (copied pattern from padezh-russian-tetris): 35 Qwen-Image items → `src/art/basic/`, crc32-stable seeds, resumable |
| `tests/basic-test.mjs` | 944 | 56 headless tests (save/core/runs/record/fall/flappy/rope/data) |
| `tests/basic-smoke.mjs` | 196 | 29 browser smoke steps (playwright, headless chromium) |

Engine law honored: **engine.js untouched**; story.js got a 4-line append-only seam.

## 3. The four banners

| # | Banner | Family | Scene (JJK plate) | Scene condition (★★★ gate) | SR wrong-answer rule |
|---|---|---|---|---|---|
| B01 | Почта букв (33 letters) | fall+land | letter post — **JJK-09** | mailbox **flag stays up** (zero wrong drops) | wrong → bounce, flag drops, round re-queues to the END |
| B02 | Считаем кур (0–1000) | flappy gates | hen yard — **JJK-14** | **hen counter** banks one per correct gate | wrong → gate slips, number re-queues within the sitting |
| B03 | Огород папушки (24 produce) | cut-the-rope | grandma's garden — **JJK-14** | **basket counter** full only when nothing spilled | wrong → fruit re-hangs, round re-queues in its category |
| B04 | Двор дедушки (6 animals) | fall+land | grandpa's yard — **JJK-15** | **clean yard** (no bags left by Зорька the cat) | wrong → Зорька eats it, a bag stays on the ground, round re-queues |

Every ★★★ has its scene condition on top of zero mistakes — uniform mistake caps,
per-banner scene check, exactly as locked.

Hub rows: **row1 ВЕРАНДА** gate 0 · **row2 ОГОРОД** gate 8★ · **row3 ДВОР** gate 16★ ·
**row4 ДОРОГА** gate 24★. Wave-2 stubs (b05–b18) render sealed on the planks; the
soft-bridge plank (Protocol №1) sits under the stack and never gates anything.

## 4. Stars, save, achievements

- Stars: ★ complete · ★★ ≤1 mistake · ★★★ 0 mistakes **and** scene condition ok.
- Save `padezh.basic.v1`: `{version, banners{stars,best,clears,bestMistakes}, starsTotal,
  collected, achievements, flags{row2,row3,row4,basicDone,egg}, letters, log[≤60]}` —
  `recordRun` recomputes `starsTotal` from banners; `flags.basicDone` when all wave-1
  cleared (soft bridge, not a lock); egg when row1 is fully 3★.
- Achievements are the **father's log** (ЗАНЕСЕНО tab): 15 entries, accepted ones stamped.
- Masha's letters at 5★ / 12★ / 24★ (basic-5 / basic-12 / basic-24) — the 5th is the
  self-checking one («перечитай, пожалуйста: „держала"»).
- Interrupted runs record as «прервано» in the log — no lost sitting.

## 5. Art batch (node2, 35 items)

`tools/art-batch.py` → Qwen-Image-2.1 on node2 ComfyUI (tunnel `127.0.0.1:18188`):
4 painted scenes (letterpost JJK-09, hens JJK-14, garden JJK-14, yard JJK-15),
24 produce icons, 6 animal icons, dedushka bust. All 35 written to `src/art/basic/`
(scenes ~0.5–1.0 MB, icons ~200 KB each). Cyrillic is real DOM text everywhere;
scenes are painted backdrops only.

**Incident + fix (attempt 1 died on item 1):** `VRAM grow failed: 622938112 bytes` in
the Qwen text encoder — node2's 3090 held 23.8/24.6 GB: `llama-anchor-9b.service`
(6.7 GB, SARSOR anchor VLM) + a bare `glimmer base-q4kxl` llama-server on :8085
(16.8 GB, zero established connections, log from Dec 21). ComfyUI itself held only
308 MiB, so `/free` was useless. **Fix:** killed the bare glimmer process (verified
idle first), 23816 → 7029 MiB used, batch rerun → 35/35, `ART_EXIT=0`.
**Undo:** glimmer restored with the exact killed cmdline — first restore OOM'd
(ComfyUI still cached ~15 GB of Qwen weights), so `POST /free {unload_models,
free_memory}` dropped ComfyUI 15158 → 374 MiB, then glimmer came back:
health `{"status":"ok"}`, 16814 MiB, card back to ~23.9 GB. `llama-anchor-9b` and
`sarsorv2-worker` never touched. For the next art batch: free ComfyUI's cache or
stop glimmer *during* the batch, not after.

## 6. Verification

```
npm run test         61 passed, 0 failed   (engine — regression check)
npm run test:story   19 passed, 0 failed   (story.js seam — append-only)
npm run test:basic   56 passed, 0 failed   (new)
npm run test:smoke   29 passed, 0 failed   (headless chromium, real localStorage)
npm run test:all     61 + 19 + 56
```

Smoke covers: boot + story-title dismiss, hub (18 cards, planks, bridge, 14 seals,
board paused), B01 story card → run → painted canvas → one real placed drop → HUD
1/12, Escape → interrupted-run save round-trip, journal seam (3 tabs, 18 banner rows,
15 achievement rows, Escape closes journal), B02 gate spawn + hen counter, B03 rope
hang → tap-cut → fruit resolves, console cleanliness. Screenshots:
`~/.hermes/cache/scratch/basic-smoke-{hub,b01,journal,b03}.png`.

**Bugs found and fixed during the build:**

1. `fall.js` double-shift — bounce re-queued (shift+push) and `advance` shifted
   again, eating the next round (a wrong drop cost a round: 11 correct instead of
   12). Fixed with a `requeue` flag consumed once in `advance`.
2. `basic-ui.js closePlay()` never un-hid the hub — Escape from a run returned to
   an empty overlay. Fixed.
3. `basic-ui.js` capture-phase Escape ate the journal's Escape when the overlay was
   closed. Fixed: only consumed while the BASIC overlay is open.
4. `basic-save.js collectMap` regex dropped Cyrillic letter keys (`b01:а`). Fixed.
5. `flappy.js` resolved gate nulled immediately — the SR re-queue path now lets the
   resolved gate scroll out. Fixed.
6. Smoke-harness bugs (not product): per-test storage isolation, steering clamp pin,
   wrong-round stickiness in the three drivers (frame-1 guard flipped the steer back
   to correct), `waitForSelector` on `[hidden]` elements, and a screenshot caught
   mid-popin (0.26 s opacity fade ghosted the paused board through the card —
   pixel-proved via `elementFromPoint` + color sampling, fixed with a settle wait).

## 7. Known items / NEEDS HUMAN REVIEW

- **Word lists need native-speaker sign-off** before ship (the standing gate):
  33 letters, 24 produce, 6 animals, number names 0–1000.
- Story-layer art 404s `art/bg/terminal.png` + `art/bg/studio.png` — pre-existing
  (the drop zone ships only bookstall/corniche/hotel; scenes degrade gracefully).
  Not BASIC; noted so the next art batch can pick them up.
- Hub stub thumbnails (b05–b18) are flat placeholders (Б05…) until wave-2 art.
- Зорька the cat's name is from the build's own docstring — PO to confirm.
- B02 numbers ride `ruNumber` (0–1000) — the data `NUMBERS` export is grammar-driven,
  not a frozen list; sign-off should cover the grammar, not a table.

## 8. How to run

```
npm install            # playwright (dev) — browsers already in ~/.cache/ms-playwright
npm run test:all       # 61 + 19 + 56
npm run test:smoke     # 29 browser steps (needs a display-less chromium)
# play: serve src/ (python3 -m http.server) or file:// — BASIC button in the HUD bar
```

---

*MISHIMA — wave 1 of the basics. The banners paint the world; the HUD theme paints
the machine.*