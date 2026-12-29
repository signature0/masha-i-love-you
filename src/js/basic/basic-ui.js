/* MISHIMA-BASIC: browser glue — the hub, the play shell, the journal seam.
 * Mounts AROUND the verified core (the ADR-001 story-layer pattern): the
 * board is paused via PadezhGame._storyPause, the mini-games own their own
 * canvas + rAF, engine.js is never touched. Save: padezh.basic.v1.
 *
 * Views: hub (stacked banner cards — flat vivid blocks + DOM title + star
 * sockets) -> play (story card -> run -> clear card with the «СДЕЛАНО» stamp).
 * Journal: the seam at the end of story.js renderJournal() hands the journal
 * body here; two new tabs — БАННЕРЫ (star board + word gallery + Masha's
 * letters) and ЗАНЕСЕНО (the father's log: achievements + log lines). */
(function () {
  "use strict";
  var D = window.PADEZH_BASIC;
  var C = window.PadezhBasicCore;
  var SV = window.PadezhBasicSave;
  var W = 960, H = 540;

  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) {
    var d = document.createElement(tag);
    if (cls) d.className = cls;
    if (text != null) d.textContent = text;
    return d;
  }

  var els = {};
  var save = null;
  var view = null;                 // null | "hub" | "play"
  var pausedByBasic = false;
  var play = null;                 // { def, run, id, game, st, assets, phase, teaBreak, collected }
  var held = { left: false, right: false };
  var flapReq = false;
  var cutReq = null;
  var rafId = 0, lastTs = 0;
  var ctx = null;

  // ---------- audio (the same synth bus pattern as game.js — no files) ----------
  var audioCtx = null;
  function tone(freq, start, dur, type, vol) {
    if (!audioCtx) return;
    var t0 = audioCtx.currentTime + start;
    var osc = audioCtx.createOscillator();
    var g = audioCtx.createGain();
    osc.type = type || "square";
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(vol == null ? 0.12 : vol, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(g); g.connect(audioCtx.destination);
    osc.start(t0); osc.stop(t0 + dur + 0.02);
  }
  var SFX = {
    spawn:    function () { tone(660, 0, 0.05, "square", 0.05); },
    round:    function () { tone(587, 0, 0.05, "square", 0.05); },
    correct:  function () { [523, 659, 784].forEach(function (f, i) { tone(f, i * 0.07, 0.09, "square"); }); },
    wrong:    function () { tone(220, 0, 0.16, "sawtooth", 0.09); tone(165, 0.08, 0.16, "sawtooth", 0.09); },
    ground:   function () { tone(140, 0, 0.12, "sawtooth", 0.08); },
    cut:      function () { tone(1250, 0, 0.03, "square", 0.07); tone(920, 0.035, 0.045, "square", 0.06); },
    flap:     function () { tone(500, 0, 0.04, "triangle", 0.05); },
    gateHit:  function () { tone(185, 0, 0.12, "sawtooth", 0.09); },
    sitting:  function () { [523, 784].forEach(function (f, i) { tone(f, i * 0.09, 0.1, "square"); }); },
    star:     function () { [784, 988, 1318].forEach(function (f, i) { tone(f, i * 0.09, 0.12, "triangle", 0.09); }); },
    stamp:    function () { tone(130, 0, 0.1, "square", 0.13); tone(98, 0.06, 0.14, "square", 0.1); },
    tea:      function () { [392, 523].forEach(function (f, i) { tone(f, i * 0.12, 0.14, "triangle", 0.08); }); },
    ach:      function () { [659, 880, 1046, 1318].forEach(function (f, i) { tone(f, i * 0.08, 0.1, "triangle", 0.08); }); }
  };
  function soundOn() { try { return localStorage.getItem("padezh.sound.v1") === "1"; } catch (e) { return false; } }
  function sfx(name) {
    if (!soundOn() || !SFX[name]) return;
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    SFX[name]();
  }

  // ---------- voice (gated by the SAME keys as game.js: 🔊 + 🗣) ----------
  function voiceOn() { try { return localStorage.getItem("padezh.voice.v1") === "1"; } catch (e) { return false; } }
  function speak(text) {
    if (text && soundOn() && voiceOn() && window.PadezhTTS) window.PadezhTTS.speak(text);
  }

  // ---------- art cache ----------
  var imgCache = {};
  function img(path) {
    if (!imgCache[path]) { var i = new Image(); i.src = path; imgCache[path] = i; }
    return imgCache[path];
  }
  function bustFor(def) {
    if (def.bust === "masha") return "art/portraits/masha.png";
    if (def.bust === "father") return "art/portraits/father.png";
    if (def.bust === "dedushka") return "art/basic/dedushka-bust.png";
    return null;
  }
  function iconsFor(def) {
    var map = {};
    if (def.id === "b03") D.PRODUCE.forEach(function (p) { map[p.icon] = img("art/basic/" + p.icon + ".png"); });
    if (def.id === "b04") D.ANIMALS.forEach(function (a) { map[a.icon] = img("art/basic/" + a.icon + ".png"); });
    return map;
  }

  // ---------- toast (the same #toast element game.js owns) ----------
  function toast(text) {
    var t = els.toast;
    if (!t) return;
    t.textContent = text; t.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.hidden = true; }, 2400);
  }

  // ---------- board pause (the story-layer pattern) ----------
  function pauseBoard(on) {
    var g = window.PadezhGame;
    if (!g || !g.getState || !g.getState()) return;
    if (on && !pausedByBasic) { pausedByBasic = true; g._storyPause(true); }
    else if (!on && pausedByBasic) { pausedByBasic = false; g._storyPause(false); }
  }

  // ================= HUB =================
  function starsHtml(n) {
    var s = "";
    for (var i = 0; i < 3; i++) s += i < n ? "★" : "☆";
    return s;
  }

  function renderHub() {
    var body = els.hubBody;
    body.innerHTML = "";
    // header chips
    var clearedN = 0, stars = 0;
    D.BANNERS.forEach(function (b) {
      var r = save.banners[b.id];
      if (r) { clearedN += r.clears > 0 ? 1 : 0; stars += r.stars; }
    });
    var chips = el("div", "bh-chips");
    chips.appendChild(el("span", "bh-chip", "★ " + save.starsTotal));
    chips.appendChild(el("span", "bh-chip", "баннеров: " + clearedN + "/" + D.BANNERS.filter(function (b) { return b.wave === 1; }).length));
    body.appendChild(chips);

    D.ROWS.forEach(function (row) {
      var rowBanners = D.BANNERS.filter(function (b) { return b.row === row.id; });
      if (!rowBanners.length) return;
      var pl = el("div", "bh-plank");
      pl.appendChild(el("span", "bh-plank-name", row.name));
      pl.appendChild(el("span", "gloss", row.en));
      if (!C.rowUnlocked(save, row)) {
        pl.appendChild(el("span", "bh-plank-gate", "🔒 нужно " + row.gate + " звёзд"));
      }
      body.appendChild(pl);

      rowBanners.forEach(function (def) {
        var bs = C.bannerState(save, def);
        var card = el("button", "bh-card" +
          (bs.mastered ? " mastered" : "") +
          (bs.cleared && !bs.mastered ? " cleared" : "") +
          (!bs.unlocked && !bs.soon ? " locked" : "") +
          (bs.soon ? " soon" : ""));
        card.type = "button";
        card.style.setProperty("--bc", def.color);
        card.dataset.banner = def.id;
        // thumbnail: the painted scene (wave 1) or a flat initial block (stubs)
        var thumb = el("span", "bh-thumb");
        if (def.bg) {
          var im = img("art/basic/bg-" + def.bg + ".png");
          im.alt = "";
          thumb.appendChild(im);
        } else {
          thumb.classList.add("bh-thumb-empty");
          thumb.textContent = "Б" + String(def.n).padStart(2, "0");
        }
        card.appendChild(thumb);
        var txt = el("span", "bh-text");
        txt.appendChild(el("span", "bh-title", def.title));
        txt.appendChild(el("span", "bh-gloss", def.en));
        var stw = el("span", "bh-stars");
        stw.textContent = starsHtml(bs.stars);
        txt.appendChild(stw);
        card.appendChild(txt);
        var stateEl = el("span", "bh-state");
        if (bs.mastered) stateEl.appendChild(el("span", "bh-stamp", "СДЕЛАНО"));
        else if (bs.cleared) stateEl.appendChild(el("span", "bh-stamp", "СДЕЛАНО"));
        else if (bs.soon) stateEl.appendChild(el("span", "bh-seal", "✦ СКОРО · ВОЛНА " + def.wave));
        else if (!bs.unlocked) stateEl.appendChild(el("span", "bh-lock", "🔒 " + bs.lockReason));
        card.appendChild(stateEl);
        // mastered: the gold thread rides the top edge (CSS ::before)
        card.addEventListener("click", function () {
          if (bs.soon) { toast(def.title + " — скоро, волна " + def.wave); return; }
          if (!bs.unlocked) { toast("🔒 " + bs.lockReason); return; }
          openBanner(def.id, false);
        });
        body.appendChild(card);
      });
    });

    // the soft bridge — the last plank (PO-locked: BASIC never locks the story)
    var bridge = el("div", "bh-bridge");
    bridge.appendChild(el("span", "bh-plank-name", "ПРОТОКОЛ №1"));
    bridge.appendChild(el("span", "gloss", "the protocol — grammar mode"));
    bridge.appendChild(el("span", "bh-bridge-note",
      save.flags.basicDone ? "приёмка пройдена — мост пройден в обе стороны" : "мягкий мост: история открыта всегда"));
    body.appendChild(bridge);
  }

  function openHub() {
    view = "hub";
    stopLoop();
    els.hub.hidden = false;
    els.play.hidden = true;
    els.overlay.hidden = false;
    pauseBoard(true);
    renderHub();
    if (els.hubClose) els.hubClose.focus();
  }
  function closeHub() {
    if (view !== "hub") return;
    view = null;
    els.overlay.hidden = true;
    els.hub.hidden = true;
    pauseBoard(false);
  }

  // ================= PLAY =================
  function openBanner(id, skipStory) {
    var def = C.bannerById(id);
    if (!def || def.wave > 1) return;
    stopLoop();
    var seed = ((Date.now() & 0xffffff) ^ (id.charCodeAt(1) * 2654435761) ^ (id.charCodeAt(2) * 40503)) >>> 0;
    var run = C.buildRun(id, save, seed);
    var rng = C.makeRng(seed ^ 0x5eed);
    var cfg = { W: W, H: H, slots: def.slots, rounds: run.rounds, sittings: run.sittings };
    var game;
    if (def.game === "fall") {
      cfg.kind = id === "b01" ? "letter" : "animal";
      game = window.PadezhBasicFall;
    } else if (def.game === "flappy") {
      game = window.PadezhBasicFlappy;
      cfg.panelColor = "#3A4C6E";
    } else {
      cfg.phase = rng() * Math.PI * 2;
      game = window.PadezhBasicRope;
    }
    play = {
      def: def, run: run, id: id, game: game,
      st: game.create(cfg),
      assets: { bg: def.bg ? img("art/basic/bg-" + def.bg + ".png") : null, icons: iconsFor(def) },
      phase: skipStory ? "run" : "story",
      teaBreak: false,
      collected: []
    };
    view = "play";
    els.hub.hidden = true;
    els.play.hidden = false;
    els.overlay.hidden = false;
    pauseBoard(true);
    els.controls.className = "basic-ctl-" + def.game;
    els.playTitle.textContent = def.title;
    els.playTitleGloss.textContent = def.en;
    syncHud();
    renderSlots();
    syncPrompt(true);
    if (skipStory) beginRun(); else showStoryCard();
    startLoop();
  }

  function beginRun() {
    play.phase = "run";
    els.card.hidden = true;
    syncPrompt(true);
    lastTs = 0;
  }

  function showStoryCard() {
    var def = play.def;
    var card = els.card;
    card.innerHTML = "";
    var bust = bustFor(def);
    if (bust) {
      var bw = el("div", "bc-bust");
      bw.appendChild(img(bust));
      card.appendChild(bw);
    }
    card.appendChild(el("h3", "bc-title", def.title));
    card.appendChild(el("p", "bc-gloss", def.en + " · " + def.plate));
    (def.story || []).forEach(function (b) {
      card.appendChild(el("p", "bc-story-ru", b.ru));
      card.appendChild(el("p", "bc-story-en gloss", b.en));
    });
    if (def.starsNote) card.appendChild(el("p", "bc-stars-note", def.starsNote));
    var go = el("button", "bc-go", "НАЧАТЬ");
    go.type = "button";
    go.addEventListener("click", beginRun);
    card.appendChild(go);
    card.hidden = false;
    go.focus();
  }

  function sceneCheck(def, st) {
    // the scene's own check — each banner renders flawlessness its own way
    if (def.id === "b01") return st.flagUp === true;            // the flag stays up
    if (def.id === "b02") return st.slipped === 0;              // the hens all stand
    if (def.id === "b03") return st.slipped === 0;              // the basket is full
    if (def.id === "b04") return (st.bags || []).length === 0;  // no bags on the ground
    return true;
  }

  function endRun(complete) {
    var st = play.st, def = play.def;
    play.phase = "clear";
    var prog = play.game.progress(st);
    var sceneOk = sceneCheck(def, st);
    var cleanBonus = complete && prog.mistakes === 0 ? 25 : 0;
    var res = C.recordRun(save, {
      bannerId: play.id,
      complete: complete,
      mistakes: prog.mistakes,
      sceneOk: sceneOk,
      score: prog.score + cleanBonus,
      collected: play.collected,
      teaBreak: play.teaBreak
    });
    save = res.save;
    SV.save(save);
    var rec = save.banners[play.id];
    var stars = complete ? C.starsFor(true, prog.mistakes, sceneOk) : 0;

    // ---- the clear card ----
    var card = els.card;
    card.innerHTML = "";
    if (complete) {
      var stamp = el("div", "bc-stamp");
      stamp.appendChild(el("span", "bc-stamp-word", "СДЕЛАНО"));
      stamp.appendChild(el("span", "bc-stamp-en gloss", "done"));
      card.appendChild(stamp);
      var stw = el("p", "bc-result-stars");
      stw.textContent = starsHtml(stars) + "  " + (stars === 3 ? "три звезды" : stars === 2 ? "две звезды" : "одна звезда");
      card.appendChild(stw);
      card.appendChild(el("p", "bc-result-line",
        "отклонений: " + prog.mistakes + (prog.mistakes === 0 ? " — без отклонений" : "") + " · счёт: " + (prog.score + cleanBonus) + (cleanBonus ? " (+25 чистый ход)" : "")));
      card.appendChild(el("p", "bc-result-scene" + (sceneOk ? " ok" : ""),
        (sceneOk ? "✓ " : "✗ ") + def.sceneCond.ru));
      card.appendChild(el("p", "bc-result-best", "лучший: ★" + rec.stars + " · счёт " + rec.best + " · ходов: " + rec.clears));
      sfx("stamp");
      if (stars > 0) sfx("star");
    } else {
      card.appendChild(el("h3", "bc-title", def.title));
      card.appendChild(el("p", "bc-result-line", "прервано · отклонений: " + prog.mistakes));
    }
    var again = el("button", "bc-go", complete ? "ЕЩЁ РАЗ" : "ЕЩЁ РАЗ");
    again.type = "button";
    again.addEventListener("click", function () { openBanner(play.id, true); });
    card.appendChild(again);
    var back = el("button", "bc-back", "В БАННЕРЫ");
    back.type = "button";
    back.addEventListener("click", function () { closePlay(); });
    card.appendChild(back);
    card.hidden = false;

    // achievement / letter toasts — the father's log writes itself
    var achN = 0;
    res.events.forEach(function (e) {
      if (e.ev === "achievement") { achN++; toast("ЗАПИСАНО · " + e.ru); }
      if (e.ev === "letter") toast("ПИСЬМО МАШИ · " + e.at + "★");
      if (e.ev === "egg") toast("ЗОЛОТОЕ ЯЙЦО · " + e.row);
    });
    if (achN) sfx("ach");
  }

  function closePlay() {
    stopLoop();
    view = "hub";
    els.play.hidden = true;
    els.card.hidden = true;
    els.hub.hidden = false;
    renderHub();
  }

  // back from play: record an interrupted run (if anything was resolved)
  function backFromPlay() {
    if (view !== "play") return;
    if (play.phase === "run") {
      var prog = play.game.progress(play.st);
      if (prog.done > 0 || play.st.mistakes > 0) {
        var res = C.recordRun(save, {
          bannerId: play.id, complete: false, mistakes: prog.mistakes,
          sceneOk: false, score: prog.score, collected: play.collected, teaBreak: play.teaBreak
        });
        save = res.save;
        SV.save(save);
      }
    }
    closePlay();
  }

  // ---------- slots + prompt DOM ----------
  function renderSlots() {
    var def = play.def, st = play.st;
    els.slots.innerHTML = "";
    if (def.game === "flappy") { els.slots.hidden = true; return; }
    els.slots.hidden = false;
    var round = play.game.currentRound(st);
    def.slots.forEach(function (sl, i) {
      var chip = el("div", "bs-slot");
      chip.style.left = (sl.x0 * 100) + "%";
      chip.style.width = ((sl.x1 - sl.x0) * 100) + "%";
      var ru = sl.label, en = sl.en;
      if (round && round.slots && round.slots[i]) { ru = round.slots[i].ru; en = round.slots[i].en || ""; }
      chip.appendChild(el("span", "bs-ru", ru));
      if (en) chip.appendChild(el("span", "bs-en gloss", en));
      chip.dataset.slot = String(i);
      els.slots.appendChild(chip);
    });
  }
  function flashSlot(i, cls) {
    var chips = els.slots.children;
    if (!chips[i]) return;
    chips[i].classList.remove("flash", "shake");
    void chips[i].offsetWidth;
    chips[i].classList.add(cls);
    setTimeout(function () { chips[i] && chips[i].classList.remove(cls); }, 450);
  }

  function syncPrompt(silent) {
    var p = play.game.promptInfo(play.st);
    els.promptMain.textContent = p.main || "—";
    els.promptGloss.textContent = p.gloss || "";
    els.prompt.hidden = !(p.main || p.gloss);
    if (!silent) speak(p.speak);
  }

  function syncHud() {
    var st = play.st, prog = play.game.progress(st);
    els.playProgress.textContent = prog.done + "/" + prog.total;
    els.playMistakes.textContent = "отклонения: " + prog.mistakes;
    var ci = play.game.counterInfo(st);
    if (ci) {
      els.playCounter.hidden = false;
      els.playCounter.textContent = ci.label + " " + ci.value + "/" + ci.total + (ci.sitLabel ? " · " + ci.sitLabel : "");
    } else {
      els.playCounter.hidden = true;
    }
  }

  // ---------- events ----------
  function collectRound(round) {
    if (!round) return;
    if (round.kind === "letter") play.collected.push(round.pair.low);
    else if (round.kind === "animal") play.collected.push(round.animal.id);
    else if (round.kind === "produce") play.collected.push(round.item.id);
    else if (round.kind === "number") play.collected.push(round.id);
  }

  function maybeTeaBreak() {
    var st = play.st;
    if (!play.teaBreak && st.mistakes >= 3) {
      play.teaBreak = true;
      toast("☕ ЧАЙНЫЙ ПЕРЕРЫВ · три отклонения — не провал");
      sfx("tea");
    }
  }

  function consumeEvents() {
    var evs = play.game.drainEvents(play.st);
    evs.forEach(function (e) {
      if (e.ev === "spawn") { sfx("spawn"); syncPrompt(false); }
      else if (e.ev === "round" || e.ev === "rehang") {
        sfx("round"); renderSlots(); syncPrompt(false); syncHud();
      } else if (e.ev === "sitting") {
        sfx("sitting"); toast("СИДЕНИЕ: " + e.label); renderSlots(); syncPrompt(false); syncHud();
      } else if (e.ev === "landed") {
        if (e.correct) {
          sfx("correct"); flashSlot(e.slotIdx, "flash");
          collectRound(e.round);
        } else {
          sfx("wrong"); flashSlot(e.slotIdx, "shake");
          syncPrompt(false);   // Masha re-speaks it
          maybeTeaBreak();
        }
        syncHud();
      } else if (e.ev === "gateHit") { sfx("gateHit"); }
      else if (e.ev === "cut") { sfx("cut"); }
      else if (e.ev === "flap") { sfx("flap"); }
      else if (e.ev === "ground") { sfx("ground"); maybeTeaBreak(); syncHud(); }
      else if (e.ev === "clear") { endRun(true); }
    });
  }

  // ---------- the loop ----------
  function startLoop() {
    lastTs = 0;
    if (!rafId) rafId = requestAnimationFrame(frame);
  }
  function stopLoop() {
    if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
  }
  function frame(ts) {
    rafId = requestAnimationFrame(frame);
    var dt = lastTs ? Math.min(0.1, (ts - lastTs) / 1000) : 0;
    lastTs = ts;
    if (!play || !ctx) return;
    var st = play.st;
    if (play.phase === "run") {
      var input = {};
      if (play.def.game === "fall") { input.left = held.left; input.right = held.right; }
      else if (play.def.game === "flappy") { input.flap = flapReq; flapReq = false; }
      else if (play.def.game === "rope") {
        if (cutReq) { input.cut = true; input.cutX = cutReq.x; input.cutY = cutReq.y; cutReq = null; }
      }
      play.game.update(st, input, dt);
      consumeEvents();
      syncHud();
    }
    // draw always (the story/clear cards sit over a live scene)
    var dpr = window.devicePixelRatio || 1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    play.game.draw(ctx, st, play.assets);
  }

  function fitCanvas() {
    var dpr = window.devicePixelRatio || 1;
    var cw = Math.round(W * dpr), chh = Math.round(H * dpr);
    if (els.canvas.width !== cw || els.canvas.height !== chh) {
      els.canvas.width = cw; els.canvas.height = chh;
    }
    ctx = els.canvas.getContext("2d");
  }

  // ---------- input ----------
  function canvasPos(e) {
    var r = els.canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H };
  }
  function bindInput() {
    els.canvas.addEventListener("pointerdown", function (e) {
      if (!play || play.phase !== "run") return;
      e.preventDefault();
      var p = canvasPos(e);
      if (play.def.game === "fall") {
        held.left = p.x < W / 2; held.right = !held.left;
        try { els.canvas.setPointerCapture(e.pointerId); } catch (err) {}
      } else if (play.def.game === "flappy") {
        flapReq = true;
      } else if (play.def.game === "rope") {
        cutReq = p;
      }
    });
    els.canvas.addEventListener("pointermove", function (e) {
      if (!play || play.def.game !== "fall" || play.phase !== "run") return;
      if (!held.left && !held.right) return;
      var p = canvasPos(e);
      held.left = p.x < W / 2; held.right = !held.left;
    });
    var clearHold = function () { held.left = false; held.right = false; };
    els.canvas.addEventListener("pointerup", clearHold);
    els.canvas.addEventListener("pointercancel", clearHold);

    // on-screen buttons
    els.controls.querySelectorAll("button").forEach(function (btn) {
      var act = btn.dataset.basic;
      if (act === "left" || act === "right") {
        btn.addEventListener("pointerdown", function (e) { e.preventDefault(); held[act] = true; });
        btn.addEventListener("pointerup", function () { held[act] = false; });
        btn.addEventListener("pointercancel", function () { held[act] = false; });
        btn.addEventListener("pointerleave", function () { held[act] = false; });
      } else if (act === "mid") {
        btn.addEventListener("pointerdown", function (e) {
          e.preventDefault();
          if (!play || play.phase !== "run") return;
          if (play.def.game === "flappy") flapReq = true;
          else if (play.def.game === "rope") {
            var st = play.st;
            var f = st.fruit || (st.pts ? st.pts[window.PadezhBasicRope.SEG] : null);
            cutReq = f ? { x: f.x, y: f.y } : { x: W / 2, y: H / 2 };
          }
        });
      }
    });

    // keys — capture phase while the overlay is open (the board swallows nothing)
    document.addEventListener("keydown", function (e) {
      if (!els.overlay || els.overlay.hidden) return;
      // let focused buttons keep Enter/Space
      var onBtn = e.target && e.target.closest && e.target.closest("button");
      if (onBtn && (e.key === " " || e.key === "Enter")) return;
      if (e.key === "Escape") {
        // only while the BASIC overlay is open — when it is closed the journal's
        // own Escape handler (story.js) must still see the key
        if (view) {
          e.preventDefault(); e.stopPropagation();
          if (view === "play") backFromPlay(); else closeHub();
        }
        return;
      }
      if (view !== "play" || !play) return;
      e.preventDefault(); e.stopPropagation();
      if (play.phase === "story" || play.phase === "clear") {
        if (e.key === " " || e.key === "Enter") {
          var go = els.card.querySelector(".bc-go");
          if (go) go.click();
        }
        return;
      }
      if (play.def.game === "fall") {
        if (e.key === "ArrowLeft") held.left = true;
        if (e.key === "ArrowRight") held.right = true;
      } else if (play.def.game === "flappy") {
        if (e.key === " " || e.key === "ArrowUp") flapReq = true;
      } else if (play.def.game === "rope") {
        if (e.key === " " || e.key === "ArrowUp" || e.key === "Enter") {
          var st = play.st;
          var f = st.fruit || (st.pts ? st.pts[window.PadezhBasicRope.SEG] : null);
          cutReq = f ? { x: f.x, y: f.y } : { x: W / 2, y: H / 2 };
        }
      }
    }, true);
    document.addEventListener("keyup", function (e) {
      if (view !== "play" || !play || play.def.game !== "fall") return;
      if (e.key === "ArrowLeft") held.left = false;
      if (e.key === "ArrowRight") held.right = false;
    }, true);
  }

  // ================= JOURNAL SEAM =================
  function fmtDate(ts) {
    if (!ts) return "—";
    var d = new Date(ts);
    function p(n) { return String(n).padStart(2, "0"); }
    return p(d.getDate()) + "." + p(d.getMonth() + 1) + "." + d.getFullYear();
  }

  function renderBannersPanel(panel) {
    panel.appendChild(el("p", "bj-note", "Звёзды — предел отклонений: ★_banner пройден · ★★ не больше одной ошибки · ★★★ ни одной + условие сцены."));
    D.BANNERS.forEach(function (def) {
      var bs = C.bannerState(save, def);
      var row = el("div", "bjb-row" + (bs.cleared ? " done" : "") + (bs.soon ? " soon" : ""));
      row.style.setProperty("--bc", def.color);
      var head = el("p", "bjb-head");
      head.appendChild(el("b", null, "Б" + String(def.n).padStart(2, "0") + " · " + def.title));
      head.appendChild(el("span", "gloss", " " + def.en));
      head.appendChild(el("span", "bjb-stars", starsHtml(bs.stars)));
      row.appendChild(head);
      var rec = bs.rec;
      var meta = [];
      if (rec) {
        meta.push("звёзд: " + rec.stars);
        meta.push("счёт: " + rec.best);
        meta.push("ходов: " + rec.clears);
        meta.push("отклонений лучших: " + (rec.bestMistakes >= SV.BEST_MISTAKES_MAX ? "—" : rec.bestMistakes));
      } else {
        meta.push(bs.soon ? "скоро · волна " + def.wave : bs.unlocked ? "открыт" : "🔒 " + bs.lockReason);
      }
      row.appendChild(el("p", "bjb-meta", meta.join(" · ")));
      if (bs.unlocked && !bs.soon) {
        var rb = el("button", "bjb-replay", rec ? "ПОВТОР" : "ИГРАТЬ");
        rb.type = "button";
        rb.addEventListener("click", function () {
          global_closeJournalMaybe();
          openBanner(def.id, false);
        });
        row.appendChild(rb);
      }
      panel.appendChild(row);
    });

    // word gallery — the collected icons
    var sec = el("div", "bj-sub");
    sec.appendChild(el("p", "jr-title", "СЛОВАРЬ МАШИ"));
    var groups = { letters: [], numbers: [], produce: [], animals: [] };
    Object.keys(save.collected).forEach(function (k) {
      var parts = k.split(":");
      if (parts[0] === "b01") groups.letters.push(parts[1]);
      else if (parts[0] === "b02") groups.numbers.push(parts[1]);
      else if (parts[0] === "b03") groups.produce.push(parts[1]);
      else if (parts[0] === "b04") groups.animals.push(parts[1]);
    });
    var gal = el("div", "bj-gallery");
    function chipRow(label, chips) {
      if (!chips.length) return;
      var r = el("div", "bj-gal-row");
      r.appendChild(el("span", "bj-gal-label", label));
      chips.forEach(function (c) { r.appendChild(el("span", "bj-gal-chip", c)); });
      gal.appendChild(r);
    }
    chipRow("буквы", groups.letters.sort().map(function (l) {
      var up = l.toUpperCase(), low = l;
      // Ё/ё + letters: show the pair
      return up + low;
    }));
    chipRow("числа", groups.numbers.map(function (n) {
      var v = parseInt(n.slice(1), 10);
      return v + " " + C.ruNumber(v);
    }).sort(function (a, b) { return parseInt(a) - parseInt(b); }));
    chipRow("огород", groups.produce.map(function (id) {
      var p = D.PRODUCE.filter(function (x) { return x.id === id; })[0];
      return p ? p.ru : id;
    }));
    chipRow("двор", groups.animals.map(function (id) {
      var a = D.ANIMALS.filter(function (x) { return x.id === id; })[0];
      return a ? a.ru : id;
    }));
    if (!gal.children.length) gal.appendChild(el("p", "jr-empty", "Слов пока нет — играй."));
    sec.appendChild(gal);
    panel.appendChild(sec);

    // Masha's letters — fed from star milestones
    if (save.letters.length) {
      var secL = el("div", "bj-sub");
      secL.appendChild(el("p", "jr-title", "ПИСЬМА МАШИ · от звёзд"));
      save.letters.forEach(function (id) {
        var L = D.MASHA_LETTERS.filter(function (x) { return x.id === id; })[0];
        if (!L) return;
        var card = el("div", "jr-letter");
        card.appendChild(el("p", "jr-letter-ru", L.ru));
        card.appendChild(el("p", "gloss", L.en));
        card.appendChild(el("p", "jr-letter-from", "— Маша · " + L.at + "★"));
        secL.appendChild(card);
      });
      panel.appendChild(secL);
    }
  }

  function renderZanesenoPanel(panel) {
    panel.appendChild(el("p", "bj-note", "Отец ведёт этот лист. Что принято — печатается. Журнал отклонений, только наоборот."));
    D.ACHIEVEMENTS.forEach(function (a, i) {
      var rec = save.achievements[a.id];
      var row = el("div", "bjz-row" + (rec ? " done" : ""));
      var head = el("p", "bjz-head");
      head.appendChild(el("span", "bjz-n", String(i + 1)));
      head.appendChild(el("b", null, a.ru));
      head.appendChild(el("span", "gloss", " " + a.en));
      head.appendChild(el("span", "bjz-stamp" + (rec ? " ok" : ""), rec ? "ПРИНЯТО" : "открыто"));
      row.appendChild(head);
      row.appendChild(el("p", "bjz-meta", a.cond + (rec ? " · " + fmtDate(rec.at) : "")));
      panel.appendChild(row);
    });
    // the father's log lines
    var sec = el("div", "bj-sub");
    sec.appendChild(el("p", "jr-title", "ЗАПИСИ ОТЦА"));
    var log = (save.log || []).slice(-20).reverse();
    if (!log.length) sec.appendChild(el("p", "jr-empty", "Записей нет. Отец ещё не смотрел."));
    log.forEach(function (r) {
      var line = el("p", "jr-log-line");
      line.appendChild(el("span", "jr-log-sp", "отец:"));
      line.appendChild(document.createTextNode(" " + r.ru));
      if (r.en) line.appendChild(el("span", "gloss bj-log-en", " " + r.en));
      sec.appendChild(line);
    });
    panel.appendChild(sec);
  }

  function global_closeJournalMaybe() {
    // the journal replay button: close the journal if it sits on top
    var j = $("journal");
    if (j && !j.hidden && window.PadezhStory && window.PadezhStory._journal) window.PadezhStory._journal.close();
  }

  window.PadezhBasicJournal = {
    render: function (body) {
      if (!body) return;
      var kids = [];
      while (body.firstChild) { kids.push(body.firstChild); body.removeChild(body.firstChild); }
      var tabs = el("div", "bj-tabs");
      var pMain = el("div", "bj-panel");
      var pBan = el("div", "bj-panel");
      var pZan = el("div", "bj-panel");
      kids.forEach(function (k) { pMain.appendChild(k); });
      [["journal", "ЖУРНАЛ"], ["banners", "БАННЕРЫ"], ["zaneseno", "ЗАНЕСЕНО"]].forEach(function (t) {
        var b = el("button", "bj-tab", t[1]);
        b.type = "button";
        b.dataset.bj = t[0];
        tabs.appendChild(b);
      });
      body.appendChild(tabs);
      body.appendChild(pMain);
      body.appendChild(pBan);
      body.appendChild(pZan);
      renderBannersPanel(pBan);
      renderZanesenoPanel(pZan);
      var panels = [pMain, pBan, pZan];
      function show(name) {
        var idx = ["journal", "banners", "zaneseno"].indexOf(name);
        panels.forEach(function (p, i) { p.hidden = i !== idx; });
        tabs.querySelectorAll("button").forEach(function (b) { b.classList.toggle("on", b.dataset.bj === name); });
      }
      tabs.querySelectorAll("button").forEach(function (b) {
        b.addEventListener("click", function () { show(b.dataset.bj); });
      });
      show("journal");
    }
  };

  // ================= boot =================
  function boot() {
    save = SV.load();
    els = {
      overlay: $("basic-overlay"),
      hub: $("basic-hub"), hubBody: $("basic-hub-body"), hubClose: $("basic-hub-close"),
      play: $("basic-play"),
      playTitle: $("basic-play-title"), playTitleGloss: $("basic-play-title-gloss"),
      playProgress: $("basic-play-progress"), playMistakes: $("basic-play-mistakes"),
      playCounter: $("basic-play-counter"),
      canvas: $("basic-canvas"),
      prompt: $("basic-prompt"), promptMain: $("basic-prompt-main"), promptGloss: $("basic-prompt-gloss"),
      promptSpeak: $("basic-prompt-speak"),
      slots: $("basic-slots"),
      card: $("basic-card"),
      controls: $("basic-controls"),
      toast: $("toast")
    };
    fitCanvas();
    window.addEventListener("resize", fitCanvas);

    var toggle = $("basic-toggle");
    if (toggle) toggle.addEventListener("click", function () {
      if (els.overlay.hidden) openHub(); else if (view === "hub") closeHub();
    });
    if (els.hubClose) els.hubClose.addEventListener("click", closeHub);
    els.overlay.addEventListener("click", function (e) {
      if (e.target === els.overlay && view === "hub") closeHub();
    });
    $("basic-back").addEventListener("click", backFromPlay);
    els.promptSpeak.addEventListener("click", function () {
      if (play) speak(play.game.promptInfo(play.st).speak);
    });
    bindInput();

    window.PadezhBasic = {
      openHub: openHub, closeHub: closeHub,
      openBanner: openBanner,
      save: function () { return save; },
      _play: function () { return play; },
      _reload: function () { save = SV.load(); }
    };
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();