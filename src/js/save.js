/* MISHIMA-STORY: save system — `padezh.story.v1`.
 * Versioned, shape-validated localStorage schema, SEPARATE from `padezh.sr.v1`:
 * SR memory stays the engine's, story progress stays the story's (two stores,
 * one purpose each — the assessment-framing law).
 * Shape validation follows PI-FIX-2's lesson: a corrupt field degrades to its
 * default, never to NaN/undefined downstream. Version bump = migration path
 * (v1 is the only version so far; unknown versions fall back to defaults).
 * Node-testable: no DOM at load time; load/save take an optional storage shim
 * and fall back to an in-memory store when localStorage is absent (file://
 * private mode, headless tests). */
(function (global) {
  "use strict";

  var KEY = "padezh.story.v1";
  var VERSION = 1;
  var LOG_MAX = 60;   // journal archive of the father's event lines (bounded)

  // The vy/tu address ladder — the hidden approval meter. No visible meter
  // during play; the journal IS the meter.
  var LADDER = [
    { id: "ispymuemy", ru: "испытуемый", en: "the examinee", act: 1 },
    { id: "mazen",     ru: "Мазен",      en: "by name",       act: 2 },
    { id: "ty",        ru: "ты",         en: "tu — informal",  act: 3 }
  ];
  var LADDER_IDS = [];
  LADDER.forEach(function (r) { LADDER_IDS.push(r.id); });

  var DIFFICULTIES = ["easy", "medium", "hard"];
  var ENDINGS = ["priato", "eshio", "clean"];

  function defaults() {
    return {
      version: VERSION,
      started: false,          // the story has run at least once
      act: 1,                  // current act (1 = «Условие»)
      protocol: 1,             // current protocol №
      done: [],                // protocol numbers closed
      attempts: {},            // protocol № -> attempts (string keys in JSON)
      endings: [],             // "priato" | "eshio" | "clean"
      letters: [],             // collected note ids
      address: "ispymuemy",    // ladder position
      difficulty: null,        // "easy" | "medium" | "hard"
      tipsUsed: {},            // protocol № -> Masha's whisper tips shown
      flags: {},               // scene flags (the crack seen, the letter read…)
      log: []                  // journal archive: {t, sp, ru} — capped
    };
  }

  // ---- field sanitizers (PI-FIX-2 defense: every field degrades, never poisons) ----
  function numList(v) {
    if (!Array.isArray(v)) return [];
    var out = [];
    v.forEach(function (x) { if (typeof x === "number" && isFinite(x) && x >= 1) out.push(Math.floor(x)); });
    return out;
  }
  function strList(v) {
    if (!Array.isArray(v)) return [];
    var out = [];
    v.forEach(function (x) { if (typeof x === "string") out.push(x); });
    return out;
  }
  function idList(v, allowed) {
    if (!Array.isArray(v)) return [];
    var out = [];
    v.forEach(function (x) { if (typeof x === "string" && allowed.indexOf(x) >= 0 && out.indexOf(x) < 0) out.push(x); });
    return out;
  }
  function countMap(v) {
    var out = {};
    if (v && typeof v === "object" && !Array.isArray(v)) {
      Object.keys(v).forEach(function (k) {
        var n = v[k];
        if (typeof n === "number" && isFinite(n) && n >= 0) out[k] = Math.floor(n);
      });
    }
    return out;
  }
  function flagMap(v) {
    var out = {};
    if (v && typeof v === "object" && !Array.isArray(v)) {
      Object.keys(v).forEach(function (k) { out[k] = v[k]; });
    }
    return out;
  }
  function logList(v) {
    if (!Array.isArray(v)) return [];
    var out = [];
    v.forEach(function (r) {
      if (r && typeof r === "object" && typeof r.ru === "string") {
        out.push({ t: typeof r.t === "number" ? r.t : 0, sp: typeof r.sp === "string" ? r.sp : "", ru: r.ru });
      }
    });
    return out.slice(-LOG_MAX);
  }

  // Shape-validate a parsed object. Returns a clean save object, or null when
  // the object is unusable (unknown version, not an object) — caller decides
  // the fallback (defaults).
  function validate(obj) {
    if (!obj || typeof obj !== "object" || Array.isArray(obj)) return null;
    if (obj.version !== VERSION) return null;   // migration path: future versions branch here
    var d = defaults();
    d.started = obj.started === true;
    d.act = (typeof obj.act === "number" && isFinite(obj.act) && obj.act >= 1) ? Math.floor(obj.act) : 1;
    d.protocol = (typeof obj.protocol === "number" && isFinite(obj.protocol) && obj.protocol >= 1) ? Math.floor(obj.protocol) : 1;
    d.done = numList(obj.done);
    d.attempts = countMap(obj.attempts);
    d.endings = idList(obj.endings, ENDINGS);
    d.letters = strList(obj.letters);
    d.address = LADDER_IDS.indexOf(obj.address) >= 0 ? obj.address : "ispymuemy";
    d.difficulty = DIFFICULTIES.indexOf(obj.difficulty) >= 0 ? obj.difficulty : null;
    d.tipsUsed = countMap(obj.tipsUsed);
    d.flags = flagMap(obj.flags);
    d.log = logList(obj.log);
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

  global.PadezhStorySave = {
    KEY: KEY, VERSION: VERSION, LOG_MAX: LOG_MAX,
    LADDER: LADDER, LADDER_IDS: LADDER_IDS,
    DIFFICULTIES: DIFFICULTIES, ENDINGS: ENDINGS,
    defaults: defaults, validate: validate,
    load: load, save: save, clear: clear,
    _memStorage: memStorage
  };
})(typeof window !== "undefined" ? window : globalThis);