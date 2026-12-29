/* MISHIMA-BASIC: FALL + LAND — B01 «Почта букв» and B04 «Двор дедушки».
 * The engine's own family (RESEARCH §3 Family 1): the item falls, the player
 * steers, the landing rule swaps (mailbox case / trough word). Pure state +
 * update — node-testable; draw() is the canvas glue. One-touch steering:
 * hold a canvas half, arrows, or the on-screen buttons.
 *
 * Phases: spawn (item appears) -> play (steer + fall) -> landed resolves at
 * LAND_Y: correct -> settle (tile flies into the slot) -> next round;
 * wrong -> bounce -> the round RE-QUEUES to the end (SR rule: the item
 * returns until right) -> spawn.
 *
 * Scene conditions (the scene's own check, PO-locked star model):
 *   B01 — the mailbox flag: UP while zero wrong drops, drops on the first one.
 *   B04 — the feed bags: every wrong drop leaves a bag on the ground; the
 *         yard is clean only at zero mistakes (Зорька eats the wrong bag first). */
(function (global) {
  "use strict";

  var FALL_SPEED = 0.155;   // screen heights / s
  var STEER_SPEED = 0.62;   // screen widths / s while steering
  var SPAWN_Y = -0.09;
  var LAND_Y = 0.775;       // landing row (H fraction) — the slot chips sit below
  var X_MIN = 0.08, X_MAX = 0.92;
  var SPAWN_T = 0.30, SETTLE_T = 0.55, BOUNCE_T = 0.5;
  var TILE = 0.115;         // tile size (W fraction)

  function create(cfg) {
    var st = {
      game: "fall",
      W: cfg.W || 960, H: cfg.H || 540,
      kind: cfg.kind || "letter",        // letter | animal
      slots: cfg.slots || [],
      queue: (cfg.rounds || []).slice(),
      correct: 0, mistakes: 0, score: 0,
      phase: "spawn", pt: 0, time: 0,
      steer: 0, events: [],
      item: null, landed: null,
      requeue: false,                       // wrong drop: the round returns to the END (SR rule)
      bags: [],                          // B04: wrong drops leave bags on the ground
      flagUp: true,                      // B01: the mailbox flag state
      total: (cfg.rounds || []).length,
      done: false
    };
    st.item = spawn(st);
    emit(st, { ev: "spawn", round: st.item.round });
    return st;
  }

  function emit(st, e) { e.t = st.time; st.events.push(e); }
  function drainEvents(st) { var e = st.events; st.events = []; return e; }

  function spawn(st) {
    return { round: st.queue[0], x: 0.5, y: SPAWN_Y };
  }

  function slotIndexAt(st, x) {
    var best = -1, bestD = 1e9;
    for (var i = 0; i < st.slots.length; i++) {
      var s = st.slots[i];
      if (x >= s.x0 && x <= s.x1) return i;
      var c = (s.x0 + s.x1) / 2, d = Math.abs(x - c);
      if (d < bestD) { bestD = d; best = i; }
    }
    return best;
  }

  function isCorrect(st, round, slotIdx) {
    var slot = st.slots[slotIdx];
    if (!slot) return false;
    if (round.kind === "letter") {
      // B01: big letter -> big box, small letter -> small box
      var want = round.show === round.pair.up ? "big" : "small";
      return slot.id === want;
    }
    // B04: the round carries per-slot correctness (correct + 2 distractors)
    return !!(round.slots && round.slots[slotIdx] && round.slots[slotIdx].correct);
  }

  function advance(st) {
    if (st.requeue) {
      // SR rule: the wrong round returns — to the END of the queue
      var r = st.queue.shift();
      st.queue.push(r);
      st.requeue = false;
    } else {
      st.queue.shift();
    }
    if (!st.queue.length) {
      st.done = true;
      st.phase = "done";
      emit(st, { ev: "clear", score: st.score, mistakes: st.mistakes, correct: st.correct });
      return;
    }
    st.item = spawn(st);
    st.phase = "spawn"; st.pt = 0;
    emit(st, { ev: "round", round: st.item.round, done: st.correct, total: st.total });
  }

  function update(st, input, dt) {
    if (st.done || st.phase === "done") return st;
    input = input || {};
    dt = Math.min(dt || 0, 0.1);
    st.time += dt; st.pt += dt;
    // steering: held state every frame (keyboard + pointer halves merged by the host)
    var steer = 0;
    if (input.left && !input.right) steer = -1;
    if (input.right && !input.left) steer = 1;
    st.steer = steer;

    if (st.phase === "spawn") {
      st.item.y = SPAWN_Y;
      if (st.pt >= SPAWN_T) { st.phase = "play"; st.pt = 0; }
      return st;
    }
    if (st.phase === "play") {
      st.item.x = Math.max(X_MIN, Math.min(X_MAX, st.item.x + steer * STEER_SPEED * dt));
      st.item.y += FALL_SPEED * dt;
      if (st.item.y >= LAND_Y) {
        st.item.y = LAND_Y;
        var slotIdx = slotIndexAt(st, st.item.x);
        var ok = isCorrect(st, st.item.round, slotIdx);
        st.landed = { slotIdx: slotIdx, correct: ok, t: st.time, x: st.item.x };
        if (ok) {
          st.correct += 1; st.score += 10;
          emit(st, { ev: "landed", correct: true, slotIdx: slotIdx, round: st.item.round });
          st.phase = "settle"; st.pt = 0;
        } else {
          st.mistakes += 1;
          st.requeue = true;
          if (st.kind === "animal") st.bags.push({ x: st.item.x, t: st.time });
          if (st.kind === "letter") st.flagUp = false;
          emit(st, { ev: "landed", correct: false, slotIdx: slotIdx, round: st.item.round });
          st.phase = "bounce"; st.pt = 0;
        }
      }
      return st;
    }
    if (st.phase === "settle") {
      if (st.pt >= SETTLE_T) advance(st);
      return st;
    }
    if (st.phase === "bounce") {
      if (st.pt >= BOUNCE_T) advance(st);
      return st;
    }
    return st;
  }

  // bounce arc height (0..1 progress -> offset)
  function bounceArc(p) { return Math.sin(Math.min(1, Math.max(0, p)) * Math.PI) * 0.11; }

  // ---- host helpers ----
  function currentRound(st) { return st.item ? st.item.round : (st.queue[0] || null); }
  function progress(st) { return { done: st.correct, total: st.total, mistakes: st.mistakes, score: st.score }; }
  function counterInfo() { return null; }   // fall family: the host shows progress
  function promptInfo(st) {
    var r = currentRound(st);
    if (!r) return { main: "", gloss: "", speak: "" };
    if (r.kind === "letter") {
      var big = r.show === r.pair.up;
      return { main: r.show, gloss: r.pair.name + (big ? " · большая" : " · малая"), speak: r.pair.name };
    }
    return { main: r.animal.ru, gloss: r.animal.en, speak: r.animal.ru };
  }

  // ---- draw ----
  function draw(ctx, st, assets) {
    assets = assets || {};
    var W = st.W, H = st.H;
    // background
    if (assets.bg && assets.bg.complete && assets.bg.naturalWidth) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(assets.bg, 0, 0, W, H);
    } else {
      var g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, "#22304a"); g.addColorStop(1, "#141d2c");
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }
    // landing ghost over the slot under the item (the engine's dashed preview)
    if (st.phase === "play" && st.item) {
      var si = slotIndexAt(st, st.item.x);
      var sl = st.slots[si];
      if (sl) {
        ctx.save();
        ctx.globalAlpha = 0.5;
        ctx.strokeStyle = "#fdf6ea";
        ctx.setLineDash([7, 5]);
        ctx.lineWidth = 2;
        ctx.strokeRect(sl.x0 * W + 4, LAND_Y * H - 6, (sl.x1 - sl.x0) * W - 8, 0.16 * H);
        ctx.restore();
      }
    }
    // B04: bags on the ground
    st.bags.forEach(function (b) {
      var bx = b.x * W, by = 0.925 * H;
      ctx.fillStyle = "#814E31";
      ctx.fillRect(bx - 13, by - 16, 26, 18);
      ctx.fillStyle = "#5d3823";
      ctx.fillRect(bx - 13, by - 16, 26, 4);
      ctx.fillStyle = "#c8ab1a";
      ctx.fillRect(bx - 4, by - 20, 8, 5);
    });
    // the item tile
    if (st.item && st.phase !== "done") {
      var it = st.item, x, y, s = TILE * W;
      if (st.phase === "settle" && st.landed) {
        // fly into the slot chip and shrink
        var sl2 = st.slots[st.landed.slotIdx];
        var p = Math.min(1, st.pt / SETTLE_T);
        var tx = ((sl2.x0 + sl2.x1) / 2) * W, ty = 0.85 * H;
        x = it.x * W + (tx - it.x * W) * p;
        y = LAND_Y * H + (ty - LAND_Y * H) * p;
        s = s * (1 - 0.35 * p);
      } else if (st.phase === "bounce") {
        x = it.x * W;
        y = LAND_Y * H - bounceArc(st.pt / BOUNCE_T) * H;
      } else {
        x = it.x * W; y = it.y * H;
      }
      tile(ctx, x - s / 2, y - s / 2, s, s, it.round, assets, st.kind);
    }
    // B01: the mailbox flag (top-left of the big box) — UP while clean
    if (st.kind === "letter" && st.slots.length === 2) {
      var big = st.slots[0];
      var fx = (big.x0 + 0.02) * W, fy = LAND_Y * H - 0.10 * H;
      ctx.fillStyle = "#3a4c6e";
      ctx.fillRect(fx, fy, 3, 0.115 * H);
      ctx.fillStyle = st.flagUp ? "#C1121F" : "#6e6e6e";
      ctx.beginPath();
      if (st.flagUp) {
        ctx.moveTo(fx + 3, fy); ctx.lineTo(fx + 3 + 0.045 * W, fy + 0.022 * H); ctx.lineTo(fx + 3, fy + 0.044 * H);
      } else {
        ctx.moveTo(fx + 3, fy); ctx.lineTo(fx + 3 + 0.045 * W, fy + 0.012 * H); ctx.lineTo(fx + 3, fy + 0.03 * H);
      }
      ctx.closePath(); ctx.fill();
    }
  }

  // the shared tile: cream block, bevel, letter text or icon sprite
  function tile(ctx, x, y, s, s2, round, assets, kind) {
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.fillRect(x + 4, y + 4, s, s);
    ctx.fillStyle = "#fdf6ea";
    ctx.fillRect(x, y, s, s);
    var bev = Math.max(2, Math.round(s * 0.06));
    ctx.fillStyle = "rgba(255,255,255,0.55)";
    ctx.fillRect(x, y, s, bev); ctx.fillRect(x, y, bev, s);
    ctx.fillStyle = "rgba(0,0,0,0.4)";
    ctx.fillRect(x, y + s - bev, s, bev); ctx.fillRect(x + s - bev, y, bev, s);
    ctx.strokeStyle = "#16121c"; ctx.lineWidth = 2;
    ctx.strokeRect(x + 1, y + 1, s - 2, s - 2);
    if (kind === "letter" || (round && round.kind === "letter")) {
      ctx.fillStyle = "#16121c";
      ctx.font = "800 " + Math.round(s * 0.6) + "px Inter, system-ui, sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(round.show, x + s / 2, y + s / 2 + s * 0.03);
    } else if (round && round.kind === "animal" && assets.icons && assets.icons[round.animal.icon]) {
      var img = assets.icons[round.animal.icon];
      if (img.complete && img.naturalWidth) {
        var isz = s * 0.74;
        ctx.drawImage(img, x + (s - isz) / 2, y + (s - isz) / 2, isz, isz);
      }
    }
  }

  global.PadezhBasicFall = {
    create: create, update: update, draw: draw,
    drainEvents: drainEvents, currentRound: currentRound, progress: progress,
    counterInfo: counterInfo, promptInfo: promptInfo,
    slotIndexAt: slotIndexAt, isCorrect: isCorrect,
    LAND_Y: LAND_Y, SPAWN_T: SPAWN_T, SETTLE_T: SETTLE_T, BOUNCE_T: BOUNCE_T
  };
})(typeof window !== "undefined" ? window : globalThis);