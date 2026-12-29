/* MISHIMA-BASIC: pure core — no DOM, node-testable.
 * ruNumber (0-1000) · the star cap (PO-locked: 1 complete / 2 <=1 mistake /
 * 3 flawless + scene condition) · banner + row states · run builders per game
 * family (B01 letters, B02 flappy numbers, B03 rope produce, B04 fall animals)
 * · recordRun: the save writer (stars, best, collected, achievements, letters,
 * the father's log) · achievement evaluation. */
(function (global) {
  "use strict";

  var D = global.PADEZH_BASIC;

  // ---------- deterministic RNG (same LCG the engine uses — tests seed it) ----------
  function makeRng(seed) {
    var s = (seed || Date.now()) >>> 0;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }
  function randInt(rng, min, max) { return min + Math.floor(rng() * (max - min + 1)); }
  function shuffle(rng, arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  // ---------- Russian number words, 0..1000 ----------
  function ruNumber(n) {
    var N = D.NUMBERS;
    if (n === 1000) return N.thousand;
    if (n < 0 || n > 999) return String(n);
    if (n < 10) return N.units[n];
    if (n < 20) return N.teens[n - 10];
    if (n < 100) {
      var t = Math.floor(n / 10), u = n % 10;
      return N.tens[t] + (u ? " " + N.units[u] : "");
    }
    var h = Math.floor(n / 100), r = n % 100;
    return N.hundreds[h] + (r ? " " + ruNumber(r) : "");
  }
  // gate label for a number in a given format
  function numberLabel(n, fmt) {
    if (fmt === "digit") return String(n);
    if (fmt === "word") return ruNumber(n);
    return dotsLabel(n);
  }
  // hen dots: n=0 -> "—" (empty yard), n=7 -> seven dots
  function dotsLabel(n) {
    if (n <= 0) return "—";
    var s = "";
    for (var i = 0; i < n; i++) s += "●";
    return s;
  }
  // gate label for a number in a given format (dots routed through dotsLabel)
  function labelFor(n, fmt) {
    if (fmt === "dots") return dotsLabel(n);
    return numberLabel(n, fmt);
  }

  // ---------- the star cap (PO-locked) ----------
  // 1 = complete · 2 = <=1 mistake · 3 = flawless + scene condition
  function starsFor(complete, mistakes, sceneOk) {
    if (!complete) return 0;
    if (mistakes <= 0 && sceneOk) return 3;
    if (mistakes <= 1) return 2;
    return 1;
  }

  // ---------- banner / row state ----------
  function rowById(id) {
    for (var i = 0; i < D.ROWS.length; i++) if (D.ROWS[i].id === id) return D.ROWS[i];
    return D.ROWS[0];
  }
  function bannerById(id) {
    for (var i = 0; i < D.BANNERS.length; i++) if (D.BANNERS[i].id === id) return D.BANNERS[i];
    return null;
  }
  function rowUnlocked(save, row) { return save.starsTotal >= row.gate; }
  // wave lock: stub banners (wave 2+) are "СКОРО" until their wave ships.
  function bannerUnlock(save, def) {
    if (def.wave > 1) return { open: false, soon: true, reason: "СКОРО · ВОЛНА " + def.wave };
    var row = rowById(def.row);
    if (!rowUnlocked(save, row)) return { open: false, soon: false, reason: "нужно " + row.gate + " звёзд" };
    return { open: true, soon: false, reason: "" };
  }
  function bannerState(save, def) {
    var rec = save.banners[def.id] || null;
    var stars = rec ? rec.stars : 0;
    var un = bannerUnlock(save, def);
    return {
      def: def, rec: rec, stars: stars,
      unlocked: un.open, soon: un.soon, lockReason: un.reason,
      cleared: stars >= 1, mastered: stars >= 3,
      state: stars >= 3 ? "mastered" : stars >= 1 ? "cleared" : un.open ? "open" : "locked"
    };
  }

  // ---------- run builders ----------
  // A run = ordered rounds. Each round carries everything its game needs;
  // distractors follow the banner's rule (same category / same yard).
  // Wrong answers re-queue (SR rule: the item returns until right).

  function lettersRun(save, rng) {
    // FIRST-LEVELS: vowels first on the first sitting, then the full 33 shuffled.
    var firstRun = !Object.keys(save.banners).some(function (k) { return save.banners[k].clears > 0; });
    var pool;
    if (firstRun) {
      var vow = D.LETTERS.filter(function (l) { return D.VOWELS.indexOf(l.low) >= 0; });
      var cons = shuffle(rng, D.LETTERS.filter(function (l) { return D.VOWELS.indexOf(l.low) < 0; }));
      pool = vow.concat(cons).slice(0, 12);
    } else {
      pool = shuffle(rng, D.LETTERS).slice(0, 12);
    }
    var rounds = pool.map(function (l) {
      return { kind: "letter", pair: l, show: rng() < 0.5 ? l.up : l.low, id: l.low };
    });
    return { game: "fall", slots: bannerById("b01").slots, rounds: rounds, sittings: [{ label: "Азбука", rounds: rounds.length }] };
  }

  function numbersRun(rng) {
    var sittings = D.NUMBERS.sittings.map(function (sit) {
      var rounds = [], last = -1;
      for (var i = 0; i < sit.rounds; i++) {
        var n = last, guard = 0;
        while (n === last && guard++ < 20) n = randInt(rng, sit.min, sit.max);
        last = n;
        // distractor: near-miss (±1..9) or a decade jump — never equal to n
        var m = n, guard2 = 0;
        while (m === n && guard2++ < 20) {
          var delta = rng() < 0.7 ? randInt(rng, 1, 9) : randInt(rng, 1, 3) * 10;
          m = rng() < 0.5 ? n - delta : n + delta;
          if (m < sit.min || m > sit.max) m = (n + 1) % (sit.max + 1);
        }
        if (m === n) m = (n + 1) % (sit.max + 1);
        var fmts = sit.formats;
        var fA = fmts[Math.floor(rng() * fmts.length)];
        var fB = fmts[Math.floor(rng() * fmts.length)];
        if (fA === fB) fB = fA === "word" ? "digit" : "word";
        var labN = labelFor(n, fA), labM = labelFor(m, fB);
        var correctTop = rng() < 0.5;
        rounds.push({
          kind: "number", n: n, m: m, word: ruNumber(n),
          labels: correctTop ? [labN, labM] : [labM, labN],   // [top gap, bottom gap]
          correctIsTop: correctTop,
          id: "n" + n
        });
      }
      return { label: sit.label, min: sit.min, max: sit.max, rounds: rounds };
    });
    var all = [];
    sittings.forEach(function (s) { all = all.concat(s.rounds); });
    return { game: "flappy", slots: [], rounds: all, sittings: sittings };
  }

  function produceRun(rng) {
    // two sittings: fruits, then vegetables. 12 rounds each; 2 same-category distractors.
    function sitFor(cat, label) {
      var items = shuffle(rng, D.PRODUCE.filter(function (p) { return p.cat === cat; }));
      var rounds = [];
      items.forEach(function (it, i) {
        var others = shuffle(rng, D.PRODUCE.filter(function (p) { return p.cat === cat && p.id !== it.id; }));
        var d1 = others[0], d2 = others[1];
        var slotItems = shuffle(rng, [it, d1, d2]);
        rounds.push({
          kind: "produce", item: it, id: it.id,
          slots: slotItems.map(function (s) { return { itemId: s.id, ru: s.ru, en: s.en, correct: s.id === it.id }; }),
          sitting: i
        });
      });
      return { label: label, cat: cat, rounds: rounds };
    }
    var sittings = [sitFor("fruit", "Фрукты"), sitFor("veg", "Овощи")];
    var all = [];
    sittings.forEach(function (s) { all = all.concat(s.rounds); });
    return { game: "rope", slots: bannerById("b03").slots, rounds: all, sittings: sittings };
  }

  function animalsRun(rng) {
    // 6 animals x 2 rounds; 3 troughs = correct + 2 distractors (other animals).
    var order = [];
    var bag = shuffle(rng, D.ANIMALS);
    order = bag.concat(shuffle(rng, bag));   // each animal twice
    // no immediate repeats: the two bags are shuffled independently, but a collision
    // at the seam is possible — swap it out if it lands.
    for (var i = 1; i < order.length; i++) {
      if (order[i].id === order[i - 1].id) {
        for (var j = i + 1; j < order.length; j++) {
          if (order[j].id !== order[i - 1].id) { var t = order[i]; order[i] = order[j]; order[j] = t; break; }
        }
      }
    }
    var rounds = order.map(function (a) {
      var others = shuffle(rng, D.ANIMALS.filter(function (x) { return x.id !== a.id; }));
      var slotItems = shuffle(rng, [a, others[0], others[1]]);
      return {
        kind: "animal", animal: a, id: a.id,
        slots: slotItems.map(function (s) { return { itemId: s.id, ru: s.ru, en: s.en, correct: s.id === a.id }; })
      };
    });
    return { game: "fall", slots: bannerById("b04").slots, rounds: rounds, sittings: [{ label: "Двор", rounds: rounds.length }] };
  }

  function buildRun(bannerId, save, seed) {
    var rng = makeRng(seed);
    var def = bannerById(bannerId);
    var run;
    if (bannerId === "b01") run = lettersRun(save, rng);
    else if (bannerId === "b02") run = numbersRun(rng);
    else if (bannerId === "b03") run = produceRun(rng);
    else if (bannerId === "b04") run = animalsRun(rng);
    else run = lettersRun(save, rng);   // unknown banner: degrade, never crash
    run.bannerId = bannerId;
    run.def = def;
    run.rng = rng;
    return run;
  }

  // ---------- recordRun: the save writer ----------
  // result = { bannerId, complete, mistakes, sceneOk, score, collected:[ids],
  //            teaBreak:bool (3 mistakes survived, no restart), improved:bool }
  // Returns { save, events } — events: bannerCleared / achievement / letter / egg.
  function recordRun(saveIn, result) {
    var save = JSON.parse(JSON.stringify(saveIn));
    var events = [];
    var id = result.bannerId;
    var rec = save.banners[id] || (save.banners[id] = { stars: 0, best: 0, clears: 0, bestMistakes: 99 });
    var prevStars = rec.stars;
    var prevClears = rec.clears;

    // collected words (gallery)
    (result.collected || []).forEach(function (cid) {
      save.collected[id + ":" + cid] = 1;
    });

    var now = Date.now();
    if (result.complete) {
      var stars = starsFor(true, result.mistakes, result.sceneOk !== false);
      rec.clears += 1;
      rec.stars = Math.max(rec.stars, stars);
      rec.best = Math.max(rec.best, result.score || 0);
      rec.bestMistakes = Math.min(rec.bestMistakes, result.mistakes);
      events.push({ ev: "bannerCleared", bannerId: id, stars: stars, improved: rec.stars > prevStars, prevStars: prevStars });
      // the father's log — banner line
      var def = bannerById(id);
      pushLog(save, now, (def ? def.title : id) + " — " + (stars === 3 ? "три звезды" : stars === 2 ? "две звезды" : "одна звезда") + (result.mistakes === 0 ? ", без отклонений" : ", отклонений: " + result.mistakes) + ".");
    } else {
      pushLog(save, now, (bannerById(id) ? bannerById(id).title : id) + " — прервано. Отклонений: " + result.mistakes + ".");
    }

    // stars total + row flags
    var sum = 0;
    Object.keys(save.banners).forEach(function (k) { sum += save.banners[k].stars; });
    save.starsTotal = sum;
    D.ROWS.forEach(function (r) {
      if (r.id === "row2") save.flags.row2 = save.starsTotal >= r.gate;
      if (r.id === "row3") save.flags.row3 = save.starsTotal >= r.gate;
      if (r.id === "row4") save.flags.row4 = save.starsTotal >= r.gate;
    });

    // ---- achievements (the father's log) ----
    function cleared(bid) { var r = save.banners[bid]; return !!(r && r.clears > 0); }
    function anyThree() { return Object.keys(save.banners).some(function (k) { return save.banners[k].stars >= 3; }); }
    function rowCleared(rid) {
      return D.BANNERS.filter(function (b) { return b.row === rid && b.wave === 1; })
        .every(function (b) { return cleared(b.id); });
    }
    function rowMastered(rid) {
      return D.BANNERS.filter(function (b) { return b.row === rid && b.wave === 1; })
        .every(function (b) { return save.banners[b.id] && save.banners[b.id].stars >= 3; });
    }
    var wave1 = D.BANNERS.filter(function (b) { return b.wave === 1; });
    var cond = {
      "first-batch": Object.keys(save.banners).some(function (k) { return save.banners[k].clears > 0; }),
      "no-deviations": anyThree(),
      "boxes-in-place": cleared("b01"),
      "count-adds-up": cleared("b02"),
      "harvest": cleared("b03"),
      "zorka-fed": cleared("b04"),
      "tasty": cleared("b05"),
      "under-the-hood": cleared("b06"),
      "tea-break": !!result.teaBreak,
      "five-stars": save.starsTotal >= 5,
      "twelve-stars": save.starsTotal >= 12,
      "retest": !!(result.complete && prevClears > 0 && rec.stars > prevStars),
      "dacha-hand": rowCleared("row1"),
      "golden-egg": rowMastered("row1"),
      "acceptance": wave1.every(function (b) { return cleared(b.id); })
    };
    D.ACHIEVEMENTS.forEach(function (a) {
      if (save.achievements[a.id]) return;
      if (!cond[a.id]) return;
      save.achievements[a.id] = { done: true, at: now };
      events.push({ ev: "achievement", id: a.id, ru: a.ru, en: a.en });
      pushLog(save, now, a.line.ru, a.line.en);
    });

    // golden egg flag (the group's bonus stage — wave 1: row 1)
    if (rowMastered("row1") && !save.flags.egg) {
      save.flags.egg = { row: "row1", at: now };
      events.push({ ev: "egg", row: "row1" });
    }
    // basicDone — the soft bridge (all shipped banners cleared)
    if (wave1.every(function (b) { return cleared(b.id); })) save.flags.basicDone = true;

    // Masha's letters at 5 / 12 / 24 stars
    D.MASHA_LETTERS.forEach(function (L) {
      if (save.starsTotal >= L.at && save.letters.indexOf(L.id) < 0) {
        save.letters.push(L.id);
        events.push({ ev: "letter", id: L.id, at: L.at });
      }
    });

    return { save: save, events: events };
  }
  function pushLog(save, t, ru, en) {
    save.log.push({ t: t, sp: "отец", ru: ru, en: en || "" });
    if (save.log.length > 60) save.log = save.log.slice(-60);
  }

  global.PadezhBasicCore = {
    makeRng: makeRng, randInt: randInt, shuffle: shuffle,
    ruNumber: ruNumber, numberLabel: numberLabel, dotsLabel: dotsLabel, labelFor: labelFor,
    starsFor: starsFor,
    rowById: rowById, bannerById: bannerById,
    rowUnlocked: rowUnlocked, bannerUnlock: bannerUnlock, bannerState: bannerState,
    buildRun: buildRun, lettersRun: lettersRun, numbersRun: numbersRun,
    produceRun: produceRun, animalsRun: animalsRun,
    recordRun: recordRun
  };
})(typeof window !== "undefined" ? window : globalThis);