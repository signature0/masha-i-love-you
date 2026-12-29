/* MISHIMA-STORY: dialogue system — the DOM overlay (ADR-001 §2.1).
 * Name plate, text box with typewriter (prefers-reduced-motion aware), gloss
 * line, portrait slot (art/portraits/<id>.png when the orchestrator's assets
 * are dropped in; text-bust fallback otherwise — Cyrillic is ALWAYS real DOM
 * text, never baked into images), choices, stamps, letters, history log, skip.
 * Plus the non-blocking EVENT-LINE TICKER (#story-log): the father's log lines
 * during a live protocol — he watches, the game keeps running.
 *
 * MODAL KEYS: while the overlay is open a capture-phase keydown handler
 * swallows Space/arrows/P/R so the game underneath stays frozen and untouched
 * (the engine is paused anyway — this is belt and braces); focused BUTTONS
 * keep their own Enter/Space activation. Advance: click / Space / Enter;
 * a second press completes the typewriter before advancing.
 *
 * Story layer wires: onAdvance / onChoice / onSkip (set by story.js attach). */
(function (global) {
  "use strict";

  var els = {};
  var mounted = false;
  var open_ = false;
  var history = [];
  var art = {};            // path -> path (hit) | null (miss) | undefined (in flight)
  var typeTimer = null, fullText = "", typing = false;
  var reduceMq = null;
  var lastBeat = null;
  var logTimer = null;
  var LOG_MS = 2800;

  // story.js assigns these
  var api = {
    onAdvance: null,
    onChoice: null,
    onSkip: null
  };

  function $(id) { return document.getElementById(id); }
  function speakers() { return (global.PADEZH_SCENES_FLOW || {}).speakers || {}; }

  // ---------- art probing (orchestrator drops pixel assets into src/art/) ----------
  function artOf(path) { return art[path] || null; }
  function probe(path) {
    if (art[path] !== undefined) return;
    art[path] = undefined;   // in flight
    var im = new Image();
    im.onload = function () { art[path] = path; refreshArt(); };
    im.onerror = function () { art[path] = null; };
    im.src = path;
  }
  function warmArt(paths) { (paths || []).forEach(probe); }
  // A probe may resolve after its beat is already on screen — refresh the
  // current beat's background/portrait so the art swaps in without a re-advance.
  function refreshArt() {
    if (!lastBeat || !mounted) return;
    setBg(lastBeat.bg);
    var spk = speakers()[lastBeat.sp] || {};
    setPortrait(lastBeat.pt || spk.portrait, spk);
  }

  // ---------- background / portrait ----------
  function setBg(id) {
    if (!els.bg) return;
    var url = id ? artOf("art/bg/" + id + ".png") : null;
    els.bg.className = "story-bg" + (id ? " bg-" + id : "");
    els.bg.style.backgroundImage = url ? "url(" + url + ")" : "";
  }
  function setPortrait(pid, spk) {
    if (!els.portrait) return;
    var url = pid ? artOf("art/portraits/" + pid + ".png") : null;
    if (url) {
      els.img.src = url;
      els.img.hidden = false;
      els.bust.hidden = true;
      els.portrait.hidden = false;
      els.portrait.classList.remove("bust");
    } else if (pid && spk && spk.name) {
      // text-bust fallback: the speaker's initial in a framed card.
      els.img.hidden = true;
      els.bust.hidden = false;
      els.bust.textContent = spk.name.charAt(0);
      els.portrait.hidden = false;
      els.portrait.classList.add("bust");
    } else {
      els.portrait.hidden = true;
    }
  }

  // ---------- typewriter ----------
  function typeText(txt) {
    fullText = txt || "";
    if (typeTimer) { clearInterval(typeTimer); typeTimer = null; }
    if (reduceMq && reduceMq.matches) { els.text.textContent = fullText; typing = false; return; }
    typing = true;
    els.text.textContent = "";
    var i = 0;
    typeTimer = setInterval(function () {
      i += 2;
      els.text.textContent = fullText.slice(0, i);
      if (i >= fullText.length) { clearInterval(typeTimer); typeTimer = null; typing = false; }
    }, 16);
  }
  function completeTyping() {
    if (typeTimer) { clearInterval(typeTimer); typeTimer = null; }
    typing = false;
    els.text.textContent = fullText;
  }

  // ---------- beat rendering ----------
  function showBeat(b) {
    if (!mounted) mount();
    lastBeat = b;
    open_ = true;
    els.root.hidden = false;
    els.root.classList.add("open");
    setBg(b.bg);

    // ---- title card ----
    els.title.hidden = b.type !== "title";
    els.box.hidden = b.type === "title";
    if (b.type === "title") {
      els.titleBig.textContent = b.big || "";
      els.titleSub.textContent = b.sub || "";
      els.titleSubEn.textContent = b.subEn || "";
      els.next.hidden = true;
      history.push({ name: "", ru: b.big + (b.sub ? " · " + b.sub : ""), en: b.subEn || "" });
      return;
    }

    // ---- speaker plate + portrait ----
    var spk = speakers()[b.sp] || {};
    var isNarrator = !b.sp || b.sp === "narrator";
    setPortrait(b.pt || spk.portrait, spk);
    if (isNarrator) {
      els.plate.hidden = true;
      els.box.classList.add("narrator");
    } else {
      els.plate.hidden = false;
      els.plateName.textContent = spk.name || b.sp;
      els.plateEn.textContent = spk.en || "";
      els.box.classList.remove("narrator");
    }

    // ---- stamp ----
    els.stamp.hidden = b.type !== "stamp";
    if (b.type === "stamp") {
      els.stampWord.textContent = b.word || "";
      els.stampEn.textContent = b.en || "";
    }

    // ---- letter card ----
    els.letter.hidden = b.type !== "letter";
    if (b.type === "letter") {
      var L = ((global.PADEZH_SCENES_FLOW || {}).letters || {})[b.letter] || {};
      els.letterText.textContent = L.ru || "";
      els.letterEn.textContent = L.en || "";
      els.letterFrom.textContent = L.from ? "— " + L.from : "";
    }

    // ---- choices ----
    els.choices.hidden = b.type !== "choice";
    if (b.type === "choice") renderChoices(b);

    // ---- text + gloss ----
    var ru = b.ru || (b.type === "choice" && b.prompt ? b.prompt.ru : "");
    var en = b.en || (b.type === "choice" && b.prompt ? b.prompt.en : "");
    els.gloss.textContent = en || "";
    els.gloss.hidden = !en;
    typeText(ru);

    // ---- foot controls ----
    els.skipBtn.hidden = b.type === "choice";
    els.next.hidden = b.type === "choice";
    if (ru) history.push({ name: spk.name || "", ru: ru, en: en });
  }

  function renderChoices(b) {
    els.choices.innerHTML = "";
    var opts = b.options || [];
    opts.forEach(function (opt) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "story-choice";
      btn.appendChild(document.createTextNode(opt.ru || opt.id));
      if (opt.en) {
        var g = document.createElement("span");
        g.className = "gloss";
        g.textContent = opt.en;
        btn.appendChild(g);
      }
      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        if (api.onChoice) api.onChoice(opt);
      });
      els.choices.appendChild(btn);
    });
  }

  // ---------- advance / open / close ----------
  function advance() {
    if (typing) { completeTyping(); return; }
    if (api.onAdvance) api.onAdvance();
  }
  function open() {
    if (!mounted) mount();
    open_ = true;
    els.root.hidden = false;
    els.root.classList.add("open");
  }
  function close() {
    open_ = false;
    lastBeat = null;
    if (typeTimer) { clearInterval(typeTimer); typeTimer = null; }
    typing = false;
    els.hist.hidden = true;
    els.histBtn.setAttribute("aria-expanded", "false");
    els.root.hidden = true;
    els.root.classList.remove("open");
  }
  function isOpen() { return open_; }

  // ---------- history log ----------
  function toggleHistory() {
    var show = els.hist.hidden;
    if (show) {
      els.histList.innerHTML = "";
      history.forEach(function (h) {
        var li = document.createElement("li");
        if (h.name) {
          var sp = document.createElement("span");
          sp.className = "story-hist-sp";
          sp.textContent = h.name + ":";
          li.appendChild(sp);
          li.appendChild(document.createTextNode(" "));
        }
        li.appendChild(document.createTextNode(h.ru));
        if (h.en) {
          var g = document.createElement("span");
          g.className = "gloss";
          g.textContent = " " + h.en;
          li.appendChild(g);
        }
        els.histList.appendChild(li);
      });
    }
    els.hist.hidden = !show;
    els.histBtn.setAttribute("aria-expanded", String(show));
  }

  // ---------- event-line ticker (non-blocking; the board keeps running) ----------
  function logLine(line) {
    if (!mounted) mount();
    var elLog = els.log;
    elLog.innerHTML = "";
    var sp = document.createElement("span");
    sp.className = "story-log-sp";
    sp.textContent = (line.name || line.sp || "") + ":";
    elLog.appendChild(sp);
    elLog.appendChild(document.createTextNode(" " + line.ru));
    elLog.title = line.en || "";
    elLog.hidden = false;
    elLog.classList.remove("show");
    void elLog.offsetWidth;
    elLog.classList.add("show");
    if (logTimer) clearTimeout(logTimer);
    logTimer = setTimeout(function () {
      elLog.classList.remove("show");
      setTimeout(function () { elLog.hidden = true; }, 350);
    }, LOG_MS);
  }

  // ---------- mount ----------
  function mount() {
    if (mounted) return;
    mounted = true;
    els.root = $("story-overlay");
    els.bg = $("story-bg");
    els.portrait = $("story-portrait");
    els.bust = $("story-bust");
    els.img = $("story-img");
    els.title = $("story-title");
    els.titleBig = $("story-title-big");
    els.titleSub = $("story-title-sub");
    els.titleSubEn = $("story-title-suben");
    els.box = $("story-box");
    els.plate = $("story-plate");
    els.plateName = $("story-plate-name");
    els.plateEn = $("story-plate-en");
    els.text = $("story-text");
    els.gloss = $("story-gloss");
    els.stamp = $("story-stamp");
    els.stampWord = $("story-stamp-word");
    els.stampEn = $("story-stamp-en");
    els.letter = $("story-letter");
    els.letterText = $("story-letter-text");
    els.letterEn = $("story-letter-en");
    els.letterFrom = $("story-letter-from");
    els.choices = $("story-choices");
    els.histBtn = $("story-history-btn");
    els.skipBtn = $("story-skip");
    els.next = $("story-next");
    els.hist = $("story-history");
    els.histList = $("story-history-list");
    els.log = $("story-log");
    reduceMq = window.matchMedia("(prefers-reduced-motion: reduce)");

    // click anywhere on the overlay advances (choices/foot buttons/history stop propagation)
    els.root.addEventListener("click", function (e) {
      var t = e.target;
      if (t.closest && t.closest("#story-choices button, #story-foot button, #story-history")) return;
      advance();
    });
    els.histBtn.addEventListener("click", function (e) { e.stopPropagation(); toggleHistory(); });
    els.skipBtn.addEventListener("click", function (e) { e.stopPropagation(); if (api.onSkip) api.onSkip(); });

    // modal keys: capture phase beats the game's bubble-phase document handlers
    document.addEventListener("keydown", function (e) {
      if (!open_) return;
      var tag = e.target && e.target.tagName;
      if (tag === "BUTTON") return;   // a focused button keeps its own activation
      if (e.key === " " || e.key === "Enter") { e.preventDefault(); e.stopPropagation(); advance(); return; }
      e.preventDefault();             // the dialogue is modal: arrows/P/R never reach the board
      e.stopPropagation();
    }, true);
  }

  api.mount = mount;
  api.showBeat = showBeat;
  api.advance = advance;
  api.open = open;
  api.close = close;
  api.isOpen = isOpen;
  api.logLine = logLine;
  api.warmArt = warmArt;
  api.artOf = artOf;
  api._history = function () { return history; };

  global.PadezhDialogue = api;
})(typeof window !== "undefined" ? window : globalThis);