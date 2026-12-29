// MISHIMA-STORY: headless story-runner tests — same simulated-time pattern as
// engine-test.mjs: no DOM, stub dialogue, stub host. Covers: save round-trip +
// corrupt-schema rejection, the engine's hard-mode table line, scene walking
// (beat advance, cond branches, choices, skip), difficulty application,
// event-keyed lines firing on the right engine events, verdict branches
// (pass/interrupt), restart re-subscribe, journal data, replay.
// Run: node tests/story-test.mjs  (exit 0 = all pass)
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
const dir = path.dirname(fileURLToPath(import.meta.url));
globalThis.window = globalThis;
await import(path.join(dir, "../src/js/engine.js"));
await import(path.join(dir, "../src/js/save.js"));
await import(path.join(dir, "../src/js/scenes/scenes-prologue.js"));
await import(path.join(dir, "../src/js/scenes/scenes-act1.js"));
await import(path.join(dir, "../src/js/scenes/scenes-protocol1.js"));
await import(path.join(dir, "../src/js/scenes/scenes-flow.js"));
await import(path.join(dir, "../src/js/story.js"));
const E = globalThis.PadezhEngine;
const SV = globalThis.PadezhStorySave;
const SC = globalThis.PADEZH_SCENES;
const FLOW = globalThis.PADEZH_SCENES_FLOW;
const data = JSON.parse(readFileSync(path.join(dir, "../src/data/level1-past-tense.json"), "utf8"));

let pass = 0, fail = 0;
function t(name, fn) {
  try { fn(); console.log("PASS", name); pass++; }
  catch (e) { console.log("FAIL", name, "-", e.message); fail++; }
}
function assert(cond, msg) { if (!cond) throw new Error(msg || "assertion failed"); }

// ---------- engine driving helpers (ported from engine-test.mjs) ----------
function waitOutLearn(s) {
  let i = 0;
  while (E.learning(s) && s.status === "running" && i++ < 3600) E.update(s, null, E.FIXED_DT);
}
function landOnce(s, correct) {
  let wi = 0;
  while (E.learning(s) && s.status === "running" && wi++ < 3600) E.update(s, null, E.FIXED_DT);
  const tgt = s.lanes[s.block.lane].target;
  const wantIdx = E.ENDING_KEYS.findIndex(k => correct ? k === tgt : k !== tgt);
  for (let r = 0; s.block.endingIdx !== wantIdx && r < 4; r++) E.update(s, { rotate: true }, 0);
  let resolved = null;
  const off = E.onEvent(s, (e) => { if ((e.ev === "answerCorrect" || e.ev === "answerWrong") && !resolved) resolved = e; });
  for (let i = 0; i < 3600 && !resolved && s.status === "running"; i++) E.update(s, null, E.FIXED_DT);
  off();
  if (!resolved) throw new Error("block never landed");
  return resolved;
}

// ---------- storage shim ----------
function mkStorage() {
  const m = {};
  return {
    getItem: (k) => (Object.prototype.hasOwnProperty.call(m, k) ? m[k] : null),
    setItem: (k, v) => { m[k] = String(v); },
    removeItem: (k) => { delete m[k]; }
  };
}

// ---------- story harness ----------
function mkStory(s, saveObj, persist, env) {
  const calls = { modes: [], hints: [], pauses: [], restarts: 0 };
  const dialogue = {
    shown: [], logs: [], opened: 0, closed: 0, _open: false,
    open() { this._open = true; this.opened++; },
    close() { this._open = false; this.closed++; },
    isOpen() { return this._open; },
    showBeat(b) { this.shown.push(b); },
    logLine(l) { this.logs.push(l); }
  };
  env = env || {};
  let story = null;
  const host = {
    getState: () => s,
    pauseUI(on) { calls.pauses.push(on); if (s) s.status = on ? "paused" : "running"; },
    restartUI() { calls.restarts++; E.update(s, { restart: true }, 0); story.onRestart(); },
    introVisible: () => !!(env && env.introVisible),
    setMode(m) { calls.modes.push(m); E.setMode(s, m); },
    setHints(on) { calls.hints.push(on); },
    dialogue,
    toast() {}
  };
  const so = saveObj || SV.defaults();
  story = globalThis.PadezhStory.create({
    E,
    scenes: (env && env.scenes) || SC.scenes,
    flow: (env && env.flow) || FLOW,
    saveObj: so,
    persist: persist || function () {},
    host,
    ladder: SV.LADDER,
    difficulties: SV.DIFFICULTIES
  });
  return { story, dialogue, calls, host, saveObj: so };
}
// advance (or choose the first option) until pred holds
function advanceThrough(story, dialogue, pred) {
  let g = 0;
  while (!pred() && g++ < 300) {
    const cur = story.getCur();
    if (cur && cur.type === "choice") story.choose(cur.options[0]);
    else story.advance();
  }
  return g < 300;
}
function logsRu(dialogue) { return dialogue.logs.map(l => l.ru); }
function countRu(dialogue, ru) { return logsRu(dialogue).filter(x => x === ru).length; }

// ==================== SAVE SYSTEM ====================

t("SAVE: defaults shape", () => {
  const d = SV.defaults();
  assert(d.version === 1, "version");
  assert(d.started === false && d.act === 1 && d.protocol === 1, "basics");
  assert(Array.isArray(d.done) && d.done.length === 0, "done");
  assert(d.address === "ispymuemy", "address default");
  assert(d.difficulty === null, "difficulty default");
  assert(SV.LADDER_IDS.join(",") === "ispymuemy,mazen,ty", "ladder ids");
  assert(SV.DIFFICULTIES.join(",") === "easy,medium,hard", "difficulties");
});

t("SAVE: round-trip through a storage shim", () => {
  const st = mkStorage();
  const d = SV.defaults();
  d.started = true; d.done = [1]; d.letters = ["letter-1"]; d.address = "mazen";
  d.difficulty = "hard"; d.tipsUsed = { "1": 3 }; d.flags = { protocolActive: false };
  d.log = [{ t: 1, sp: "father", ru: "Записано." }];
  assert(SV.save(d, st) === true, "save failed");
  const back = SV.load(st);
  assert(back.started === true && back.done.join() === "1", "round-trip basics");
  assert(back.letters.join() === "letter-1" && back.address === "mazen", "round-trip letters/address");
  assert(back.difficulty === "hard" && back.tipsUsed["1"] === 3, "round-trip difficulty/tips");
  assert(back.log.length === 1 && back.log[0].ru === "Записано.", "round-trip log");
});

t("SAVE: corrupt garbage -> defaults (PI-FIX-2 defense)", () => {
  const st = mkStorage();
  st.setItem(SV.KEY, "{{{ not json");
  const d = SV.load(st);
  assert(d.version === 1 && d.started === false, "garbage not defaults");
  st.setItem(SV.KEY, JSON.stringify({ version: 2, started: true }));   // unknown version
  const d2 = SV.load(st);
  assert(d2.version === 1 && d2.started === false, "unknown version not defaults");
  st.setItem(SV.KEY, JSON.stringify([1, 2, 3]));                        // array object
  assert(SV.load(st).version === 1, "array not defaults");
});

t("SAVE: field-by-field sanitization", () => {
  const st = mkStorage();
  st.setItem(SV.KEY, JSON.stringify({
    version: 1, started: "yes", act: -3, protocol: "x",
    done: "x", attempts: { a: -1, a2: 3, a3: "no" },
    endings: ["priato", "bogus", 42], letters: ["letter-1", 7],
    address: "zzz", difficulty: "bogus", tipsUsed: "nope",
    flags: { protocolActive: true }, log: 5
  }));
  const d = SV.load(st);
  assert(d.started === false, "started:'yes' should degrade to false");
  assert(d.act === 1 && d.protocol === 1, "bad act/protocol degrade");
  assert(d.done.length === 0, "done:'x' should degrade to []");
  assert(d.attempts.a2 === 3 && d.attempts.a === undefined && d.attempts.a3 === undefined, "attempts sanitize");
  assert(d.endings.join() === "priato", "endings filter");
  assert(d.letters.join() === "letter-1", "letters filter");
  assert(d.address === "ispymuemy", "bad address degrades");
  assert(d.difficulty === null, "bad difficulty degrades");
  assert(Object.keys(d.tipsUsed).length === 0, "tipsUsed:'nope' degrades");
  assert(d.flags.protocolActive === true, "flags pass through");
  assert(Array.isArray(d.log) && d.log.length === 0, "log:5 degrades");
});

// ==================== ENGINE: HARD MODE LINE ====================

t("ENGINE: hard mode table line (the brief's one-line addition)", () => {
  assert(E.MODES.hard, "MODES.hard missing");
  assert(E.MODES.hard.speed === 1.35, "hard speed != 1.35");
  assert(E.MODES.hard.nearMiss === 0.75, "hard nearMiss != 0.75");
  assert(E.MODES.hard.pile === 6, "hard pile != 6");
  const s = E.createState({ data, seed: 5, mode: "hard" });
  assert(s.mode === "hard", "createState should honour mode hard");
  assert(Math.abs(E.speedForMode(s) - E.speedFor(1) * 1.35) < 1e-9, "hard speed not scaled x1.35");
  assert(E.boardRows(s) === 8, "hard boardRows should be pile+2 = 8");
  assert(E.setMode(s, "hard") === "hard", "setMode hard");
});

// ==================== DIFFICULTY APPLICATION ====================

t("DIFFICULTY: easy -> chill + hints forced on", () => {
  const s = E.createState({ data, seed: 7, mode: "purist" });
  const { story, calls } = mkStory(s);
  story.applyDifficulty("easy");
  assert(calls.modes.join() === "chill", "easy should set chill");
  assert(calls.hints.join() === "true", "easy should force hints on");
  assert(s.mode === "chill", "state mode");
});

t("DIFFICULTY: medium -> purist, hints untouched", () => {
  const s = E.createState({ data, seed: 8, mode: "chill" });
  const { story, calls } = mkStory(s);
  story.applyDifficulty("medium");
  assert(calls.modes.join() === "purist", "medium should set purist");
  assert(calls.hints.length === 0, "medium should not touch hints");
  assert(s.mode === "purist", "state mode");
});

t("DIFFICULTY: hard -> hard mode + hints off", () => {
  const s = E.createState({ data, seed: 9, mode: "purist" });
  const { story, calls } = mkStory(s);
  story.applyDifficulty("hard");
  assert(calls.modes.join() === "hard", "hard should set hard");
  assert(calls.hints.join() === "false", "hard should force hints off");
  assert(s.mode === "hard", "state mode");
});

// ==================== SCENE WALKING ====================

t("SCENES: cond branches, set, skip-to-choice (synthetic mini scene)", () => {
  const miniScenes = {
    mini: {
      id: "mini", beats: [
        { sp: "narrator", ru: "set-it", en: "", set: { seenIt: true } },
        { sp: "narrator", ru: "cond-true", en: "", cond: "seenIt" },
        { sp: "narrator", ru: "cond-false", en: "", cond: "neverSet" },
        { sp: "narrator", ru: "cond-fn", en: "", cond: (f) => f.seenIt === true },
        { sp: "narrator", ru: "cond-not", en: "", cond: { flag: "goneFlag", not: true } },
        { type: "choice", prompt: { ru: "p", en: "" }, options: [{ id: "a", ru: "A", en: "" }] }
      ]
    }
  };
  const s = E.createState({ data, seed: 12 });
  const { story: story2, dialogue } = mkStory(s, SV.defaults(), null, {
    scenes: miniScenes,
    flow: { flow: ["mini"] }
  });
  story2.start();
  assert(dialogue.shown[0].ru === "set-it", "first beat");
  story2.advance();
  assert(story2.getCur().ru === "cond-true", "cond true shows");
  story2.advance();
  assert(story2.getCur().ru === "cond-fn", "cond-false skipped, cond-fn shows");
  story2.advance();
  assert(story2.getCur().ru === "cond-not", "cond-not shows");
  story2.advance();
  assert(story2.getCur().type === "choice", "choice beat reached");
  story2.advance();   // advance on a choice must NOT move past it
  assert(story2.getCur().type === "choice", "advance must not skip a choice");
  story2.choose(story2.getCur().options[0]);
  assert(story2.getPhase() === "play", "scene end -> flow end -> play");
});

t("SCENES: skip fast-forwards scene by scene (stops at choices)", () => {
  const s = E.createState({ data, seed: 13, mode: "chill" });
  const { story, saveObj } = mkStory(s);
  story.start();
  assert(story.getScene() === "title", "starts at title");
  story.skip();
  assert(story.getCur().type === "choice", "skip stops AT the choice (choices can't be skipped)");
  story.choose(story.getCur().options[0]);
  assert(story.getScene() === "prologue", "choice -> prologue");
  story.skip();
  assert(story.getScene() === "act1", "skip prologue -> act1");
  story.skip();
  assert(story.getScene() === "tutorial", "skip act1 -> tutorial");
  assert(saveObj.address === "ispymuemy", "skipped act1 beat still set the address record");
  story.skip();
  assert(story.getScene() === "p1-open", "skip tutorial -> p1-open");
  assert(saveObj.tipsUsed["1"] === 3, "skipped tutorial tips still counted");
  story.skip();
  assert(story.getPhase() === "protocol", "skip p1-open -> live protocol");
  assert(s.mode === "chill", "mode survived the whole walk");
});

// ==================== FULL FLOW: title -> protocol -> PASS verdict ====================

t("FLOW: full Gate 1 walk — title/choice -> protocol -> pass verdict -> play", () => {
  const st = mkStorage();
  const s = E.createState({ data, seed: 21, mode: "purist" });
  const { story, dialogue, calls, saveObj } = mkStory(s, SV.defaults(), (o) => SV.save(o, st));
  story.start();
  assert(story.getPhase() === "scene" && dialogue.shown[0].type === "title", "title card first");
  // walk title -> prologue -> act1 -> tutorial -> p1-open, choosing EASY at the choice
  const ok = advanceThrough(story, dialogue, () => story.getPhase() === "protocol");
  assert(ok, "never reached the live protocol");
  assert(calls.modes[0] === "chill", "easy choice should set chill mode");
  assert(calls.hints[0] === true, "easy choice should force hints on");
  assert(s.mode === "chill", "engine mode is chill");
  // act1 set the address; tutorial showed 3 tips; p1-open played 4 lines
  const saved = SV.load(st);
  assert(saved.address === "ispymuemy", "address record set by act1");
  assert(saved.tipsUsed["1"] === 3, "tutorial tips counted (got " + saved.tipsUsed["1"] + ")");
  assert(saved.flags.protocolActive === true, "protocolActive flag");
  assert(saved.attempts["1"] === 1, "one attempt logged");
  assert(dialogue.shown.some(b => b.ru === "Начинаем подачу."), "p1-open last line shown");
  assert(story.getPhase() === "protocol", "live protocol phase");

  // drive 10 correct drops -> verdict PASS fires from the answerCorrect subscriber
  let guard = 0;
  while (s.status === "running" && s.clears < 10 && guard++ < 40) landOnce(s, true);
  assert(s.clears >= 10, "never reached 10 clears (got " + s.clears + ")");
  assert(story.getPhase() === "scene" && story.getScene() === "verdict-pass", "pass verdict scene");
  assert(dialogue.shown.some(b => b.type === "stamp" && b.word === "ПРИНЯТО"), "stamp beat");
  // event lines: rowCleared@5, levelUp@5, answerCorrect every 7 -> exactly one «Записано.»
  assert(countRu(dialogue, "Записано.") === 1, "«Записано.» should fire exactly once (every 7)");
  assert(countRu(dialogue, "Непрерывно. Принято.") === 1, "rowCleared line once");
  assert(countRu(dialogue, "Темп: выше.") === 1, "levelUp line once (10th swallowed by pass)");
  // letter collected on pass
  const saved2 = SV.load(st);
  assert(saved2.letters.join() === "letter-1", "letter-1 collected");
  assert(saved2.done.join() === "1", "protocol 1 done");
  assert(saved2.flags.protocolActive === false, "protocol closed");
  // walk verdict-pass -> closing -> finishStory
  const ok2 = advanceThrough(story, dialogue, () => story.getPhase() === "play");
  assert(ok2, "never finished the story");
  assert(dialogue.shown.some(b => b.type === "letter" && b.letter === "letter-1"), "letter beat shown");
  assert(dialogue.shown.some(b => b.cond === "letter-1"), "cond letter-1 closing beat shown");
  assert(saveObj.flags.sliceDone === true, "finishStory marks the slice done");
  assert(story.bootAction() === "free", "boot after finish -> free play");
  assert(calls.pauses.filter(Boolean).length >= 1, "story paused the board during dialogue");
});

// ==================== VERDICT: INTERRUPT + RESTART RESUBSCRIBE ====================

t("FLOW: interrupt verdict — pile-out -> tea scene -> restart -> re-subscribe", () => {
  const s = E.createState({ data, seed: 22, mode: "chill" });
  const { story, dialogue, calls } = mkStory(s);
  story.start();
  const ok = advanceThrough(story, dialogue, () => story.getPhase() === "protocol");
  assert(ok, "never reached the live protocol");
  assert(s.mode === "chill", "easy choice -> chill (pile 8)");
  // drive wrong drops until gameOver (chill ceiling 8)
  let guard = 0;
  while (s.status === "running" && guard++ < 60) landOnce(s, false);
  assert(s.status === "over", "never reached game over");
  assert(story.getPhase() === "scene" && story.getScene() === "verdict-interrupt", "interrupt verdict scene");
  assert(countRu(dialogue, "Отклонение.") === 2, "«Отклонение.» on wrongs 3 and 6 (got " + countRu(dialogue, "Отклонение.") + ")");
  assert(countRu(dialogue, "Ничего. Я тоже ошибалась.") === 1, "Masha's comfort line once");
  assert(countRu(dialogue, "Поправка. Занесём.") === 0, "streakFrozen(froze:false) must not log");
  // walk the verdict -> afterInterrupt restarts the engine and re-subscribes
  const ok2 = advanceThrough(story, dialogue, () => story.getPhase() === "protocol");
  assert(ok2, "never returned to the live protocol after restart");
  assert(calls.restarts === 1, "restartUI called once");
  assert(s.status === "running" && s.clears === 0, "engine restarted clean");
  assert(countRu(dialogue, "Начинаем сначала.") === 1, "restart line fired via the hook");
  // re-subscribed: a fresh wrong fires Masha's line AGAIN (counters reset per sitting)
  landOnce(s, false);
  assert(countRu(dialogue, "Ничего. Я тоже ошибалась.") === 2, "wrongFirst re-fires after restart");
});

// ==================== RESUME (reload mid-protocol) ====================

t("RESUME: reload mid-protocol re-attaches the live protocol", () => {
  const save2 = SV.defaults();
  save2.started = true; save2.protocol = 1; save2.flags.protocolActive = true;
  const s = E.createState({ data, seed: 33, mode: "purist" });
  const { story, dialogue } = mkStory(s, save2);
  story.resumeProtocol();
  assert(story.getPhase() === "protocol", "resumed into the live protocol");
  assert(story.bootAction() === "resume", "boot decision agrees: resume");
  assert(story.getScene() === null || dialogue.shown.length === 0, "no scene replay on resume");
  landOnce(s, false);
  assert(dialogue.logs.length === 1 && dialogue.logs[0].ru === "Ничего. Я тоже ошибалась.", "wrongFirst fires on resume");
});

t("RESUME: snapshot-paused restore — protocol force-resumes the board", () => {
  const s = E.createState({ data, seed: 88, mode: "chill" });
  s.status = "paused";   // session-snapshot restore (PI-FIX-2) brought the pause back
  const save2 = SV.defaults();
  save2.started = true;  // mid-slice save, no active protocol
  const { story, dialogue, calls } = mkStory(s, save2);
  story.start();
  assert(s.status === "paused", "story start must not steal a pause it doesn't own");
  assert(calls.pauses.length === 0, "no pauseUI call while the board is already paused");
  // walk to the live protocol: skip title -> choice -> EASY -> skip x4
  story.skip();
  story.choose(story.getCur().options[0]);
  for (let i = 0; i < 4; i++) story.skip();
  assert(story.getPhase() === "protocol", "protocol live");
  assert(s.status === "running", "live protocol force-resumes the snapshot-paused board");
  landOnce(s, true);
  assert(s.clears === 1, "the board actually plays after the force-resume");
});

t("RESUME: first-run intro gate survives the story (intro visible -> stay paused)", () => {
  const s = E.createState({ data, seed: 89, mode: "chill" });
  s.status = "paused";   // the intro gate holds the pause
  const { story, dialogue } = mkStory(s, SV.defaults(), null, { introVisible: true });
  story.start();
  story.skip();
  story.choose(story.getCur().options[0]);
  for (let i = 0; i < 4; i++) story.skip();
  assert(story.getPhase() === "protocol", "protocol live under the intro gate");
  assert(s.status === "paused", "intro gate still holds — storyResume must not steal it");
  s.status = "running";  // the «ИГРАТЬ» click
  landOnce(s, true);
  assert(s.clears === 1, "ИГРАТЬ -> running -> plays");
});

// ==================== REPLAY (HUD button) ====================

t("REPLAY: story replays from the title, save progress survives", () => {
  const s = E.createState({ data, seed: 44, mode: "purist" });
  const { story, dialogue, saveObj } = mkStory(s);
  story.start();
  advanceThrough(story, dialogue, () => story.getPhase() === "protocol");
  let guard = 0;
  while (s.status === "running" && s.clears < 10 && guard++ < 40) landOnce(s, true);
  advanceThrough(story, dialogue, () => story.getPhase() === "play");
  assert(story.getPhase() === "play", "story finished");
  assert(saveObj.done.join() === "1", "protocol 1 done before replay");
  story.replay();
  assert(story.getPhase() === "scene" && story.getScene() === "title", "replay starts at the title");
  const ok = advanceThrough(story, dialogue, () => story.getPhase() === "protocol");
  assert(ok, "replay reached the protocol again");
  assert(s.mode === "chill", "replay re-applied easy -> chill");
  const jd = story.journalData();
  assert(jd.protocols[0].status === "done", "replay didn't wipe completion");
  assert(jd.protocols[0].attempts === 2, "second attempt logged");
});

// ==================== BOOT DECISION ====================

t("BOOT: bootAction decision table", () => {
  const s = E.createState({ data, seed: 77 });
  const fresh = mkStory(s);
  assert(fresh.story.bootAction() === "start", "fresh save -> title card");
  const mid = mkStory(s, (() => { const d = SV.defaults(); d.started = true; d.flags.protocolActive = true; return d; })());
  assert(mid.story.bootAction() === "resume", "protocolActive -> resume");
  const done = mkStory(s, (() => { const d = SV.defaults(); d.started = true; d.done = [1]; d.flags.sliceDone = true; return d; })());
  assert(done.story.bootAction() === "free", "sliceDone -> free play");
  const inc = mkStory(s, (() => { const d = SV.defaults(); d.started = true; d.done = [1]; d.flags.protocolActive = true; return d; })());
  assert(inc.story.bootAction() === "start", "active but done + no sliceDone -> title card");
});

// ==================== JOURNAL ====================

t("JOURNAL: protocol progress + address record + letters + live stats", () => {
  const s = E.createState({ data, seed: 55, mode: "purist" });
  const { story, dialogue } = mkStory(s);
  story.start();
  advanceThrough(story, dialogue, () => story.getPhase() === "protocol");
  let guard = 0;
  while (s.status === "running" && s.clears < 10 && guard++ < 40) landOnce(s, true);
  advanceThrough(story, dialogue, () => story.getPhase() === "play");
  const d = story.journalData();
  assert(d.protocols.length === 1, "one protocol in the journal");
  const p = d.protocols[0];
  assert(p.num === 1 && p.status === "done", "protocol 1 done");
  assert(p.attempts === 1 && p.tips === 3, "attempts/tips recorded");
  assert(p.target === 10, "target carried");
  assert(d.address.current === "ispymuemy", "address record");
  assert(d.address.ladder.length === 3 && d.address.ladder[0].current === true, "ladder view");
  assert(d.letters.length === 1 && d.letters[0].id === "letter-1", "letters");
  assert(d.endings.length === 3 && d.endings.every(e => !e.seen), "endings gallery empty");
  assert(d.live && d.live.clears >= 10, "live stats");
  assert(Array.isArray(d.log) && d.log.length > 0, "deviation log archived");
  assert(d.log.every(r => typeof r.ru === "string"), "log shape");
});

// ==================== EVENT-LINE FILTERING ====================

t("EVENTS: rotate/pause noise never reaches the ticker", () => {
  const s = E.createState({ data, seed: 66, mode: "chill" });
  const { story, dialogue } = mkStory(s);
  story.start();
  advanceThrough(story, dialogue, () => story.getPhase() === "protocol");
  E.update(s, { rotate: true }, 0);
  E.update(s, { pause: true }, 0);
  E.update(s, { resume: true }, 0);
  assert(dialogue.logs.length === 0, "rotate/pause/resume must not log");
  landOnce(s, true);
  assert(dialogue.logs.length === 0, "1st correct must not log (every 7)");
});

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);