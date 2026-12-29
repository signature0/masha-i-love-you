# BUILD BRIEF — Mishima lane (your Gate 1 direction, build it)

Working dir: /AI/agents/workspaces/_active/padezh-mishima-build/ (isolated copy of src/, tests/, package.json + your lane-mishima/ docs).
Build your direction from lane-mishima/: five movements, four protocols, three endings, journal, vy/tu ladder, story layer as four new systems (story.js, dialogue.js, save.js, scenes/), engine.js untouched except at most 1-2 new emits, game.js mount hooks only, subscribe via PadezhEngine.onEvent (not the drained queue), re-subscribe after restart.

## Scope this wave (build it, playable)
- Prologue (Знакомство) + Act I (Условие) + Protocol №1 (Level 1 past tense, existing data) — playable end-to-end in a browser.
- Dialogue overlay (name plate, text box, gloss, portrait slot, advance, history).
- Save system padezh.story.v1 (versioned, shape-validated), separate from padezh.sr.v1.
- Journal page showing protocol progress + address-form record.
- Difficulty: Easy / Medium / Hard — implement as modes: Easy = chill + hints forced on; Medium = purist; Hard = purist speed x1.35, near-miss 0.75, pile 6, hints off. Add a "hard" entry to MODES in engine.js if needed (one-line table addition is allowed).
- Art: assets in src/art/ will be dropped in by the orchestrator (pixel busts + backgrounds). Wire them; if missing, fall back to text-only portraits. Cyrillic always real DOM text, never in images.
- Story runs before first play; replayable from a HUD button. Pause the game during dialogue.
- Keep all 31 existing engine tests passing: `node tests/engine-test.mjs`. Add tests/story-test.mjs (headless scene runner) if time allows.
- Russian dialogue: flag every new line NEEDS HUMAN REVIEW in scenes data. No invented verb forms.

## Deliverables
- Working code in this dir, `node tests/engine-test.mjs` green.
- BUILD-REPORT.md: what you built, what you changed in existing files, test output, known gaps.
- When completely done, print exactly: MISHIMA_BUILD_DONE
