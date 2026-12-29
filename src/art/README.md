# src/art/ — story-layer art drop zone

The orchestrator drops pixel assets in here. `dialogue.js` probes each path at
mount (`PadezhDialogue.warmArt`); a missing file degrades to the fallback —
nothing breaks, the story is playable text-only.

## Expected files

```
src/art/portraits/masha.png     pixel bust, transparent background
src/art/portraits/father.png    Viktor Pavlovich
src/art/portraits/mazen.png
src/art/bg/bookstall.png        prologue — Deira bookstall
src/art/bg/studio.png           prologue — Al Quoz restoration studio
src/art/bg/steps.png            prologue — studio steps, tea
src/art/bg/corniche.png         prologue — corniche at night
src/art/bg/rooftop.png          Act I — the proposal
src/art/bg/hotel.png            Act I — dinner in the suite
src/art/bg/terminal.png         Act I+ — the father's protocol terminal
```

## Rules (art-direction, both directions)

- **Cyrillic is always real DOM text** — never baked into backgrounds or
  portraits. No shop signs, no lettered spines, no text in busts.
- Backgrounds: 480×270 painted, integer-scaled; the dialogue layer covers them
  with `background-size: cover` (any 16:9 works).
- Portraits: bust framing, chibi-grade eyebrow acting; displayed at 96×128 px
  (mobile 72×96), bottom-left above the text box.
- Two-world palettes: Dubai warm / Moscow cool; the constructivist red
  (`#C1121F`) stays the protocol accent.
- Audio stays 100% Web Audio synth (the existing `tone()` bus) — no files.

## Fallbacks (what ships today)

- Portrait missing → text bust: the speaker's initial in a framed card
  (`.jr`-style panel, red bottom border).
- Background missing → per-bg CSS gradients in `style.css`
  (`.story-bg.bg-<id>`): warm ambers for Dubai, deep blues for the corniche,
  cool greys for the terminal.
- New ids: a beat's `bg`/`pt` field that has no art simply renders the default
  gradient / no portrait. Add the PNG and it swaps in on next load.