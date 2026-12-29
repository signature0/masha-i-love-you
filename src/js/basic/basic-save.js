/* MISHIMA-BASIC: save system — `padezh.basic.v1`.
 * BASIC-mode progress in its OWN store (RESEARCH §4.5 option a): the story v1
 * discipline copied — versioned, shape-validated on load, storage shim ->
 * in-memory fallback, separate from `padezh.story.v1` and `padezh.sr.v1`
 * (separate stores, separate owners). A corrupt field degrades to its default,
 * never to NaN/undefined downstream. Node-testable: no DOM at load time.
 *
 * Schema (PO-locked shape + `collected` for the journal word gallery):
 * { version: 1,
 *   banners: { "b01": { stars, best, clears, bestMistakes }, ... },
 *   starsTotal: number,
 *   collected: { "b03:apple": 1, ... },
 *   achievements: { "first-batch": { done: true, at: ts }, ... },
 *   flags: { row2, row3, row4, basicDone, egg },
 *   letters: [ "basic-5" | "basic-12" | "basic-24" ],
 *   log: [ { t, sp, ru, en } ]   // the father's BASIC log lines (max 60)
 * } */
(function (global) {
  "use strict";

  var KEY = "padezh.basic.v1";
  var VERSION = 1;
  var LOG_MAX = 60;
  var BEST_MISTAKES_MAX = 99;   // sentinel: no record yet / unbounded

  function defaults() {
    return {
      version: VERSION,
      banners: {},              // id -> { stars: 0|1|2|3, best: n, clears: n, bestMistakes: n }
      starsTotal: 0,            // sum of banner stars (recomputed on write)
      collected: {},            // "bNN:item-id" -> 1 — the word gallery
      achievements: {},         // id -> { done: true, at: ts }
      flags: { row2: false, row3: false, row4: false, basicDone: false, egg: null },
      letters: [],              // Masha's BASIC letters: basic-5 / basic-12 / basic-24
      log: []                   // journal archive: { t, sp, ru, en } — capped
    };
  }

  // ---- field sanitizers (PI-FIX-2 defense: every field degrades, never poisons) ----
  function intAt(v, min, max) {
    if (typeof v !== "number" || !isFinite(v)) return min != null && max != null ? null : 0;
    var n = Math.floor(v);
    if (min != null && n < min) n = min;
    if (max != null && n > max) n = max;
    return n;
  }
  function bannerMap(v) {
    var out = {};
    if (v && typeof v === "object" && !Array.isArray(v)) {
      Object.keys(v).forEach(function (k) {
        if (!/^b\d{2}$/.test(k)) return;
        var r = v[k];
        if (!r || typeof r !== "object") return;
        out[k] = {
          stars: intAt(r.stars, 0, 3) || 0,
          best: Math.max(0, intAt(r.best, 0) || 0),
          clears: Math.max(0, intAt(r.clears, 0) || 0),
          bestMistakes: intAt(r.bestMistakes, 0, BEST_MISTAKES_MAX)
        };
        if (out[k].bestMistakes == null) out[k].bestMistakes = BEST_MISTAKES_MAX;
      });
    }
    return out;
  }
  function flagMap(v) {
    var d = defaults().flags;
    if (v && typeof v === "object" && !Array.isArray(v)) {
      Object.keys(d).forEach(function (k) {
        if (k === "egg") {
          d.egg = (v.egg && typeof v.egg === "object") ? { row: String(v.egg.row || ""), at: v.egg.at || 0 } : null;
        } else if (typeof v[k] === "boolean") d[k] = v[k];
      });
    }
    return d;
  }
  function achMap(v) {
    var out = {};
    if (v && typeof v === "object" && !Array.isArray(v)) {
      Object.keys(v).forEach(function (k) {
        var a = v[k];
        if (a && typeof a === "object" && a.done === true) out[k] = { done: true, at: typeof a.at === "number" ? a.at : 0 };
      });
    }
    return out;
  }
  function collectMap(v) {
    var out = {};
    if (v && typeof v === "object" && !Array.isArray(v)) {
      Object.keys(v).forEach(function (k) {
        if (/^b\d{2}:[a-z0-9а-яё-]+$/i.test(k)) out[k] = 1;   // Cyrillic letters collect too (b01:а)
      });
    }
    return out;
  }
  function logList(v) {
    if (!Array.isArray(v)) return [];
    var out = [];
    v.forEach(function (r) {
      if (r && typeof r === "object" && typeof r.ru === "string") {
        out.push({
          t: typeof r.t === "number" ? r.t : 0,
          sp: typeof r.sp === "string" ? r.sp : "",
          ru: r.ru,
          en: typeof r.en === "string" ? r.en : ""
        });
      }
    });
    return out.slice(-LOG_MAX);
  }
  function starLetters(v) {
    var allowed = ["basic-5", "basic-12", "basic-24"];
    if (!Array.isArray(v)) return [];
    var out = [];
    v.forEach(function (x) { if (typeof x === "string" && allowed.indexOf(x) >= 0 && out.indexOf(x) < 0) out.push(x); });
    return out;
  }

  function validate(obj) {
    if (!obj || typeof obj !== "object" || Array.isArray(obj)) return null;
    if (obj.version !== VERSION) return null;   // migration path: future versions branch here
    var d = defaults();
    d.banners = bannerMap(obj.banners);
    d.collected = collectMap(obj.collected);
    d.achievements = achMap(obj.achievements);
    d.flags = flagMap(obj.flags);
    d.letters = starLetters(obj.letters);
    d.log = logList(obj.log);
    // starsTotal: recomputed from banners when present, else trusted if a sane number
    var sum = 0;
    Object.keys(d.banners).forEach(function (k) { sum += d.banners[k].stars; });
    d.starsTotal = (typeof obj.starsTotal === "number" && isFinite(obj.starsTotal) && obj.starsTotal >= 0)
      ? Math.floor(obj.starsTotal) : sum;
    if (sum > 0 && d.starsTotal !== sum) d.starsTotal = sum;   // banners are the source of truth
    return d;
  }

  // ---- storage ----
  var _mem = null;
  function memStorage() {
    if (!_mem) {
      var m = {};
      _mem = {
        getItem: function (k) { return Object.prototype.hasOwnProperty.call(m, k) ? m[k] : null; },
        setItem: function (k, v) { m[k] = String(v); },
        removeItem: function (k) { delete m[k]; }
      };
    }
    return _mem;
  }
  function defaultStorage() {
    try {
      var ls = global.localStorage;
      if (ls) { ls.setItem(KEY + ".probe", "1"); ls.removeItem(KEY + ".probe"); return ls; }
    } catch (e) { /* private mode / file:// */ }
    return memStorage();
  }

  function load(storage) {
    var st = storage || defaultStorage();
    var raw = null;
    try { raw = st.getItem(KEY); } catch (e) { return defaults(); }
    if (!raw) return defaults();
    var obj;
    try { obj = JSON.parse(raw); } catch (e) { return defaults(); }
    var v = validate(obj);
    return v || defaults();   // corrupt schema -> clean defaults, never a crash
  }
  function save(obj, storage) {
    var st = storage || defaultStorage();
    try { st.setItem(KEY, JSON.stringify(obj)); return true; } catch (e) { return false; }
  }
  function clear(storage) {
    try { (storage || defaultStorage()).removeItem(KEY); } catch (e) { /* ignore */ }
  }

  global.PadezhBasicSave = {
    KEY: KEY, VERSION: VERSION, LOG_MAX: LOG_MAX, BEST_MISTAKES_MAX: BEST_MISTAKES_MAX,
    defaults: defaults, validate: validate,
    load: load, save: save, clear: clear,
    _memStorage: memStorage
  };
})(typeof window !== "undefined" ? window : globalThis);