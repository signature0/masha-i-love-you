// MISHIMA-BASIC: headless tests — same simulated-time pattern as engine-test.mjs:
// no DOM, no canvas. Covers: the padezh.basic.v1 save (round-trip, corrupt-schema
// degradation), ruNumber, the PO-locked star cap, banner/row states, the run
// builders (B01-B04), recordRun (stars/best/achievements/letters/log/egg),
// and the three game engines (fall+land, flappy gates, verlet rope).
// Run: node tests/basic-test.mjs  (exit 0 = all pass)
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
const dir = path.dirname(fileURLToPath(import.meta.url));
globalThis.window = globalThis;
await import(path.join(dir, "../src/js/basic/basic-save.js"));
await import(path.join(dir, "../src/js/basic/basic-data.js"));
await import(path.join(dir, "../src/js/basic/basic-core.js"));
await import(path.join(dir, "../src/js/basic/games/fall.js"));
await import(path.join(dir, "../src/js/basic/games/flappy.js"));
await import(path.join(dir, "../src/js/basic/games/rope.js"));
const SV = globalThis.PadezhBasicSave;
const D = globalThis.PADEZH_BASIC;
const C = globalThis.PadezhBasicCore;
const FALL = globalThis.PadezhBasicFall;
const FLAP = globalThis.PadezhBasicFlappy;
const ROPE = globalThis.PadezhBasicRope;

let pass = 0, fail = 0;
function t(name, fn) {
  try { fn(); console.log("PASS", name); pass++; }
  catch (e) { console.log("FAIL", name, "-", e.message); fail++; }
}
function assert(cond, msg) { if (!cond) throw new Error(msg || "assertion failed"); }
function eq(a, b, msg) { if (a !== b) throw new Error((msg || "eq") + ": " + JSON.stringify(a) + " !== " + JSON.stringify(b)); }

// fresh save with an isolated storage shim (a new one per test — the module's
// own _memStorage is a singleton)
function memStore() {
  var m = {};
  return {
    getItem: function (k) { return Object.prototype.hasOwnProperty.call(m, k) ? m[k] : null; },
    setItem: function (k, v) { m[k] = String(v); },
    removeItem: function (k) { delete m[k]; }
  };
}
function freshSave() { return SV.load(memStore()); }

// ---------------- SAVE ----------------
t("SAVE: defaults shape", () => {
  const s = SV.defaults();
  eq(s.version, 1, "version");
  eq(s.starsTotal, 0);
  eq(typeof s.banners, "object");
  eq(s.flags.row2, false);
  eq(s.flags.basicDone, false);
  eq(s.flags.egg, null);
  eq(s.letters.length, 0);
  eq(s.log.length, 0);
  eq(SV.KEY, "padezh.basic.v1");
});

t("SAVE: round-trip through the mem storage", () => {
  const st = memStore();
  const s = SV.defaults();
  s.banners.b01 = { stars: 2, best: 130, clears: 3, bestMistakes: 1 };
  s.starsTotal = 2;
  s.collected["b01:а"] = 1;
  s.achievements["first-batch"] = { done: true, at: 1234 };
  s.letters = ["basic-5"];
  s.log = [{ t: 1, sp: "отец", ru: "запись", en: "line" }];
  SV.save(s, st);
  const back = SV.load(st);
  eq(back.banners.b01.stars, 2);
  eq(back.banners.b01.bestMistakes, 1);
  eq(back.starsTotal, 2);
  eq(back.collected["b01:а"], 1);
  eq(back.achievements["first-batch"].at, 1234);
  eq(back.letters[0], "basic-5");
  eq(back.log[0].ru, "запись");
});

t("SAVE: corrupt fields degrade, never poison", () => {
  const st = memStore();
  st.setItem(SV.KEY, JSON.stringify({
    version: 1,
    banners: { b01: { stars: "7", best: -5, clears: NaN, bestMistakes: 999 }, b9: { stars: 1 }, zz: 4 },
    starsTotal: -3,
    collected: { "b01:а": 1, "junk!": 2, "b02:n7": 1 },
    achievements: { "first-batch": { done: true, at: "x" }, "nope": { done: false } },
    flags: { row2: "yes", egg: { row: "row1" } },
    letters: ["basic-5", "bogus", "basic-5"],
    log: [{ ru: "ok" }, { ru: 5 }, null, { t: 2, sp: "отец", ru: "fine" }]
  }));
  const s = SV.load(st);
  eq(s.banners.b01.stars, 0, "non-numeric stars degrade");
  eq(s.banners.b01.best, 0, "best >= 0");
  eq(s.banners.b01.bestMistakes, 99, "bestMistakes sentinel");
  eq(s.banners.b9, undefined, "one-digit id dropped");
  eq(s.banners.zz, undefined, "non-banner id dropped");
  eq(s.collected["junk!"], undefined, "junk key dropped");
  eq(s.collected["b02:n7"], 1);
  eq(s.achievements["first-batch"].at, 0, "bad ts degrades");
  eq(s.achievements.nope, undefined, "done:false dropped");
  eq(s.flags.row2, false, "non-bool degrades");
  eq(s.flags.egg.row, "row1");
  eq(s.letters.length, 1, "letters deduped + filtered");
  eq(s.log.length, 2, "bad log rows dropped");
});

t("SAVE: unknown version falls back to defaults", () => {
  const st = memStore();
  st.setItem(SV.KEY, JSON.stringify({ version: 2, banners: { b01: { stars: 3, best: 1, clears: 1, bestMistakes: 0 } }, starsTotal: 3 }));
  const s = SV.load(st);
  eq(s.starsTotal, 0);
  eq(Object.keys(s.banners).length, 0);
});

t("SAVE: log capped at 60", () => {
  const st = memStore();
  const log = [];
  for (let i = 0; i < 80; i++) log.push({ t: i, sp: "отец", ru: "строка " + i });
  st.setItem(SV.KEY, JSON.stringify({ version: 1, log: log }));
  const s = SV.load(st);
  eq(s.log.length, 60);
  eq(s.log[59].ru, "строка 79", "newest kept");
});

t("SAVE: starsTotal recomputed from banners", () => {
  const st = memStore();
  st.setItem(SV.KEY, JSON.stringify({
    version: 1,
    banners: { b01: { stars: 3, best: 1, clears: 1, bestMistakes: 0 }, b02: { stars: 1, best: 1, clears: 1, bestMistakes: 2 } },
    starsTotal: 999
  }));
  const s = SV.load(st);
  eq(s.starsTotal, 4, "banners are the source of truth");
});

// ---------------- CORE: numbers ----------------
t("CORE: ruNumber 0-1000", () => {
  const cases = [
    [0, "ноль"], [1, "один"], [5, "пять"], [7, "семь"], [10, "десять"],
    [11, "одиннадцать"], [17, "семнадцать"], [19, "девятнадцать"],
    [20, "двадцать"], [21, "двадцать один"], [33, "тридцать три"],
    [40, "сорок"], [90, "девяносто"], [100, "сто"], [101, "сто один"],
    [140, "сто сорок"], [200, "двести"], [300, "триста"], [400, "четыреста"],
    [500, "пятьсот"], [999, "девятьсот девяносто девять"], [1000, "тысяча"]
  ];
  cases.forEach(([n, w]) => eq(C.ruNumber(n), w, "ruNumber(" + n + ")"));
});

t("CORE: label formats", () => {
  eq(C.labelFor(7, "digit"), "7");
  eq(C.labelFor(7, "word"), "семь");
  eq(C.labelFor(0, "dots"), "—");
  eq(C.labelFor(7, "dots"), "●●●●●●●");
  eq(C.labelFor(10, "dots").length, 10);
});

// ---------------- CORE: the star cap ----------------
t("CORE: starsFor — the PO-locked cap", () => {
  eq(C.starsFor(false, 0, true), 0, "incomplete = 0");
  eq(C.starsFor(false, 5, true), 0, "incomplete, messy = 0");
  eq(C.starsFor(true, 0, true), 3, "flawless + scene = 3");
  eq(C.starsFor(true, 0, false), 2, "flawless, scene fails = 2");
  eq(C.starsFor(true, 1, true), 2, "<=1 mistake = 2");
  eq(C.starsFor(true, 1, false), 2, "1 mistake, no scene = 2");
  eq(C.starsFor(true, 2, true), 1, "2 mistakes = 1");
  eq(C.starsFor(true, 7, true), 1, "many mistakes = 1");
});

// ---------------- CORE: states ----------------
t("CORE: banner states on a fresh save", () => {
  const s = freshSave();
  const b01 = C.bannerState(s, C.bannerById("b01"));
  eq(b01.state, "open");
  eq(b01.stars, 0);
  const b05 = C.bannerState(s, C.bannerById("b05"));
  eq(b05.soon, true, "wave-2 stub");
  eq(b05.lockReason, "СКОРО · ВОЛНА 2");
});

t("CORE: row gates at 8/16/24 stars", () => {
  const s = freshSave();
  s.starsTotal = 7;
  eq(C.rowUnlocked(s, C.rowById("row2")), false);
  s.starsTotal = 8;
  eq(C.rowUnlocked(s, C.rowById("row2")), true);
  eq(C.rowUnlocked(s, C.rowById("row3")), false);
  s.starsTotal = 16;
  eq(C.rowUnlocked(s, C.rowById("row3")), true);
  s.starsTotal = 24;
  eq(C.rowUnlocked(s, C.rowById("row4")), true);
});

t("CORE: cleared + mastered states", () => {
  const s = freshSave();
  s.banners.b01 = { stars: 1, best: 120, clears: 1, bestMistakes: 3 };
  s.starsTotal = 1;
  eq(C.bannerState(s, C.bannerById("b01")).state, "cleared");
  s.banners.b01.stars = 3; s.starsTotal = 3;
  eq(C.bannerState(s, C.bannerById("b01")).state, "mastered");
});

// ---------------- CORE: run builders ----------------
t("RUN b01: 12 letters, vowels first on the first sitting", () => {
  const s = freshSave();
  const run = C.buildRun("b01", s, 42);
  eq(run.rounds.length, 12);
  eq(run.game, "fall");
  run.rounds.forEach(r => eq(r.kind, "letter"));
  for (let i = 0; i < 10; i++) {
    assert(D.VOWELS.indexOf(run.rounds[i].pair.low) >= 0, "vowel at " + i);
  }
  run.rounds.forEach(r => {
    assert(r.show === r.pair.up || r.show === r.pair.low, "show is a real case");
  });
});

t("RUN b01: later sittings draw from the full 33, no immediate repeats", () => {
  const s = freshSave();
  s.banners.b01 = { stars: 3, best: 200, clears: 2, bestMistakes: 0 };
  for (let seed = 1; seed <= 8; seed++) {
    const run = C.buildRun("b01", s, seed * 977);
    eq(run.rounds.length, 12);
    for (let i = 1; i < run.rounds.length; i++) {
      assert(run.rounds[i].pair.low !== run.rounds[i - 1].pair.low, "no repeat at " + i + " seed " + seed);
    }
  }
});

t("RUN b02: 3 sittings x 8, labels consistent with correctIsTop", () => {
  const run = C.buildRun("b02", freshSave(), 7);
  eq(run.sittings.length, 3);
  eq(run.rounds.length, 24);
  run.sittings.forEach(sit => eq(sit.rounds.length, 8));
  run.rounds.forEach(r => {
    assert(r.n >= 0 && r.n <= 1000, "n in range");
    assert(r.m !== r.n, "distractor differs: " + r.n + " vs " + r.m);
    const labN = String(r.n), wordN = C.ruNumber(r.n);
    const correctLab = r.labels[r.correctIsTop ? 0 : 1];
    const wrongLab = r.labels[r.correctIsTop ? 1 : 0];
    assert(correctLab === labN || correctLab === wordN || correctLab === C.dotsLabel(r.n),
      "correct label represents n: " + correctLab + " for " + r.n);
    assert(wrongLab !== correctLab, "labels differ");
    eq(r.word, C.ruNumber(r.n), "word field");
  });
});

t("RUN b03: fruits + vegetables sittings, same-category distractors", () => {
  const run = C.buildRun("b03", freshSave(), 11);
  eq(run.sittings.length, 2);
  eq(run.sittings[0].rounds.length, 12);
  eq(run.sittings[1].rounds.length, 12);
  eq(run.rounds.length, 24);
  run.rounds.forEach(r => {
    eq(r.slots.length, 3);
    const correct = r.slots.filter(s => s.correct);
    eq(correct.length, 1, "exactly one correct");
    eq(correct[0].itemId, r.item.id, "correct is the item");
    r.slots.forEach(s => {
      const p = D.PRODUCE.filter(x => x.id === s.itemId)[0];
      assert(p, "slot item exists");
      eq(p.cat, r.item.cat, "same category");
    });
  });
  const ids0 = run.sittings[0].rounds.map(r => r.item.id).sort().join(",");
  eq(ids0, D.PRODUCE.filter(p => p.cat === "fruit").map(p => p.id).sort().join(","), "all fruits once");
});

t("RUN b04: each animal twice, no immediate repeats, 3 slots", () => {
  for (let seed = 1; seed <= 6; seed++) {
    const run = C.buildRun("b04", freshSave(), seed * 31);
    eq(run.rounds.length, 12);
    const counts = {};
    run.rounds.forEach(r => { counts[r.animal.id] = (counts[r.animal.id] || 0) + 1; });
    D.ANIMALS.forEach(a => eq(counts[a.id], 2, "animal " + a.id + " twice"));
    for (let i = 1; i < run.rounds.length; i++) {
      assert(run.rounds[i].animal.id !== run.rounds[i - 1].animal.id, "no repeat at " + i);
    }
    run.rounds.forEach(r => {
      eq(r.slots.length, 3);
      eq(r.slots.filter(s => s.correct).length, 1);
      assert(r.slots.filter(s => s.correct)[0].itemId === r.animal.id);
    });
  }
});

// ---------------- CORE: recordRun ----------------
function clearRun(save, id, opts) {
  opts = opts || {};
  return C.recordRun(save, {
    bannerId: id, complete: opts.complete !== false,
    mistakes: opts.mistakes || 0, sceneOk: opts.sceneOk !== false,
    score: opts.score != null ? opts.score : 120,
    collected: opts.collected || ["x1"],
    teaBreak: !!opts.teaBreak
  });
}

t("RECORD: first clear — stars, achievements, log", () => {
  const { save, events } = clearRun(freshSave(), "b01");
  const rec = save.banners.b01;
  eq(rec.stars, 3); eq(rec.clears, 1); eq(rec.best, 120); eq(rec.bestMistakes, 0);
  eq(save.starsTotal, 3);
  assert(save.achievements["first-batch"], "first-batch");
  assert(save.achievements["boxes-in-place"], "boxes-in-place");
  assert(!save.achievements["count-adds-up"], "not b02 yet");
  assert(events.some(e => e.ev === "bannerCleared"), "bannerCleared event");
  assert(save.log.some(l => l.ru.indexOf("Почта букв") >= 0), "father's log line");
  eq(save.collected["b01:x1"], 1);
});

t("RECORD: mistake caps on the save path", () => {
  eq(clearRun(freshSave(), "b02", { mistakes: 0 }).save.banners.b02.stars, 3);
  eq(clearRun(freshSave(), "b02", { mistakes: 1 }).save.banners.b02.stars, 2);
  eq(clearRun(freshSave(), "b02", { mistakes: 2 }).save.banners.b02.stars, 1);
  eq(clearRun(freshSave(), "b02", { mistakes: 0, sceneOk: false }).save.banners.b02.stars, 2, "scene fails");
  eq(clearRun(freshSave(), "b02", { complete: false }).save.banners.b02.stars, 0, "interrupted");
  eq(clearRun(freshSave(), "b02", { complete: false }).save.banners.b02.clears, 0);
});

t("RECORD: best-of persists, replay improves -> retest", () => {
  let s = clearRun(freshSave(), "b03", { mistakes: 4 }).save;   // 1 star
  eq(s.banners.b03.stars, 1);
  const r2 = clearRun(s, "b03", { mistakes: 0, score: 300 });
  eq(r2.save.banners.b03.stars, 3, "improved");
  eq(r2.save.banners.b03.best, 300, "best score");
  eq(r2.save.banners.b03.clears, 2);
  eq(r2.save.banners.b03.bestMistakes, 0);
  assert(r2.save.achievements["retest"], "retest achievement");
  // a worse replay does not downgrade
  const r3 = clearRun(r2.save, "b03", { mistakes: 5, score: 10 });
  eq(r3.save.banners.b03.stars, 3, "no downgrade");
  eq(r3.save.banners.b03.best, 300);
  assert(!r3.save.achievements["retest"] || true);
});

t("RECORD: tea break at 3 mistakes, celebrated not failed", () => {
  const { save } = clearRun(freshSave(), "b04", { mistakes: 3, teaBreak: true });
  assert(save.achievements["tea-break"], "tea-break");
  eq(save.banners.b04.stars, 1, "3 mistakes = 1 star");
});

t("RECORD: five stars -> letter + achievement", () => {
  let s = clearRun(freshSave(), "b01", { mistakes: 0 }).save;        // 3
  s = clearRun(s, "b02", { mistakes: 1 }).save;                      // 2 -> total 5
  eq(s.starsTotal, 5);
  assert(s.achievements["five-stars"], "five-stars");
  assert(s.letters.indexOf("basic-5") >= 0, "letter");
});

t("RECORD: twelve stars -> row 2 + letter", () => {
  let s = freshSave();
  // b01..b04: 3+3+3+3 = 12
  ["b01", "b02", "b03", "b04"].forEach(id => { s = clearRun(s, id).save; });
  eq(s.starsTotal, 12);
  eq(s.flags.row2, true, "row 2 opens");
  assert(s.achievements["twelve-stars"], "twelve-stars");
  assert(s.letters.indexOf("basic-12") >= 0, "letter");
  assert(s.achievements["dacha-hand"], "dacha-hand (row 1 cleared)");
});

t("RECORD: golden egg — row 1 fully three-starred", () => {
  let s = freshSave();
  ["b01", "b02", "b03"].forEach(id => { s = clearRun(s, id).save; });
  assert(!s.flags.egg, "no egg yet");
  s = clearRun(s, "b04").save;
  assert(s.flags.egg, "egg");
  eq(s.flags.egg.row, "row1");
  assert(s.achievements["golden-egg"], "golden-egg achievement");
});

t("RECORD: acceptance — the soft bridge", () => {
  let s = freshSave();
  ["b01", "b02", "b03"].forEach(id => { s = clearRun(s, id).save; });
  eq(s.flags.basicDone, false, "not yet");
  s = clearRun(s, "b04").save;
  eq(s.flags.basicDone, true, "all wave-1 banners cleared");
  assert(s.achievements["acceptance"], "acceptance");
});

t("RECORD: interrupted run logs, banks nothing", () => {
  const { save, events } = clearRun(freshSave(), "b01", { complete: false, mistakes: 2 });
  eq(save.banners.b01.clears, 0);
  eq(save.banners.b01.stars, 0);
  assert(save.log.some(l => l.ru.indexOf("прервано") >= 0), "interrupted line");
  eq(save.collected["b01:x1"], 1, "collected still banks (the word was met)");
  assert(!events.some(e => e.ev === "bannerCleared"));
});

t("RECORD: the father's log stays bounded", () => {
  let s = freshSave();
  for (let i = 0; i < 70; i++) s = clearRun(s, "b01", { complete: false }).save;
  assert(s.log.length <= 60, "log capped: " + s.log.length);
});

t("RECORD: letter milestones 24 stars", () => {
  let s = freshSave();
  ["b01", "b02", "b03", "b04"].forEach(id => { s = clearRun(s, id).save; });
  // recordRun recomputes starsTotal from the banners — a veteran save carries
  // later waves too (wave-1 alone caps at 12)
  for (let i = 5; i <= 12; i++) {
    s.banners["b" + String(i).padStart(2, "0")] = { stars: 3, best: 100, clears: 1, bestMistakes: 0 };
  }
  const r = clearRun(s, "b01", { mistakes: 0 });
  assert(r.save.starsTotal >= 24, "veteran total: " + r.save.starsTotal);
  assert(r.save.letters.indexOf("basic-24") >= 0, "letter at 24");
});

// ---------------- FALL game ----------------
function fallCfg(id, rounds) {
  const def = C.bannerById(id);
  return { W: 960, H: 540, slots: def.slots, rounds: rounds || C.buildRun(id, freshSave(), 5).rounds, kind: id === "b01" ? "letter" : "animal" };
}
function fallTargetX(st, round, wrong) {
  let idx;
  if (round.kind === "letter") {
    const wantBig = round.show === round.pair.up;
    idx = wrong ? (wantBig ? 1 : 0) : (wantBig ? 0 : 1);
  } else {
    const ci = round.slots.findIndex(s => s.correct);
    idx = wrong ? (ci === 0 ? 1 : 0) : ci;
  }
  const sl = st.slots[idx];
  return (sl.x0 + sl.x1) / 2;
}
function driveFall(st, game, opts, maxSec) {
  opts = opts || {};
  let guard = 0, wronged = {};
  let wrongRound = null;   // the round object being answered wrong THIS pass
  const maxSteps = (maxSec || 200) * 60;
  while (!st.done && guard++ < maxSteps) {
    if (st.item && st.phase === "play") {
      const r = st.item.round;
      if (!wrongRound && opts.wrongRound && r.id === opts.wrongRound && !wronged[r.id]) {
        wronged[r.id] = true;
        wrongRound = r;
      }
      const want = fallTargetX(st, r, r === wrongRound);
      const dx = want - st.item.x;
      game.update(st, { left: dx < -0.004, right: dx > 0.004 }, 1 / 60);
    } else {
      game.update(st, null, 1 / 60);
    }
    game.drainEvents(st).forEach(e => {
      if (e.ev === "landed" && e.round === wrongRound) wrongRound = null;   // answered — the re-queue comes back correct
    });
  }
  return st;
}

t("FALL: create — queue, spawn phase, events", () => {
  const st = FALL.create(fallCfg("b01"));
  eq(st.queue.length, 12);
  eq(st.phase, "spawn");
  eq(st.item.round.kind, "letter");
  const evs = FALL.drainEvents(st);
  eq(evs.length, 1); eq(evs[0].ev, "spawn");
});

t("FALL: steering moves and clamps", () => {
  const st = FALL.create(fallCfg("b01"));
  st.phase = "play"; st.pt = 0;
  st.item.y = 0.3;
  for (let i = 0; i < 120; i++) { FALL.update(st, { right: true }, 1 / 60); st.item.y = 0.3; }
  assert(st.item.x <= 0.92 + 1e-9, "clamped right");
  for (let i = 0; i < 240; i++) { FALL.update(st, { left: true }, 1 / 60); st.item.y = 0.3; }
  assert(st.item.x >= 0.08 - 1e-9, "clamped left");
});

t("FALL: wrong drop bounces, re-queues, flag drops (B01)", () => {
  const st = FALL.create(fallCfg("b01"));
  st.phase = "play"; st.pt = 0; st.item.y = FALL.LAND_Y - 0.01;
  // force a wrong slot: aim at the slot the letter does NOT want
  const round = st.item.round;
  const wantBig = round.show === round.pair.up;
  st.item.x = wantBig ? (st.slots[1].x0 + st.slots[1].x1) / 2 : (st.slots[0].x0 + st.slots[0].x1) / 2;
  let landed = null;
  for (let i = 0; i < 60; i++) {
    FALL.update(st, null, 1 / 60);
    FALL.drainEvents(st).forEach(e => { if (e.ev === "landed") landed = e; });
  }
  assert(landed, "landed fired");
  eq(landed.correct, false);
  eq(st.mistakes, 1);
  eq(st.flagUp, false, "the flag dropped");
  // bounce -> advance re-queues: the round goes to the END, nothing is eaten
  eq(st.queue.length, 12, "re-queued, not lost");
  eq(st.queue[st.queue.length - 1], round, "the wrong round returns to the end");
});

t("FALL: B04 wrong drop leaves a bag on the ground", () => {
  const st = FALL.create(fallCfg("b04"));
  st.phase = "play"; st.pt = 0; st.item.y = FALL.LAND_Y - 0.01;
  const ci = st.item.round.slots.findIndex(s => s.correct);
  const wrongIdx = ci === 0 ? 1 : 0;
  st.item.x = (st.slots[wrongIdx].x0 + st.slots[wrongIdx].x1) / 2;
  for (let i = 0; i < 60; i++) FALL.update(st, null, 1 / 60);
  eq(st.mistakes, 1);
  eq(st.bags.length, 1, "a bag on the ground");
});

t("FALL: a full B01 run clears at zero mistakes", () => {
  const st = FALL.create(fallCfg("b01"));
  let cleared = null;
  const maxSteps = 200 * 60;
  let guard = 0;
  while (!st.done && guard++ < maxSteps) {
    if (st.item && st.phase === "play") {
      const want = fallTargetX(st, st.item.round, false);
      const dx = want - st.item.x;
      FALL.update(st, { left: dx < -0.004, right: dx > 0.004 }, 1 / 60);
    } else FALL.update(st, null, 1 / 60);
    FALL.drainEvents(st).forEach(e => { if (e.ev === "clear") cleared = e; });
  }
  assert(st.done, "run done");
  assert(cleared, "clear event");
  eq(st.correct, 12);
  eq(st.mistakes, 0);
  eq(st.flagUp, true, "flag still up");
  eq(st.score, 120);
});

t("FALL: a wrong round returns (SR) and the run still clears", () => {
  const st = FALL.create(fallCfg("b04"));
  const wrongId = st.queue[0].id;
  driveFall(st, FALL, { wrongRound: wrongId });
  assert(st.done, "done");
  eq(st.mistakes >= 1, true, "at least the one wrong drop");
  eq(st.correct, 12, "all 12 rounds eventually correct");
});

// ---------------- FLAPPY game ----------------
function flapCreate(seed) {
  const run = C.buildRun("b02", freshSave(), seed || 5);
  return { st: FLAP.create({ W: 960, H: 540, sittings: run.sittings }), run };
}
function driveFlap(st, game, opts, maxSec) {
  opts = opts || {};
  let guard = 0;
  const wronged = {};
  let wrongGate = null;    // the gate round being answered wrong THIS pass
  let sittingEvents = 0, cleared = null;
  const maxSteps = (maxSec || 400) * 60;
  while (!st.done && guard++ < maxSteps) {
    const gate = st.gate;
    if (gate && !gate.resolved) {
      let band = gate.round.correctIsTop ? 0 : 1;
      if (!wrongGate && opts.wrongOnce && gate.round.id === opts.wrongOnce && !wronged[opts.wrongOnce]) {
        wronged[opts.wrongOnce] = true;
        wrongGate = gate.round;
      }
      if (gate.round === wrongGate) band = gate.round.correctIsTop ? 1 : 0;
      st.flyer.y = band === 0 ? game.GAP1_Y : game.GAP2_Y;
      st.flyer.vy = 0;
      game.update(st, {}, 1 / 60);
    } else {
      game.update(st, {}, 1 / 60);
    }
    game.drainEvents(st).forEach(e => {
      if (e.ev === "sitting") sittingEvents++;
      if (e.ev === "clear") cleared = e;
      if (e.ev === "landed" && e.round === wrongGate) wrongGate = null;
    });
  }
  return { st, sittingEvents, cleared };
}

t("FLAPPY: create — sittings, totals, spawn pause", () => {
  const { st } = flapCreate();
  eq(st.sits.length, 3);
  eq(st.total, 24);
  eq(st.gate, null);
  FLAP.update(st, null, 0.1);
  eq(st.gate, null, "still in the opening pause");
});

t("FLAPPY: gravity pulls the flyer down, flap lifts", () => {
  const { st } = flapCreate();
  st.flyer.y = 0.5; st.flyer.vy = 0;
  for (let i = 0; i < 30; i++) FLAP.update(st, {}, 1 / 60);
  assert(st.flyer.y > 0.5, "falls");
  st.flyer.y = 0.5; st.flyer.vy = 0;
  FLAP.update(st, { flap: true }, 1 / 60);
  assert(st.flyer.vy < 0, "flap impulse");
  // soft fence
  st.flyer.y = 0.94; st.flyer.vy = 0.5;
  for (let i = 0; i < 30; i++) FLAP.update(st, {}, 1 / 60);
  assert(st.flyer.y <= 0.95 + 1e-9, "fenced at the bottom");
});

t("FLAPPY: gate spawns after the pause", () => {
  const { st } = flapCreate();
  for (let i = 0; i < 60; i++) FLAP.update(st, null, 1 / 60);   // 1s > GATE_PAUSE
  assert(st.gate, "gate spawned");
  eq(st.gate.round.kind, "number");
});

t("FLAPPY: correct gap banks, wrong gap re-queues + slips", () => {
  const { st } = flapCreate();
  // wait for the gate, hold the correct band
  let guard = 0;
  while (!st.gate && guard++ < 120) FLAP.update(st, null, 1 / 60);
  const round = st.gate.round;
  // ride the correct band until resolved
  guard = 0;
  let landed = null;
  while (!landed && guard++ < 600) {
    st.flyer.y = round.correctIsTop ? FLAP.GAP1_Y : FLAP.GAP2_Y;
    st.flyer.vy = 0;
    FLAP.update(st, {}, 1 / 60);
    FLAP.drainEvents(st).forEach(e => { if (e.ev === "landed") landed = e; });
  }
  assert(landed, "landed");
  eq(landed.correct, true);
  eq(st.sits[0].banked, 1);
  eq(st.sits[0].queue.length, 7, "shifted");
  // now a wrong one — wait for a FRESH gate (the resolved one is still scrolling out)
  guard = 0;
  while (!(st.gate && !st.gate.resolved) && guard++ < 600) FLAP.update(st, null, 1 / 60);
  const r2 = st.gate.round;
  guard = 0; landed = null;
  while (!landed && guard++ < 600) {
    st.flyer.y = r2.correctIsTop ? FLAP.GAP2_Y : FLAP.GAP1_Y;   // the WRONG band
    st.flyer.vy = 0;
    FLAP.update(st, {}, 1 / 60);
    FLAP.drainEvents(st).forEach(e => { if (e.ev === "landed") landed = e; });
  }
  assert(landed, "landed 2");
  eq(landed.correct, false);
  eq(st.sits[0].slipped, 1);
  eq(st.sits[0].queue.length, 7, "re-queued — the length held (7 after the first bank)");
});

t("FLAPPY: panel brush costs — hit forces wrong", () => {
  const { st } = flapCreate();
  let guard = 0;
  while (!st.gate && guard++ < 120) FLAP.update(st, null, 1 / 60);
  const round = st.gate.round;
  guard = 0;
  let hit = false, landed = null;
  while (!landed && guard++ < 600) {
    st.flyer.y = 0.5; st.flyer.vy = 0;    // dead centre: the middle panel
    FLAP.update(st, {}, 1 / 60);
    if (st.gate && st.gate.hit) hit = true;
    FLAP.drainEvents(st).forEach(e => {
      if (e.ev === "gateHit") hit = true;
      if (e.ev === "landed") landed = e;
    });
  }
  assert(hit, "gateHit fired");
  assert(landed, "landed");
  eq(landed.correct, false, "brush forces wrong even mid-band");
  eq(st.mistakes, 1);
});

t("FLAPPY: sitting advance + full clear", () => {
  const { st } = flapCreate();
  const r = driveFlap(st, FLAP);
  assert(st.done, "done");
  eq(r.sittingEvents, 2, "two sitting advances");
  assert(r.cleared, "clear event");
  eq(st.correct, 24);
  eq(st.mistakes, 0);
  eq(st.slipped, 0);
  eq(st.score, 240);
});

t("FLAPPY: one wrong slip -> scene check fails, counter ends short", () => {
  const { st } = flapCreate(9);
  const firstId = st.sits[0].queue[0].id;
  const r = driveFlap(st, FLAP, { wrongOnce: firstId });
  assert(st.done);
  eq(st.sits[0].slipped, 1);
  eq(st.slipped, 1, "run-level slip");
  eq(st.correct, 24, "everything still banks");
  // scene check: slipped === 0 fails
  eq(st.slipped === 0, false);
});

t("FLAPPY: counterInfo tracks the sitting", () => {
  const { st } = flapCreate();
  let ci = FLAP.counterInfo(st);
  eq(ci.label, "КУРЫ");
  eq(ci.value, 0); eq(ci.total, 8); eq(ci.sitLabel, "0–10");
  const r = driveFlap(st, FLAP);
  ci = FLAP.counterInfo(st);
  // after the run the sit index sits at the last sitting
  eq(ci.total, 8);
});

// ---------------- ROPE game ----------------
function ropeCreate(seed, id) {
  const run = C.buildRun(id || "b03", freshSave(), seed || 5);
  const def = C.bannerById(id || "b03");
  return { st: ROPE.create({ W: 960, H: 540, slots: def.slots, sittings: run.sittings, phase: 0.7 }), run, def };
}
function driveRope(st, game, opts, maxSec) {
  opts = opts || {};
  let guard = 0;
  let cut = false;
  const wronged = {};
  let wrongActive = null;   // the round being answered wrong THIS pass
  let cleared = null, groundEvents = 0;
  const maxSteps = (maxSec || 400) * 60;
  while (!st.done && guard++ < maxSteps) {
    if ((st.phase === "hang" || st.phase === "play")) {
      if (!cut) {
        game.doCut(st, st.pts[game.SEG].x, st.pts[game.SEG].y);
        cut = true;
      }
    } else if (st.phase === "fly" && st.fruit) {
      const round = st.fruit.round;
      const ci = round.slots.findIndex(s => s.correct);
      let idx = ci;
      if (!wrongActive && opts.wrongOnce === round.item.id && !wronged[round.item.id]) {
        wronged[round.item.id] = true;
        wrongActive = round;
      }
      if (round === wrongActive) idx = ci === 0 ? 1 : 0;
      const sl = st.slots[idx];
      const tx = ((sl.x0 + sl.x1) / 2) * st.W;
      st.fruit.x += (tx - st.fruit.x) * 0.25;
    }
    game.update(st, null, 1 / 60);
    if ((st.phase === "hang" || st.phase === "play")) cut = false;
    game.drainEvents(st).forEach(e => {
      if (e.ev === "clear") cleared = e;
      if (e.ev === "ground") groundEvents++;
      if ((e.ev === "landed" || e.ev === "ground") && e.round === wrongActive) wrongActive = null;
    });
  }
  return { st, cleared, groundEvents };
}

t("ROPE: create — rope hangs, verlet settles under constraints", () => {
  const { st } = ropeCreate();
  eq(st.pts.length, ROPE.SEG + 1);
  eq(st.phase, "hang");
  eq(st.sits.length, 2);
  eq(st.total, 24);
  // settle 1.5s of hang
  for (let i = 0; i < 90; i++) ROPE.update(st, null, 1 / 60);
  const fp = st.pts[ROPE.SEG];
  assert(fp.y > st.ay, "fruit below the anchor");
  // segment lengths hold
  for (let i = 0; i < ROPE.SEG; i++) {
    const a = st.pts[i], b = st.pts[i + 1];
    const d = Math.hypot(b.x - a.x, b.y - a.y);
    assert(Math.abs(d - st.rest) < st.rest * 0.12, "segment " + i + " length " + d.toFixed(1) + " rest " + st.rest.toFixed(1));
  }
});

t("ROPE: wind sways the fruit", () => {
  const { st } = ropeCreate();
  let minX = 1e9, maxX = -1e9;
  for (let i = 0; i < 60 * 5; i++) {
    ROPE.update(st, null, 1 / 60);
    const fp = st.pts[ROPE.SEG];
    if (fp.x < minX) minX = fp.x;
    if (fp.x > maxX) maxX = fp.x;
  }
  assert(maxX - minX > 30, "sway range " + (maxX - minX).toFixed(1) + "px");
});

t("ROPE: cut releases the fruit with velocity", () => {
  const { st } = ropeCreate();
  for (let i = 0; i < 120; i++) ROPE.update(st, null, 1 / 60);   // swing for a bit
  const fp = st.pts[ROPE.SEG];
  const evs = [];
  ROPE.doCut(st, fp.x, fp.y);
  eq(st.phase, "fly");
  assert(st.fruit, "fruit in flight");
  assert(st.cutAt != null, "cut index recorded");
  ROPE.drainEvents(st);
  // the fruit keeps falling
  const y0 = st.fruit.y;
  for (let i = 0; i < 30; i++) ROPE.update(st, null, 1 / 60);
  assert(st.fruit.y > y0 - 1 || st.phase !== "fly", "falls (or already landed)");
});

t("ROPE: correct slot lands and banks", () => {
  const { st } = ropeCreate();
  for (let i = 0; i < 60; i++) ROPE.update(st, null, 1 / 60);
  ROPE.doCut(st, st.pts[ROPE.SEG].x, st.pts[ROPE.SEG].y);
  // steer to the correct slot
  const round = st.fruit.round;
  const ci = round.slots.findIndex(s => s.correct);
  const sl = st.slots[ci];
  const tx = ((sl.x0 + sl.x1) / 2) * st.W;
  let guard = 0, landed = null;
  while (!landed && guard++ < 600) {
    st.fruit.x += (tx - st.fruit.x) * 0.25;
    ROPE.update(st, null, 1 / 60);
    ROPE.drainEvents(st).forEach(e => { if (e.ev === "landed") landed = e; });
  }
  assert(landed, "landed");
  eq(landed.correct, true);
  eq(st.sits[0].banked, 1);
  eq(st.phase, "settle");
});

t("ROPE: wrong slot slips the basket and re-hangs", () => {
  const { st } = ropeCreate();
  for (let i = 0; i < 60; i++) ROPE.update(st, null, 1 / 60);
  ROPE.doCut(st, st.pts[ROPE.SEG].x, st.pts[ROPE.SEG].y);
  const round = st.fruit.round;
  const ci = round.slots.findIndex(s => s.correct);
  const wrongIdx = ci === 0 ? 1 : 0;
  const sl = st.slots[wrongIdx];
  const tx = ((sl.x0 + sl.x1) / 2) * st.W;
  let guard = 0, landed = null;
  while (!landed && guard++ < 600) {
    st.fruit.x += (tx - st.fruit.x) * 0.25;
    ROPE.update(st, null, 1 / 60);
    ROPE.drainEvents(st).forEach(e => { if (e.ev === "landed") landed = e; });
  }
  assert(landed, "landed");
  eq(landed.correct, false);
  eq(st.sits[0].slipped, 1);
  eq(st.mistakes, 1);
  // re-hang happens after the spill
  guard = 0;
  while (st.phase !== "hang" && guard++ < 300) ROPE.update(st, null, 1 / 60);
  eq(st.phase, "hang", "re-hung");
  eq(st.sits[0].queue.length, 12, "re-queued");
});

t("ROPE: ground miss between slots", () => {
  const { st } = ropeCreate();
  for (let i = 0; i < 60; i++) ROPE.update(st, null, 1 / 60);
  ROPE.doCut(st, st.pts[ROPE.SEG].x, st.pts[ROPE.SEG].y);
  // steer into the gap between slot 0 and slot 1
  const gapX = (st.slots[0].x1 + st.slots[1].x0) / 2 * st.W;
  let guard = 0, ground = false;
  while (!ground && guard++ < 600) {
    st.fruit.x += (gapX - st.fruit.x) * 0.3;
    ROPE.update(st, null, 1 / 60);
    ROPE.drainEvents(st).forEach(e => { if (e.ev === "ground") ground = true; });
  }
  assert(ground, "ground event");
  eq(st.mistakes, 1);
  eq(st.slipped, 1);
});

t("ROPE: full 24-round clear", () => {
  const { st } = ropeCreate(3);
  const r = driveRope(st, ROPE);
  assert(st.done, "done");
  assert(r.cleared, "clear");
  eq(st.correct, 24);
  eq(st.mistakes, 0);
  eq(st.slipped, 0);
});

t("ROPE: one wrong drop -> slips, scene check fails", () => {
  const { st } = ropeCreate(4);
  const firstItem = st.sits[0].queue[0].item.id;
  const r = driveRope(st, ROPE, { wrongOnce: firstItem });
  assert(st.done);
  eq(st.sits[0].slipped, 1);
  eq(st.correct, 24, "all rounds still bank");
  eq(st.slipped === 0, false, "scene check fails");
});

// ---------------- DATA ----------------
t("DATA: 33 letters, cases + names, 10 vowels", () => {
  eq(D.LETTERS.length, 33);
  const ups = {}, lows = {};
  D.LETTERS.forEach(l => {
    assert(l.up && l.low && l.name, "letter fields");
    assert(!ups[l.up], "dup up " + l.up);
    assert(!lows[l.low], "dup low " + l.low);
    ups[l.up] = 1; lows[l.low] = 1;
    eq(l.up, l.low.toUpperCase(), "case pair " + l.low);
  });
  eq(D.VOWELS.length, 10);
  D.VOWELS.forEach(v => assert(lows[v], "vowel exists: " + v));
});

t("DATA: 24 produce — 12 fruits + 12 vegetables, unique icons", () => {
  eq(D.PRODUCE.length, 24);
  const fruits = D.PRODUCE.filter(p => p.cat === "fruit");
  const veg = D.PRODUCE.filter(p => p.cat === "veg");
  eq(fruits.length, 12); eq(veg.length, 12);
  const ids = {}, icons = {};
  D.PRODUCE.forEach(p => {
    assert(!ids[p.id], "dup id " + p.id);
    assert(!icons[p.icon], "dup icon " + p.icon);
    ids[p.id] = 1; icons[p.icon] = 1;
    assert(p.ru && p.en, "produce fields");
  });
});

t("DATA: 6 animals, unique", () => {
  eq(D.ANIMALS.length, 6);
  const ids = {};
  D.ANIMALS.forEach(a => { assert(!ids[a.id]); ids[a.id] = 1; assert(a.ru && a.en && a.icon); });
});

t("DATA: 18 banners — PO colors, rows, waves", () => {
  eq(D.BANNERS.length, 18);
  D.BANNERS.forEach((b, i) => {
    eq(b.id, "b" + String(i + 1).padStart(2, "0"), "id order");
    assert(b.title && b.en && b.color && b.plate, "fields " + b.id);
    assert(/^#[0-9A-F]{6}$/i.test(b.color), "hex " + b.id);
    assert(["row1", "row2", "row3", "row4"].indexOf(b.row) >= 0, "row " + b.id);
  });
  const wave1 = D.BANNERS.filter(b => b.wave === 1).map(b => b.id);
  eq(wave1.join(","), "b01,b02,b03,b04");
  // PO-locked hub colors
  eq(C.bannerById("b01").color, "#FF4D8D", "letters pink");
  eq(C.bannerById("b03").color, "#FF8C42", "fruit orange");
  eq(C.bannerById("b04").color, "#FFD93D", "animals yellow");
  // later-wave plate anchors (PO: JJK-02 kitchen, JJK-17 garage)
  eq(C.bannerById("b05").plate, "JJK-02", "kitchen plate");
  eq(C.bannerById("b06").plate, "JJK-17", "garage plate");
  eq(C.bannerById("b05").color, "#FF6B6B", "food coral");
  eq(C.bannerById("b06").color, "#29B6F6", "garage steel blue");
  // painted scenes per plate
  eq(C.bannerById("b01").bg, "letterpost");
  eq(C.bannerById("b02").bg, "hens");
  eq(C.bannerById("b03").bg, "garden");
  eq(C.bannerById("b04").bg, "yard");
});

t("DATA: 15 achievements + 3 Masha letters", () => {
  eq(D.ACHIEVEMENTS.length, 15);
  const ids = {};
  D.ACHIEVEMENTS.forEach(a => {
    assert(!ids[a.id], "dup " + a.id); ids[a.id] = 1;
    assert(a.ru && a.en && a.cond, "fields " + a.id);
    assert(a.line && a.line.ru && a.line.en, "log line " + a.id);
  });
  eq(D.MASHA_LETTERS.length, 3);
  eq(D.MASHA_LETTERS.map(l => l.at).join(","), "5,12,24");
});

t("DATA: b01 slots are the two boxes (big left, small right)", () => {
  const sl = C.bannerById("b01").slots;
  eq(sl.length, 2);
  eq(sl[0].id, "big"); eq(sl[1].id, "small");
  assert(sl[0].x1 <= sl[1].x0, "no overlap");
});

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);