/* MISHIMA-BASIC: CUT THE ROPE — B03 «Огород папушки».
 * RESEARCH §3 Family 4: a hand-rolled verlet rope (~100 lines, zero deps —
 * the recommended first pass, Matter.js only if swing fidelity ever demands
 * it). The fruit hangs on a wind-swayed rope over three word slots; one tap
 * cuts the rope nearest the tap, the fruit flies with its verlet velocity and
 * lands — slot (correct/wrong) or ground (miss). Wrong -> the round re-queues
 * (SR rule) and the fruit is re-hung.
 *
 * Fixed substeps (1/120 s) keep the verlet stable under variable frame dt.
 * Sittings: fruits, then vegetables — each keeps its own queue (a mistake
 * comes back inside its own category). The basket counter is the scene
 * condition: it banks one per round and spills one per wrong drop — full only
 * when nothing spilled. */
(function (global) {
  "use strict";

  var SEG = 9;                 // rope segments
  var ROPE_LEN = 0.52;         // rope rest length (H fraction)
  var ANCHOR_X = 0.5, ANCHOR_Y = 0.09;
  var GRAV = 2.0;              // H units / s^2 (points and fruit)
  var WIND_BASE = 0.55;        // horizontal accel, base (x g)
  var WIND_AMP = 0.85;         // extra accel amplitude at the fruit end (x g)
  var WIND_PERIOD = 3.6;       // s
  var DAMP = 0.995;
  var ITER = 3;
  var SDT = 1 / 120;           // fixed substep
  var FRUIT_S = 0.10;          // fruit tile size (W fraction)
  var SLOT_Y = 0.845;          // slot row (H fraction)
  var GROUND_Y = 0.94;
  var SETTLE_T = 0.45, SPILL_T = 0.55, GROUND_T = 0.7, HANG_T = 0.45;
  var FRUIT_MASS = 2.5;        // the fruit droops and swings heavier than the rope

  function create(cfg) {
    var W = cfg.W || 960, H = cfg.H || 540;
    var st = {
      game: "rope",
      W: W, H: H,
      slots: cfg.slots || [],
      sits: [], si: 0,
      pts: [], rest: ROPE_LEN * H / SEG,
      ax: ANCHOR_X * W, ay: ANCHOR_Y * H,
      phase: "hang", pt: 0, time: 0, acc: 0,
      windPhase: (cfg.phase || 0),
      correct: 0, mistakes: 0, slipped: 0, score: 0,
      banked: {},
      fruit: null,             // {x,y,vx,vy,round} while flying
      debris: [],              // cut rope points falling
      cutFx: null,             // {x,y,t} snip flash
      cutAt: null,             // segment index the cut landed on
      landed: null,
      events: [],
      total: 0, done: false
    };
    (cfg.sittings || []).forEach(function (s) {
      st.sits.push({ label: s.label, total: s.rounds.length, queue: s.rounds.slice(), banked: 0, slipped: 0 });
      st.total += s.rounds.length;
    });
    resetRope(st);
    emit(st, { ev: "spawn" });
    return st;
  }

  function emit(st, e) { e.t = st.time; st.events.push(e); }
  function drainEvents(st) { var e = st.events; st.events = []; return e; }
  function curSit(st) { return st.sits[st.si] || null; }

  function resetRope(st) {
    st.pts = [];
    for (var i = 0; i <= SEG; i++) {
      var x = st.ax, y = st.ay + i * st.rest;
      st.pts.push({ x: x, y: y, px: x, py: y });
    }
    st.fruit = null;
    st.debris = [];
    st.landed = null;
    st.cutAt = null;
  }

  function fruitPoint(st) { return st.pts[SEG]; }

  function verletStep(st, h) {
    var gpx = GRAV * st.H;
    var wind = Math.sin(2 * Math.PI * st.time / WIND_PERIOD + st.windPhase);
    for (var i = 1; i <= SEG; i++) {
      var p = st.pts[i];
      var vx = (p.x - p.px) * DAMP;
      var vy = (p.y - p.py) * DAMP;
      p.px = p.x; p.py = p.y;
      var wa = (WIND_BASE + WIND_AMP * (i / SEG)) * gpx * wind;
      p.x += vx + wa * h * h;
      p.y += vy + gpx * h * h;
    }
    // constraints
    for (var k = 0; k < ITER; k++) {
      for (var j = 0; j < SEG; j++) {
        var a = st.pts[j], b = st.pts[j + 1];
        var dx = b.x - a.x, dy = b.y - a.y;
        var dist = Math.sqrt(dx * dx + dy * dy) || 0.0001;
        var diff = (dist - st.rest) / dist;
        if (j === 0) {           // anchor pinned: the fruit end takes it all
          b.x -= dx * diff; b.y -= dy * diff;
        } else if (j === SEG - 1) {   // mass-weighted: the fruit resists
          var wb = 1 / (FRUIT_MASS + 1);   // fruit weight
          a.x += dx * diff * (1 - wb); a.y += dy * diff * (1 - wb);
          b.x -= dx * diff * wb; b.y -= dy * diff * wb;
        } else {
          a.x += dx * diff * 0.5; a.y += dy * diff * 0.5;
          b.x -= dx * diff * 0.5; b.y -= dy * diff * 0.5;
        }
      }
    }
  }

  function slotIndexAt(st, x) {
    for (var i = 0; i < st.slots.length; i++) {
      var s = st.slots[i];
      if (x >= s.x0 * st.W && x <= s.x1 * st.W) return i;
    }
    return -1;   // rope family: gaps between slots are the ground (no nearest-fallback)
  }

  function isCorrect(st, round, slotIdx) {
    return !!(round.slots && round.slots[slotIdx] && round.slots[slotIdx].correct);
  }

  function advance(st) {
    var sit = curSit(st);
    sit.queue.shift();
    if (!sit.queue.length) {
      if (st.si < st.sits.length - 1) {
        st.si += 1;
        st.windPhase = (st.windPhase + 1.7) % (2 * Math.PI);
        emit(st, { ev: "sitting", index: st.si, label: curSit(st).label });
      } else {
        st.done = true; st.phase = "done";
        emit(st, { ev: "clear", score: st.score, mistakes: st.mistakes, correct: st.correct, slipped: st.slipped });
        return;
      }
    }
    resetRope(st);
    st.phase = "hang"; st.pt = 0;
    emit(st, { ev: "round", round: curSit(st).queue[0], done: st.correct, total: st.total });
  }

  function requeueAndHang(st) {
    var sit = curSit(st);
    var r = sit.queue.shift();
    sit.queue.push(r);
    resetRope(st);
    st.phase = "hang"; st.pt = 0;
    emit(st, { ev: "rehang", round: r });
  }

  function doCut(st, cx, cy) {
    // cut the segment nearest the tap; a far tap cuts mid-rope
    var best = -1, bestD = 1e9;
    for (var i = 0; i < SEG; i++) {
      var a = st.pts[i], b = st.pts[i + 1];
      var d = distToSeg(cx, cy, a, b);
      if (d < bestD) { bestD = d; best = i; }
    }
    if (bestD > 0.25 * st.W) best = Math.floor(SEG / 2);
    st.cutAt = best;
    st.cutFx = { x: cx, y: cy, t: st.time };
    emit(st, { ev: "cut", x: cx, y: cy, cutIdx: best });
    // debris: rope points below the cut (the fruit point becomes the projectile)
    for (var j = best + 1; j < SEG; j++) {
      var p = st.pts[j];
      st.debris.push({ x: p.x, y: p.y, vx: (p.x - p.px) / SDT, vy: (p.y - p.py) / SDT, t: st.time });
    }
    var fp = fruitPoint(st);
    st.fruit = {
      x: fp.x, y: fp.y,
      vx: (fp.x - fp.px) / SDT,
      vy: (fp.y - fp.py) / SDT,
      round: curSit(st).queue[0]
    };
    st.phase = "fly";
  }

  function distToSeg(px, py, a, b) {
    var dx = b.x - a.x, dy = b.y - a.y;
    var l2 = dx * dx + dy * dy;
    if (l2 === 0) return Math.sqrt((px - a.x) * (px - a.x) + (py - a.y) * (py - a.y));
    var t = ((px - a.x) * dx + (py - a.y) * dy) / l2;
    t = Math.max(0, Math.min(1, t));
    var qx = a.x + t * dx, qy = a.y + t * dy;
    return Math.sqrt((px - qx) * (px - qx) + (py - qy) * (py - qy));
  }

  function update(st, input, dt) {
    if (st.done || st.phase === "done") return st;
    input = input || {};
    dt = Math.min(dt || 0, 0.1);
    st.time += dt; st.pt += dt;

    if (st.phase === "hang") {
      st.acc += dt;
      var steps = 0;
      while (st.acc >= SDT && steps < 10) { st.acc -= SDT; verletStep(st, SDT); steps++; }
      if (steps === 10) st.acc = 0;
      if (st.pt >= HANG_T) { st.phase = "play"; st.pt = 0; }
      if (input.cut) doCut(st, input.cutX == null ? st.ax : input.cutX, input.cutY == null ? st.ay + st.rest * 4 : input.cutY);
      return st;
    }
    if (st.phase === "play") {
      st.acc += dt;
      var steps2 = 0;
      while (st.acc >= SDT && steps2 < 10) { st.acc -= SDT; verletStep(st, SDT); steps2++; }
      if (steps2 === 10) st.acc = 0;
      if (input.cut) doCut(st, input.cutX == null ? st.ax : input.cutX, input.cutY == null ? (st.ay + st.rest * 4) : input.cutY);
      return st;
    }
    if (st.phase === "fly") {
      var f = st.fruit;
      var gpx = GRAV * st.H;
      f.vy += gpx * dt;
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.vx *= 0.999;
      // debris falls
      st.debris.forEach(function (d) { d.vy += gpx * dt; d.x += d.vx * dt; d.y += d.vy * dt; });
      st.debris = st.debris.filter(function (d) { return d.y < st.H + 30 && st.time - d.t < 1.2; });
      // slot row?
      if (f.y >= SLOT_Y * st.H) {
        var si = slotIndexAt(st, f.x);
        if (si >= 0) {
          var ok = isCorrect(st, f.round, si);
          st.landed = { slotIdx: si, correct: ok, t: st.time, x: f.x, y: f.y };
          if (ok) {
            st.correct += 1; st.score += 10;
            var sit = curSit(st);
            if (!st.banked[f.round.id]) { st.banked[f.round.id] = 1; sit.banked += 1; }
            emit(st, { ev: "landed", correct: true, slotIdx: si, round: f.round });
            st.phase = "settle"; st.pt = 0;
          } else {
            st.mistakes += 1; st.slipped += 1;
            curSit(st).slipped += 1;
            emit(st, { ev: "landed", correct: false, slotIdx: si, round: f.round });
            st.phase = "spill"; st.pt = 0;
          }
          return st;
        }
      }
      // ground?
      if (f.y >= GROUND_Y * st.H) {
        f.y = GROUND_Y * st.H;
        f.vx *= 0.86;
        emit(st, { ev: "ground", round: f.round });
        st.mistakes += 1; st.slipped += 1;
        curSit(st).slipped += 1;
        st.phase = "ground"; st.pt = 0;
      }
      return st;
    }
    if (st.phase === "settle") {
      if (st.pt >= SETTLE_T) advance(st);
      return st;
    }
    if (st.phase === "spill") {
      if (st.pt >= SPILL_T) requeueAndHang(st);
      return st;
    }
    if (st.phase === "ground") {
      var f2 = st.fruit;
      if (f2) { f2.x += f2.vx * dt; f2.vx *= 0.9; }
      if (st.pt >= GROUND_T) requeueAndHang(st);
      return st;
    }
    return st;
  }

  // ---- host helpers ----
  function currentRound(st) {
    if (st.fruit) return st.fruit.round;
    var sit = curSit(st);
    return sit ? sit.queue[0] : null;
  }
  function progress(st) { return { done: st.correct, total: st.total, mistakes: st.mistakes, score: st.score }; }
  function counterInfo(st) {
    var banked = 0, total = 0;
    st.sits.forEach(function (s) { banked += s.banked; total += s.total; });
    var sit = curSit(st);
    return { label: "КОРЗИНА", value: banked, total: total, sitLabel: sit ? sit.label : "" };
  }
  function promptInfo(st) {
    var r = currentRound(st);
    if (!r) return { main: "", gloss: "", speak: "" };
    return { main: r.item.ru, gloss: r.item.en + " · " + (r.item.cat === "fruit" ? "фрукт" : "овощ"), speak: r.item.ru };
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
      g.addColorStop(0, "#416239"); g.addColorStop(1, "#265C42");
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }
    // timing ghost: dashed outline over the slot nearest the fruit while it hangs/swings
    if ((st.phase === "hang" || st.phase === "play") && st.pts.length) {
      var fp = fruitPoint(st);
      var near = -1, nd = 1e9;
      for (var i = 0; i < st.slots.length; i++) {
        var c = ((st.slots[i].x0 + st.slots[i].x1) / 2) * W;
        var d = Math.abs(fp.x - c);
        if (d < nd) { nd = d; near = i; }
      }
      var sl = st.slots[near];
      if (sl) {
        ctx.save();
        ctx.globalAlpha = 0.45;
        ctx.strokeStyle = "#fdf6ea";
        ctx.setLineDash([7, 5]);
        ctx.lineWidth = 2;
        ctx.strokeRect(sl.x0 * W + 4, SLOT_Y * H - 4, (sl.x1 - sl.x0) * W - 8, 0.13 * H);
        ctx.restore();
      }
    }
    // anchor beam + pin
    ctx.fillStyle = "#3A4C6E";
    ctx.fillRect(st.ax - 0.07 * W, st.ay - 12, 0.14 * W, 12);
    ctx.fillStyle = "#C8AB1A";
    ctx.beginPath(); ctx.arc(st.ax, st.ay, 5, 0, Math.PI * 2); ctx.fill();
    // rope: attached portion (hang/play) or the stub left after the cut
    if (st.phase === "hang" || st.phase === "play") {
      drawRope(ctx, st.pts, 0, SEG, 1);
    } else if (st.phase !== "done") {
      drawRope(ctx, st.pts, 0, st.cutAt == null ? Math.floor(SEG / 2) : st.cutAt, 1);
    }
    // debris
    st.debris.forEach(function (d) {
      var age = (st.time - d.t) / 1.2;
      ctx.globalAlpha = Math.max(0, 1 - age);
      ctx.fillStyle = "#8a6d3b";
      ctx.fillRect(d.x - 2, d.y - 2, 4, 8);
      ctx.globalAlpha = 1;
    });
    // cut flash
    if (st.cutFx && st.time - st.cutFx.t < 0.18) {
      ctx.strokeStyle = "#fdf6ea";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(st.cutFx.x - 9, st.cutFx.y - 9); ctx.lineTo(st.cutFx.x + 9, st.cutFx.y + 9);
      ctx.moveTo(st.cutFx.x + 9, st.cutFx.y - 9); ctx.lineTo(st.cutFx.x - 9, st.cutFx.y + 9);
      ctx.stroke();
    }
    // the fruit
    var f = st.fruit;
    var s = FRUIT_S * W;
    if ((st.phase === "fly" || st.phase === "settle" || st.phase === "spill" || st.phase === "ground") && f) {
      var fx = f.x, fy = f.y, rot = 0;
      if (st.phase === "settle" && st.landed) {
        var sl2 = st.slots[st.landed.slotIdx];
        var p = Math.min(1, st.pt / SETTLE_T);
        fx = f.x + (((sl2.x0 + sl2.x1) / 2) * W - f.x) * p;
        fy = f.y + (SLOT_Y * H - f.y) * p;
      }
      if (st.phase === "fly") rot = Math.max(-0.35, Math.min(0.35, f.vx / 900));
      ctx.save();
      ctx.translate(fx, fy);
      ctx.rotate(rot);
      fruitTile(ctx, -s / 2, -s / 2, s, f.round, assets);
      ctx.restore();
    } else if (st.phase === "hang" || st.phase === "play") {
      var fp2 = fruitPoint(st);
      ctx.save();
      ctx.translate(fp2.x, fp2.y + s * 0.35);
      fruitTile(ctx, -s / 2, -s / 2, s, curSit(st) ? curSit(st).queue[0] : null, assets);
      ctx.restore();
    }
  }

  function drawRope(ctx, pts, i0, i1, alpha) {
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = "#8a6d3b";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(pts[i0].x, pts[i0].y);
    for (var i = i0 + 1; i <= i1; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  function fruitTile(ctx, x, y, s, round, assets) {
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
    var icon = round && round.item && assets.icons ? assets.icons[round.item.icon] : null;
    if (icon && icon.complete && icon.naturalWidth) {
      var isz = s * 0.76;
      ctx.drawImage(icon, x + (s - isz) / 2, y + (s - isz) / 2, isz, isz);
    }
  }

  global.PadezhBasicRope = {
    create: create, update: update, draw: draw,
    drainEvents: drainEvents, currentRound: currentRound, progress: progress,
    counterInfo: counterInfo, promptInfo: promptInfo,
    slotIndexAt: slotIndexAt, isCorrect: isCorrect, doCut: doCut,
    SEG: SEG, ROPE_LEN: ROPE_LEN, SDT: SDT,
    SLOT_Y: SLOT_Y, GROUND_Y: GROUND_Y,
    SETTLE_T: SETTLE_T, SPILL_T: SPILL_T, GROUND_T: GROUND_T, HANG_T: HANG_T
  };
})(typeof window !== "undefined" ? window : globalThis);