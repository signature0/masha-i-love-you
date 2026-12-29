/* MISHIMA-BASIC: FLAPPY GATES + FALL — B02 «Считаем кур».
 * RESEARCH §3 Family 2 ported: gravity + impulse + gate spawn + AABB, ~200
 * lines, no framework. The flyer is the number block (digit on it); gates are
 * PAIRS — two labelled gaps stacked at one x. Fly through the gap whose label
 * matches the spoken number (dots / digit / word per sitting). One tap = flap.
 *
 * Resolution happens once per gate, at exit:
 *   - the flyer brushed a panel -> automatic mistake (the brush costs);
 *   - otherwise the last gap band the flyer held decides: correct -> bank,
 *     wrong -> the round RE-QUEUES to the end of its sitting (SR rule).
 * Sittings keep their own queues, so a mistake comes back inside its own
 * number range. The hen counter (scene condition) banks one per round and
 * slips one per wrong resolution — it ends at the right number only when
 * nothing slipped (dedushka's own check). */
(function (global) {
  "use strict";

  var GRAV = 2.05;        // H units / s^2
  var FLAP_V = -0.64;     // impulse (H / s)
  var SCROLL = 0.335;     // gate speed (W / s)
  var GATE_W = 0.17;      // gate panel width (W)
  var GAP_H = 0.235;      // gap height (H)
  var GAP1_Y = 0.27, GAP2_Y = 0.73;   // gap centres (H)
  var FLYER_X = 0.26, FLYER_S = 0.095;
  var SPAWN_X = 1.08;
  var GATE_PAUSE = 0.6;   // s of air between gates
  var Y_MIN = 0.05, Y_MAX = 0.95;     // soft fences

  function bandAt(y) {
    // 0 = top gap, 1 = bottom gap, -1 = panel (or outside both bands)
    var t0 = GAP1_Y - GAP_H / 2, t1 = GAP1_Y + GAP_H / 2;
    var b0 = GAP2_Y - GAP_H / 2, b1 = GAP2_Y + GAP_H / 2;
    if (y >= t0 && y <= t1) return 0;
    if (y >= b0 && y <= b1) return 1;
    return -1;
  }

  function create(cfg) {
    var st = {
      game: "flappy",
      W: cfg.W || 960, H: cfg.H || 540,
      sits: [],                 // [{label, total, queue:[rounds], banked, slipped}]
      si: 0,
      flyer: { y: 0.5, vy: 0 },
      gate: null,               // one gate at a time
      pauseT: GATE_PAUSE,
      correct: 0, mistakes: 0, slipped: 0, score: 0,
      banked: {},               // round ids banked (a re-correct does not double-bank)
      phase: "play", time: 0, events: [],
      total: 0, done: false,
      panelColor: cfg.panelColor || "#3A4C6E"
    };
    (cfg.sittings || []).forEach(function (s) {
      st.sits.push({ label: s.label, total: s.rounds.length, queue: s.rounds.slice(), banked: 0, slipped: 0 });
      st.total += s.rounds.length;
    });
    emit(st, { ev: "spawn" });
    return st;
  }

  function emit(st, e) { e.t = st.time; st.events.push(e); }
  function drainEvents(st) { var e = st.events; st.events = []; return e; }

  function curSit(st) { return st.sits[st.si] || null; }

  function spawnGate(st) {
    var sit = curSit(st);
    if (!sit || !sit.queue.length) return;
    st.gate = { x: SPAWN_X, round: sit.queue[0], hit: false, lastBand: -1, resolved: false, flash: 0 };
  }

  function resolveGate(st, gate) {
    var round = gate.round;
    var sit = curSit(st);
    gate.resolved = true;
    var correct;
    if (gate.hit) correct = false;                       // the brush costs
    else if (gate.lastBand < 0) correct = false;         // never held a band
    else correct = (gate.lastBand === 0) === round.correctIsTop;
    if (correct) {
      st.correct += 1; st.score += 10;
      if (!st.banked[round.id]) {
        st.banked[round.id] = 1;
        if (sit) { sit.banked += 1; }
      }
      emit(st, { ev: "landed", correct: true, round: round, sit: sit ? sit.label : "" });
      sit.queue.shift();
      if (!sit.queue.length) {
        // next sitting, or the run is done
        if (st.si < st.sits.length - 1) {
          st.si += 1;
          st.pauseT = 1.0;
          emit(st, { ev: "sitting", index: st.si, label: curSit(st).label });
        } else {
          st.done = true; st.phase = "done";
          emit(st, { ev: "clear", score: st.score, mistakes: st.mistakes, correct: st.correct, slipped: st.slipped });
        }
      }
    } else {
      st.mistakes += 1; st.slipped += 1;
      if (sit) sit.slipped += 1;
      emit(st, { ev: "landed", correct: false, round: round, sit: sit ? sit.label : "" });
      var r = sit.queue.shift();
      sit.queue.push(r);                                 // SR: the number returns
    }
    // the resolved gate keeps scrolling out of frame; the cleanup branch drops it
    if (!st.done) st.pauseT = Math.max(st.pauseT, GATE_PAUSE);
  }

  function update(st, input, dt) {
    if (st.done || st.phase === "done") return st;
    input = input || {};
    dt = Math.min(dt || 0, 0.1);
    st.time += dt;
    var f = st.flyer;
    // gravity + flap
    if (input.flap) { f.vy = FLAP_V; emit(st, { ev: "flap" }); }
    f.vy += GRAV * dt;
    f.y += f.vy * dt;
    if (f.y < Y_MIN) { f.y = Y_MIN; f.vy = 0; }
    if (f.y > Y_MAX) { f.y = Y_MAX; f.vy = 0; }

    // gate lifecycle
    if (!st.gate) {
      if (curSit(st) && curSit(st).queue.length) {
        st.pauseT -= dt;
        if (st.pauseT <= 0) spawnGate(st);
      }
      return st;
    }
    var gate = st.gate;
    gate.x -= SCROLL * dt;
    if (gate.flash > 0) gate.flash -= dt;

    var gx0 = gate.x, gx1 = gate.x + GATE_W;
    var fx0 = FLYER_X - FLYER_S / 2, fx1 = FLYER_X + FLYER_S / 2;
    var overlap = gx1 >= fx0 && gx0 <= fx1;
    if (overlap && !gate.resolved) {
      var band = bandAt(f.y);
      if (band >= 0) gate.lastBand = band;
      else if (!gate.hit) {
        gate.hit = true; gate.flash = 0.22;
        f.vy = FLAP_V * 0.55;                            // the brush softens the fall
        emit(st, { ev: "gateHit", round: gate.round });
      }
    }
    if (gx1 < fx0 && !gate.resolved) resolveGate(st, gate);
    else if (gx1 < -0.06) { st.gate = null; st.pauseT = Math.max(st.pauseT, GATE_PAUSE); }
    return st;
  }

  // ---- host helpers ----
  function currentRound(st) { return st.gate ? st.gate.round : (curSit(st) ? curSit(st).queue[0] : null); }
  function progress(st) { return { done: st.correct, total: st.total, mistakes: st.mistakes, score: st.score }; }
  function counterInfo(st) {
    var sit = curSit(st);
    if (!sit) return null;
    return { label: "КУРЫ", value: sit.banked, total: sit.total, sitLabel: sit.label };
  }
  function promptInfo(st) {
    var r = currentRound(st);
    if (!r) return { main: "", gloss: "", speak: "" };
    var sit = curSit(st);
    return { main: String(r.n), gloss: r.word + (sit ? " · " + sit.label : ""), speak: r.word };
  }

  // ---- draw ----
  function draw(ctx, st, assets) {
    assets = assets || {};
    var W = st.W, H = st.H;
    if (assets.bg && assets.bg.complete && assets.bg.naturalWidth) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(assets.bg, 0, 0, W, H);
    } else {
      var g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, "#222D55"); g.addColorStop(1, "#416239");
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }
    // fences (soft top/bottom)
    ctx.fillStyle = "rgba(22,18,28,0.55)";
    ctx.fillRect(0, 0, W, 0.022 * H);
    ctx.fillRect(0, H - 0.022 * H, W, 0.022 * H);

    // the gate
    var gate = st.gate;
    if (gate) {
      var gx = gate.x * W, gw = GATE_W * W;
      var t0 = (GAP1_Y - GAP_H / 2) * H, t1 = (GAP1_Y + GAP_H / 2) * H;
      var b0 = (GAP2_Y - GAP_H / 2) * H, b1 = (GAP2_Y + GAP_H / 2) * H;
      var panels = [[0, t0], [t1, b0], [b1, H]];
      panels.forEach(function (p) {
        ctx.fillStyle = st.panelColor;
        ctx.fillRect(gx, p[0], gw, p[1] - p[0]);
        // plank lines
        ctx.strokeStyle = "rgba(0,0,0,0.28)";
        ctx.lineWidth = 2;
        for (var py = p[0] + 14; py < p[1] - 4; py += 16) {
          ctx.beginPath(); ctx.moveTo(gx + 3, py); ctx.lineTo(gx + gw - 3, py); ctx.stroke();
        }
        // edge highlight
        ctx.fillStyle = "rgba(253,246,234,0.16)";
        ctx.fillRect(gx, p[0], 4, p[1] - p[0]);
        ctx.fillStyle = "rgba(0,0,0,0.3)";
        ctx.fillRect(gx + gw - 4, p[0], 4, p[1] - p[0]);
      });
      // hit flash
      if (gate.flash > 0) {
        ctx.fillStyle = "rgba(193,18,31," + (0.4 * gate.flash / 0.22).toFixed(3) + ")";
        panels.forEach(function (p) { ctx.fillRect(gx, p[0], gw, p[1] - p[0]); });
      }
      // labels: top gap -> the panel above it; bottom gap -> the panel below it
      drawLabel(ctx, gate.round.labels[0], gx + gw / 2, t0 / 2, gw);
      drawLabel(ctx, gate.round.labels[1], gx + gw / 2, (b1 + H) / 2, gw);
    }

    // the flyer: the number block
    var f = st.flyer;
    var s = FLYER_S * W;
    var fx = FLYER_X * W - s / 2, fy = f.y * H - s / 2;
    var tilt = Math.max(-0.3, Math.min(0.3, f.vy * 0.45));
    ctx.save();
    ctx.translate(fx + s / 2, fy + s / 2);
    ctx.rotate(tilt * 0.5);
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.fillRect(-s / 2 + 4, -s / 2 + 4, s, s);
    ctx.fillStyle = "#fdf6ea";
    ctx.fillRect(-s / 2, -s / 2, s, s);
    var bev = Math.max(2, Math.round(s * 0.07));
    ctx.fillStyle = "rgba(255,255,255,0.55)";
    ctx.fillRect(-s / 2, -s / 2, s, bev); ctx.fillRect(-s / 2, -s / 2, bev, s);
    ctx.fillStyle = "rgba(0,0,0,0.4)";
    ctx.fillRect(-s / 2, s / 2 - bev, s, bev); ctx.fillRect(s / 2 - bev, -s / 2, bev, s);
    ctx.strokeStyle = "#16121c"; ctx.lineWidth = 2;
    ctx.strokeRect(-s / 2 + 1, -s / 2 + 1, s - 2, s - 2);
    var r = currentRound(st);
    ctx.fillStyle = "#16121c";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.font = "800 " + Math.round(s * (r && r.n >= 100 ? 0.42 : 0.52)) + "px Inter, system-ui, sans-serif";
    ctx.fillText(String(r ? r.n : "?"), 0, 0);
    ctx.restore();
  }

  // label chip on a panel face — shrinks to fit the gate width
  function drawLabel(ctx, text, cx, cy, gw) {
    if (!text) return;
    var maxW = gw * 0.94;
    var fs = 26;
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    for (; fs > 11; fs -= 2) {
      ctx.font = "700 " + fs + "px Inter, system-ui, sans-serif";
      if (ctx.measureText(text).width <= maxW) break;
    }
    var w = Math.min(maxW + 12, ctx.measureText(text).width + 14);
    var h = fs + 12;
    ctx.fillStyle = "rgba(22,18,28,0.82)";
    ctx.fillRect(cx - w / 2, cy - h / 2, w, h);
    ctx.strokeStyle = "rgba(253,246,234,0.5)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(cx - w / 2, cy - h / 2, w, h);
    ctx.fillStyle = "#fdf6ea";
    ctx.font = "700 " + fs + "px Inter, system-ui, sans-serif";
    ctx.fillText(text, cx, cy + 1);
  }

  global.PadezhBasicFlappy = {
    create: create, update: update, draw: draw,
    drainEvents: drainEvents, currentRound: currentRound, progress: progress,
    counterInfo: counterInfo, promptInfo: promptInfo, bandAt: bandAt,
    GRAV: GRAV, FLAP_V: FLAP_V, SCROLL: SCROLL, GATE_W: GATE_W, GAP_H: GAP_H,
    GAP1_Y: GAP1_Y, GAP2_Y: GAP2_Y, FLYER_X: FLYER_X, FLYER_S: FLYER_S
  };
})(typeof window !== "undefined" ? window : globalThis);