/* MISHIMA-STORY: story engine — a data-driven scene runner mounted AROUND
 * PadezhEngine (ADR-001: keep + extend). Two layers in one file:
 *
 *   create(opts)  — the PURE core: scene graph walking (beats, speaker, bg,
 *                  portraits, cond branches, choices, stamps, letters), the
 *                  protocol state machine (open scene -> live board -> verdict
 *                  branch), event-keyed dialogue (the father is the event-bus
 *                  audience), difficulty application (easy/medium/hard ->
 *                  chill/purist/hard + hints), journal state. No DOM at all —
 *                  tests/story-test.mjs drives it headless.
 *
 *   attach(game)  — the browser glue: dialogue overlay wiring, HUD buttons
 *                  (ИСТОРИЯ replay / ЖУРНАЛ), pause bookkeeping, art probing.
 *
 * THE SEAM (ADR-001 §6): game.js drains state.events every frame, so the story
 * layer subscribes via PadezhEngine.onEvent (the subscriber list, not the
 * queue). restartInto() wipes _subs — so the story layer owns the restart path:
 * game.js's doRestart notifies via PadezhStory.onRestart() and the runner
 * RE-SUBSCRIBES (zero engine coupling; the one-line consumeEvents hook is the
 * documented fallback). `rotate` is ignored — the subscriber filters by name.
 *
 * HOST INTERFACE (injected; the browser glue / test stubs implement it):
 *   getState()            -> engine state (via PadezhGame.getState, PI-FIX-9)
 *   pauseUI(on)           -> pause/resume the board during dialogue
 *   restartUI()           -> doRestart (gameover ЗАНОВО / verdict retry)
 *   setMode(m)            -> engine mode + persistence + HUD label
 *   setHints(on)          -> hints toggle (learn pause length follows)
 *   dialogue              -> { showBeat, close, logLine, isOpen } (dialogue.js)
 *   toast(text)           -> optional one-shot toast
 */
(function (global) {
  "use strict";

  // ==================== PURE CORE ====================

  function create(opts) {
    var E = opts.E;
    var scenes = opts.scenes || {};
    var flowData = opts.flow || {};
    var save = opts.saveObj;
    var persist = opts.persist || function () {};
    var host = opts.host || {};
    var ladder = opts.ladder || [];
    var ladderIds = ladder.map(function (r) { return r.id; });
    var difficulties = opts.difficulties || ["easy", "medium", "hard"];

    var phase = "idle";        // idle | scene | protocol | play
    var fi = 0;                // flow index
    var sceneId = null, beats = [], bi = -1, cur = null;
    var sceneAfter = null;     // callback on scene end (verdicts, protocol handoff)
    var protocolNum = null, pcfg = null;
    var verdictKind = null;    // "pass" | "interrupt"
    var offSub = null;         // onEvent unsubscribe fn
    var pausedByStory = false;
    var counters = null;       // per-protocol line throttles

    function resetCounters() { counters = { lines: {}, cooldowns: {}, once: {} }; }
    resetCounters();

    function saveNow() { persist(save); }
    function st() { return host.getState ? host.getState() : null; }

    // ---- difficulty: Easy = chill + hints forced on; Medium = purist;
    //      Hard = purist speed x1.35, near-miss 0.75, pile 6, hints off. ----
    function applyDifficulty(d) {
      if (difficulties.indexOf(d) < 0) return;
      save.difficulty = d;
      var mode = d === "easy" ? "chill" : d === "hard" ? "hard" : "purist";
      if (host.setMode) host.setMode(mode);
      if (d === "easy" && host.setHints) host.setHints(true);
      else if (d === "hard" && host.setHints) host.setHints(false);
      saveNow();
    }

    // ---- pause bookkeeping: pause ONLY if the board is running; resume ONLY
    //      if the story paused it (the first-run intro may hold the pause). ----
    function storyPause() {
      var s = st();
      if (s && s.status === "running" && !pausedByStory) { pausedByStory = true; host.pauseUI(true); }
    }
    function storyResume() {
      if (pausedByStory) { pausedByStory = false; host.pauseUI(false); return; }
      // The story didn't pause it, but resume may still be owed: the session
      // snapshot (PI-FIX-2) can restore `status: paused` from the previous page,
      // so a title card sits over a frozen board and the protocol goes live
      // underneath. The one legitimate holder of the pause at this point is the
      // first-run intro gate («ИГРАТЬ» resumes it — leave that alone); any other
      // pause would stick the game frozen, so force the board back live.
      if (host.introVisible && host.introVisible()) return;
      host.pauseUI(false);
    }

    // ---- beats ----
    function condOk(b) {
      var c = b.cond;
      if (!c) return true;
      if (typeof c === "function") return !!c(save.flags);
      if (typeof c === "string") return !!save.flags[c];
      if (typeof c === "object") {
        var v = save.flags[c.flag];
        if (Object.prototype.hasOwnProperty.call(c, "eq")) return v === c.eq;
        if (c.not) return !v;
        return !!v;
      }
      return true;
    }
    function countTip() {
      var key = String(save.protocol || 1);
      save.tipsUsed[key] = (save.tipsUsed[key] || 0) + 1;
    }
    function collectLetter(id) {
      if (id && save.letters.indexOf(id) < 0) {
        save.letters.push(id);
        save.flags[id] = true;   // the flag view — cond branches read flags, not letters
      }
    }
    function applySet(setObj) {
      Object.keys(setObj).forEach(function (k) {
        var v = setObj[k];
        if (k === "difficulty") { applyDifficulty(v); return; }
        if (k === "address") {
          if (ladderIds.indexOf(v) >= 0) save.address = v;
          return;
        }
        save.flags[k] = v;
      });
    }
    // A beat's side effects (set / tip / letter). Skip applies them too — the
    // beat "happened" in story state even when fast-forwarded (the address
    // record and the letter collectible must not depend on reading speed).
    function prepare(b) {
      if (b.set) applySet(b.set);
      if (b.tip) countTip();
      if (b.letter) collectLetter(b.letter);
      saveNow();
    }

    function nextBeat() {
      while (bi + 1 < beats.length) {
        bi++;
        var b = beats[bi];
        if (!condOk(b)) continue;
        prepare(b);
        cur = b;
        host.dialogue.showBeat(b);
        return;
      }
      endScene();
    }

    function endScene() {
      var cb = sceneAfter;
      sceneAfter = null;
      cur = null;
      host.dialogue.close();
      if (cb) { cb(); return; }
      nextFlow();
    }

    function runScene(id, after) {
      var sc = scenes[id];
      if (!sc) { if (after) after(); else nextFlow(); return; }
      phase = "scene";
      sceneId = id;
      beats = sc.beats || [];
      bi = -1;
      cur = null;
      sceneAfter = after || null;
      storyPause();
      host.dialogue.open();
      nextBeat();
    }

    // ---- flow ----
    function nextFlow() {
      var entry = (flowData.flow || [])[fi++];
      if (entry == null) { finishStory(); return; }
      if (typeof entry === "number") { beginProtocol(entry); return; }
      runScene(entry);
    }

    function start() {
      save.started = true;
      fi = 0;
      verdictKind = null;
      resetCounters();
      saveNow();
      nextFlow();
    }

    function finishStory() {
      // A replay that ended with the protocol still open returns to the live
      // board instead of dropping into free play.
      if (save.flags.protocolActive && protocolNum != null && save.done.indexOf(protocolNum) < 0) {
        liveProtocol();
        return;
      }
      phase = "play";
      storyResume();
      save.flags.sliceDone = true;   // slice complete: a later reload goes to free play, not the title card
      saveNow();
    }

    // ---- protocol state machine ----
    function beginProtocol(n) {
      protocolNum = n;
      pcfg = (flowData.protocols || {})[String(n)];
      if (!pcfg) { nextFlow(); return; }
      save.protocol = n;
      save.attempts[String(n)] = (save.attempts[String(n)] || 0) + 1;
      save.flags.protocolActive = true;
      resetCounters();
      saveNow();
      runScene(pcfg.open, liveProtocol);   // open scene first, then the board goes live
    }

    function liveProtocol() {
      phase = "protocol";
      storyResume();                        // the board runs again; the story listens
      var s = st();
      if (s && !offSub) offSub = E.onEvent(s, onEvent);
      saveNow();
    }

    function resubscribe() {
      if (offSub) { offSub(); offSub = null; }
      var s = st();
      if (s) offSub = E.onEvent(s, onEvent);
    }

    function endProtocol(kind) {
      verdictKind = kind;
      if (offSub) { offSub(); offSub = null; }
      save.flags.protocolActive = kind !== "pass";   // interrupt: the protocol stays open
      if (kind === "pass") {
        if (save.done.indexOf(protocolNum) < 0) save.done.push(protocolNum);
        if (pcfg && pcfg.letter) collectLetter(pcfg.letter);
        save.flags["protocol" + protocolNum + "Done"] = true;
      }
      saveNow();
      storyPause();
      if (kind === "pass") runScene(pcfg.verdictPass, afterPass);
      else runScene(pcfg.verdictInterrupt, afterInterrupt);
    }

    function afterPass() {
      if (pcfg && pcfg.after) runScene(pcfg.after, finishStory);
      else finishStory();
    }

    function afterInterrupt() {
      // The player retries: the engine restarts (SR memory intact — his retest
      // schedule IS the spaced repetition), the hook re-subscribes, back live.
      phase = "protocol";
      host.restartUI();
    }

    // ---- event-keyed dialogue (the father is the event-bus audience) ----
    function maybeLine(key, e) {
      if (phase !== "protocol") return;
      var L = (flowData.eventLines || {})[key];
      if (!L) return;
      if (L.when === "froze" && !(e && e.froze)) return;
      if (L.once) {
        if (counters.once[key]) return;
        counters.once[key] = true;
      }
      if (L.every) {
        counters.lines[key] = (counters.lines[key] || 0) + 1;
        if (counters.lines[key] % L.every !== 0) return;
      }
      var now = Date.now();
      if (L.cooldown && now - (counters.cooldowns[key] || 0) < L.cooldown * 1000) return;
      counters.cooldowns[key] = now;
      var spk = (flowData.speakers || {})[L.sp] || {};
      var line = { sp: L.sp, name: spk.name || "", ru: L.ru, en: L.en, ev: key };
      host.dialogue.logLine(line);
      // journal archive — the deviation log in the father's voice (bounded).
      save.log.push({ t: now, sp: line.sp, ru: line.ru });
      if (save.log.length > 60) save.log = save.log.slice(-60);
      saveNow();
    }

    function onEvent(e) {
      if (phase !== "protocol") return;
      var s = st();
      if (!s) return;
      if (e.ev === "answerCorrect") {
        if (pcfg && s.clears >= pcfg.target.clears) { endProtocol("pass"); return; }
        maybeLine("answerCorrect", e);
      } else if (e.ev === "answerWrong") {
        maybeLine("wrongFirst", e);
        maybeLine("answerWrong", e);
      } else if (e.ev === "gameOver") {
        endProtocol("interrupt");
      } else {
        maybeLine(e.ev, e);   // mistakeCleared, rowCleared, streakFrozen, levelUp, (restart)
      }
    }

    // ---- restart hook (game.js doRestart notifies; _subs were wiped) ----
    function onRestart() {
      if (phase === "protocol") {
        resubscribe();
        resetCounters();          // a fresh sitting: the restart line fires again
        maybeLine("restart");
      } else if (host.dialogue && host.dialogue.isOpen && host.dialogue.isOpen()) {
        storyPause();             // a restart mid-dialogue: re-pause behind the overlay
      }
    }

    // ---- dialogue drive ----
    function advance() {
      if (phase !== "scene") return;
      if (cur && cur.type === "choice") return;   // a choice waits for an option
      nextBeat();
    }
    function choose(opt) {
      if (phase !== "scene" || !cur || cur.type !== "choice") return;
      if (opt && opt.set) applySet(opt.set);
      nextBeat();
    }
    function skip() {
      if (phase !== "scene") return;
      // Fast-forward to the next CHOICE beat (choices can't be skipped) or the
      // scene end. Skipped beats still apply their state (see prepare).
      while (bi + 1 < beats.length) {
        bi++;
        var b = beats[bi];
        if (!condOk(b)) continue;
        prepare(b);
        if (b.type === "choice") { cur = b; host.dialogue.showBeat(b); return; }
      }
      endScene();
    }

    // ---- replay (HUD button) / resume (reload mid-protocol) ----
    function replay() {
      if (offSub) { offSub(); offSub = null; }
      verdictKind = null;
      resetCounters();
      storyPause();
      host.dialogue.open();
      fi = 0;
      nextFlow();
    }

    function resumeProtocol() {
      protocolNum = save.protocol || 1;
      pcfg = (flowData.protocols || {})[String(protocolNum)];
      if (!pcfg) { phase = "play"; return; }
      resetCounters();
      liveProtocol();
    }

    // ---- journal ----
    function journalData() {
      var s = st();
      var protos = [];
      Object.keys(flowData.protocols || {}).forEach(function (k) {
        var p = flowData.protocols[k];
        var n = p.num;
        var status = save.done.indexOf(n) >= 0 ? "done"
          : (save.flags.protocolActive && protocolNum === n ? "active" : "open");
        protos.push({
          num: n, title: p.title, titleEn: p.titleEn, act: p.act, status: status,
          attempts: save.attempts[String(n)] || 0,
          tips: save.tipsUsed[String(n)] || 0,
          target: p.target ? p.target.clears : null
        });
      });
      protos.sort(function (a, b) { return a.num - b.num; });
      var ladderView = ladder.map(function (r) {
        return { id: r.id, ru: r.ru, en: r.en, act: r.act, current: r.id === save.address };
      });
      var letters = save.letters.map(function (id) {
        var L = (flowData.letters || {})[id] || {};
        return { id: id, from: L.from || "", ru: L.ru || "", en: L.en || "" };
      });
      var endings = (flowData.endings || []).map(function (e) {
        return { id: e.id, ru: e.ru, en: e.en, seen: save.endings.indexOf(e.id) >= 0 };
      });
      return {
        difficulty: save.difficulty,
        address: { current: save.address, ladder: ladderView },
        protocols: protos,
        letters: letters,
        endings: endings,
        live: s ? { score: s.score, clears: s.clears, streak: s.streak, bestStreak: s.bestStreak, mode: s.mode } : null,
        log: (save.log || []).slice(-14)
      };
    }

    // Boot decision (pure + headless-testable):
    //   "resume" — reload mid-protocol: re-attach the live protocol;
    //   "start"  — slice not complete (first run, or a reload mid-story): title card;
    //   "free"   — slice complete: free play; the ИСТОРИЯ button still replays.
    function bootAction() {
      if (save.flags.protocolActive && save.done.indexOf(save.protocol) < 0) return "resume";
      if (!save.flags.sliceDone) return "start";
      return "free";
    }

    return {
      start: start, advance: advance, choose: choose, skip: skip,
      replay: replay, resumeProtocol: resumeProtocol, onRestart: onRestart,
      journalData: journalData, applyDifficulty: applyDifficulty,
      bootAction: bootAction,
      getPhase: function () { return phase; },
      getScene: function () { return sceneId; },
      getCur: function () { return cur; },
      _debug: function () {
        return { phase: phase, sceneId: sceneId, bi: bi, protocolNum: protocolNum, verdictKind: verdictKind, pausedByStory: pausedByStory, counters: counters, fi: fi };
      }
    };
  }

  // ==================== BROWSER GLUE ====================

  var attached = false;
  var runner = null;
  var game = null;
  var els = {};
  var journalPaused = false;

  function $(id) { return document.getElementById(id); }

  function mountDom() {
    els.storyBtn = $("story-toggle");
    els.journalBtn = $("journal-toggle");
    els.journal = $("journal");
    els.journalBody = $("journal-body");
    els.journalClose = $("journal-close");
    els.toast = $("toast");
  }

  function toast(text) {
    if (!els.toast) return;
    els.toast.textContent = text;
    els.toast.hidden = false;
    setTimeout(function () { els.toast.hidden = true; }, 2400);
  }

  // ---- journal rendering (reuses the hist/votd card patterns) ----
  function el(tag, cls, text) {
    var d = document.createElement(tag);
    if (cls) d.className = cls;
    if (text != null) d.textContent = text;
    return d;
  }
  function section(title, gloss) {
    var sec = el("div", "jr-section");
    var h = el("p", "jr-title");
    h.appendChild(document.createTextNode(title));
    if (gloss) h.appendChild(el("span", "gloss", gloss));
    sec.appendChild(h);
    return sec;
  }
  function chip(label, val, cls) {
    return el("span", "jr-chip" + (cls ? " " + cls : ""), label + ": " + val);
  }
  function modeLabel(m) { return m === "chill" ? "CHILL" : m === "hard" ? "HARD" : "PURIST"; }
  function statusStamp(st) {
    return st === "done" ? "ПРИНЯТ" : st === "active" ? "АКТИВЕН" : "ОТКРЫТ";
  }

  function renderJournal(d) {
    els.journalBody.innerHTML = "";
    // live summary
    var secLive = section("СВОДКА", "live");
    if (d.live) {
      secLive.appendChild(chip("СЧЁТ", d.live.score));
      secLive.appendChild(chip("ВЕРНО", d.live.clears));
      secLive.appendChild(chip("СЕРИЯ", d.live.streak));
      secLive.appendChild(chip("ЛУЧШАЯ", d.live.bestStreak));
      secLive.appendChild(chip("РЕЖИМ", modeLabel(d.live.mode)));
      secLive.appendChild(chip("СЛОЖНОСТЬ", d.difficulty ? d.difficulty.toUpperCase() : "—"));
    } else {
      secLive.appendChild(el("p", "jr-empty", "Терминал ещё не запущен."));
    }
    els.journalBody.appendChild(secLive);
    // protocols
    var secP = section("ПРОТОКОЛЫ", "protocols");
    d.protocols.forEach(function (p) {
      var row = el("div", "jr-proto");
      var head = el("p", "jr-proto-head");
      head.appendChild(el("b", null, "ПРОТОКОЛ №" + p.num));
      head.appendChild(el("span", null, " · " + p.title));
      head.appendChild(el("span", "gloss", " " + p.titleEn));
      head.appendChild(el("span", "jr-stamp" + (p.status === "done" ? " ok" : ""), statusStamp(p.status)));
      row.appendChild(head);
      var meta = [];
      meta.push("цель: " + (p.target != null ? p.target + " верных" : "—"));
      meta.push("попыток: " + p.attempts);
      meta.push("подсказок: " + p.tips);
      row.appendChild(el("p", "jr-proto-meta", meta.join(" · ")));
      secP.appendChild(row);
    });
    els.journalBody.appendChild(secP);
    // address record — the journal IS the vy/tu meter
    var secA = section("АДРЕСНАЯ ЗАПИСЬ", "the address record");
    d.address.ladder.forEach(function (r) {
      var row = el("div", "jr-addr" + (r.current ? " current" : ""));
      row.appendChild(el("span", "jr-addr-mark", r.current ? "●" : "○"));
      row.appendChild(el("span", "jr-addr-ru", r.ru));
      row.appendChild(el("span", "gloss", r.en + (r.current ? " — сейчас" : " · акт " + r.act)));
      secA.appendChild(row);
    });
    secA.appendChild(el("p", "jr-note", "Метр не показывается во время игры. Журнал — и есть метр."));
    els.journalBody.appendChild(secA);
    // letters
    var secL = section("ПИСЬМА", "letters");
    if (!d.letters.length) secL.appendChild(el("p", "jr-empty", "Писем пока нет. Маша напишет после протокола."));
    d.letters.forEach(function (L) {
      var card = el("div", "jr-letter");
      card.appendChild(el("p", "jr-letter-ru", L.ru));
      card.appendChild(el("p", "gloss", L.en));
      if (L.from) card.appendChild(el("p", "jr-letter-from", "— " + L.from));
      secL.appendChild(card);
    });
    els.journalBody.appendChild(secL);
    // endings
    var secE = section("КОНЦОВКИ", "endings");
    d.endings.forEach(function (e) {
      var row = el("div", "jr-ending" + (e.seen ? " seen" : ""));
      row.appendChild(el("span", null, e.seen ? "★ " : "☆ "));
      row.appendChild(el("b", null, e.ru));
      row.appendChild(el("span", "gloss", " " + e.en));
      secE.appendChild(row);
    });
    els.journalBody.appendChild(secE);
    // deviation log — the father's event lines, archived
    var secD = section("ЖУРНАЛ ОТКЛОНЕНИЙ", "deviation log");
    if (!d.log.length) secD.appendChild(el("p", "jr-empty", "Записей нет. Отец ещё не смотрел."));
    d.log.forEach(function (r) {
      var spk = (global.PADEZH_SCENES_FLOW.speakers || {})[r.sp] || {};
      var line = el("p", "jr-log-line");
      line.appendChild(el("span", "jr-log-sp", (spk.name || r.sp || "?") + ":"));
      line.appendChild(document.createTextNode(" " + r.ru));
      secD.appendChild(line);
    });
    els.journalBody.appendChild(secD);
    // MISHIMA-BASIC: journal tabs — the basic layer wraps the sections above in
    // the tab strip (ЖУРНАЛ / БАННЕРЫ / ЗАНЕСЕНО) when it is loaded. A seam,
    // not surgery: story.js appends, basic-ui.js restructures once per open.
    if (global.PadezhBasicJournal) global.PadezhBasicJournal.render(els.journalBody);
  }

  function openJournal() {
    if (!runner) return;
    renderJournal(runner.journalData());
    els.journal.hidden = false;
    var s = game.getState();
    if (s && s.status === "running" && !journalPaused) { journalPaused = true; game._storyPause(true); }
    if (els.journalClose) els.journalClose.focus();
  }
  function closeJournal() {
    if (els.journal.hidden) return;
    els.journal.hidden = true;
    if (journalPaused) { journalPaused = false; game._storyPause(false); }
  }

  // ---- art probing: orchestrator drops pixel assets into src/art/ ----
  function probeArt() {
    var dlg = global.PadezhDialogue;
    if (!dlg || !dlg.warmArt) return;
    var spk = (global.PADEZH_SCENES_FLOW || {}).speakers || {};
    var portraits = {}, bgs = {};
    Object.keys(spk).forEach(function (k) { if (spk[k].portrait) portraits[spk[k].portrait] = 1; });
    Object.keys(global.PADEZH_SCENES.scenes).forEach(function (sid) {
      (global.PADEZH_SCENES.scenes[sid].beats || []).forEach(function (b) {
        if (b.pt) portraits[b.pt] = 1;
        if (b.bg) bgs[b.bg] = 1;
      });
    });
    var paths = [];
    Object.keys(portraits).forEach(function (id) { paths.push("art/portraits/" + id + ".png"); });
    Object.keys(bgs).forEach(function (id) { paths.push("art/bg/" + id + ".png"); });
    dlg.warmArt(paths);
  }

  function attach(g) {
    if (attached) return;
    attached = true;
    game = g;
    mountDom();
    var dlg = global.PadezhDialogue;
    if (dlg && dlg.mount) dlg.mount();

    var saveObj = global.PadezhStorySave.load();
    var host = {
      getState: function () { return game.getState(); },
      pauseUI: function (on) { game._storyPause(on); },
      restartUI: function () { game._storyRestart(); },
      introVisible: function () { var i = document.getElementById("intro"); return !!i && !i.hidden; },
      setMode: function (m) { game._setMode(m); },
      setHints: function (on) { game._setHints(on); },
      dialogue: dlg,
      toast: toast
    };
    runner = create({
      E: global.PadezhEngine,
      scenes: global.PADEZH_SCENES.scenes,
      flow: global.PADEZH_SCENES_FLOW,
      saveObj: saveObj,
      persist: function (o) { global.PadezhStorySave.save(o); },
      host: host,
      ladder: global.PadezhStorySave.LADDER,
      difficulties: global.PadezhStorySave.DIFFICULTIES
    });

    if (dlg) {
      dlg.onAdvance = function () { runner.advance(); };
      dlg.onChoice = function (opt) { runner.choose(opt); };
      dlg.onSkip = function () { runner.skip(); };
    }
    if (els.storyBtn) els.storyBtn.addEventListener("click", function () { runner.replay(); });
    if (els.journalBtn) els.journalBtn.addEventListener("click", function () {
      if (els.journal.hidden) openJournal(); else closeJournal();
    });
    if (els.journalClose) els.journalClose.addEventListener("click", closeJournal);
    // the journal is modal: Escape closes, everything else is swallowed
    // (capture phase on document — the dialogue's own capture handler runs
    //  first but only acts while IT is open; both guards check their own overlay).
    document.addEventListener("keydown", function (e) {
      if (els.journal.hidden) return;
      e.preventDefault();
      e.stopPropagation();
      if (e.key === "Escape") closeJournal();
    }, true);

    probeArt();

    // boot decision: mid-protocol reload -> re-attach the live protocol;
    // slice not complete -> title card; otherwise free play (ИСТОРИЯ replays).
    var boot = runner.bootAction();
    if (boot === "resume") runner.resumeProtocol();
    else if (boot === "start") runner.start();
  }

  global.PadezhStory = {
    create: create,
    attach: attach,
    onRestart: function () { if (runner) runner.onRestart(); },
    _runner: function () { return runner; },
    _journal: { open: openJournal, close: closeJournal }
  };
})(typeof window !== "undefined" ? window : globalThis);