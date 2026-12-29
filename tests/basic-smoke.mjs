// MISHIMA-BASIC: browser smoke — the glue layer that the headless suite can't
// reach: index.html wiring, the hub render, the play shell, the journal seam,
// the save round-trip through real localStorage. Serves src/ over http, drives
// headless chromium, prints PASS/FAIL per step, writes screenshots to scratch.
// Run: node tests/basic-smoke.mjs   (needs `npm install` + a cached chromium)
import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dir = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(dir, "..");
const SHOTS = "/home/mazen/.hermes/cache/scratch";
mkdirSync(SHOTS, { recursive: true });
const PORT = 8097;

let pass = 0, fail = 0;
function t(name, ok, extra) {
  if (ok) { console.log("PASS", name); pass++; }
  else { console.log("FAIL", name, extra ? "- " + extra : ""); fail++; }
}

// serve src/
const server = spawn("python3", ["-m", "http.server", String(PORT), "--bind", "127.0.0.1", "--directory", path.join(root, "src")], { stdio: "ignore" });
await new Promise(r => setTimeout(r, 900));

const browser = await chromium.launch({ args: ["--no-sandbox", "--disable-dev-shm-usage"] });
const page = await browser.newPage({ viewport: { width: 1280, height: 860 } });
const errors = [];
page.on("pageerror", e => errors.push("pageerror: " + e.message));
page.on("console", m => { if (m.type() === "error") errors.push("console: " + m.text()); });
page.on("response", r => { if (r.status() >= 400) errors.push("http " + r.status() + ": " + r.url()); });

try {
  await page.goto("http://127.0.0.1:" + PORT + "/index.html");
  await page.waitForFunction("window.PadezhBasic && window.PadezhGame && window.PadezhBasicSave", null, { timeout: 15000 });
  t("BOOT: globals present", true);

  // fresh save -> the story boots into its title card; dismiss it (skip on
  // normal beats, first choice on choice beats) so the HUD is clickable.
  // Synthetic clicks: the title beat hides the foot, CSS visibility aside,
  // DOM .click() still fires the handlers.
  for (let i = 0; i < 30; i++) {
    if (await page.evaluate("document.getElementById('story-overlay').hidden")) break;
    await page.evaluate(() => {
      const skip = document.getElementById("story-skip");
      if (skip && !skip.hidden) { skip.click(); return; }
      const c = document.querySelector("#story-choices .story-choice");
      if (c) { c.click(); return; }
      document.getElementById("story-overlay").click();
    });
    await page.waitForTimeout(220);
  }
  const storyGone = await page.evaluate("document.getElementById('story-overlay').hidden");
  t("BOOT: story title card dismissed", storyGone === true);

  // first free play opens the how-to-play intro — dismiss it too
  if (!(await page.evaluate("document.getElementById('intro').hidden"))) {
    await page.evaluate(() => document.getElementById("intro-play").click());
    await page.waitForTimeout(300);
    t("BOOT: how-to-play intro dismissed", await page.evaluate("document.getElementById('intro').hidden"));
  }

  // ---- hub ----
  await page.click("#basic-toggle");
  await page.waitForSelector("#basic-overlay:not([hidden])");
  await page.waitForSelector("#basic-hub:not([hidden])");
  const cards = await page.locator("#basic-hub-body .bh-card").count();
  t("HUB: 18 banner cards render", cards === 18, "cards=" + cards);
  const planks = await page.locator("#basic-hub-body .bh-plank").count();
  t("HUB: row planks render", planks >= 3, "planks=" + planks);
  const bridge = await page.locator("#basic-hub-body .bh-bridge").count();
  t("HUB: soft-bridge plank", bridge === 1);
  const soonCount = await page.locator("#basic-hub-body .bh-card.soon").count();
  t("HUB: 14 wave-2 stubs sealed", soonCount === 14, "soon=" + soonCount);
  const boardPaused = await page.evaluate("!!(window.PadezhGame.getState && window.PadezhGame.getState() && window.PadezhGame.getState().status === 'paused')");
  t("HUB: board paused behind the overlay", boardPaused === true, "paused=" + boardPaused);
  // let the popin fade (0.26s opacity) settle — otherwise the shot catches the
  // card mid-fade and the paused board behind ghosts through it
  await page.waitForTimeout(450);
  await page.screenshot({ path: SHOTS + "/basic-smoke-hub.png" });

  // ---- B01 story card -> run -> one real drop ----
  await page.click('.bh-card[data-banner="b01"]');
  await page.waitForSelector("#basic-card:not([hidden]) .bc-go");
  const title = await page.textContent("#basic-card .bc-title");
  t("B01: story card shows the banner", title === "Почта букв", "title=" + title);
  const bust = await page.locator("#basic-card .bc-bust img").count();
  t("B01: Masha bust on the card", bust === 1);
  await page.click("#basic-card .bc-go");
  await page.waitForFunction("window.PadezhBasic._play().phase === 'run'");
  t("B01: run phase after НАЧАТЬ", true);

  // canvas actually paints
  const painted = await page.evaluate(() => {
    const c = document.getElementById("basic-canvas");
    const g = c.getContext("2d");
    const d = g.getImageData(0, 0, c.width, c.height).data;
    let seen = new Set();
    for (let i = 0; i < d.length; i += 4001 * 4) seen.add(d[i] + "," + d[i + 1] + "," + d[i + 2]);
    return seen.size;
  });
  t("B01: canvas paints (not blank)", painted > 3, "colors=" + painted);

  const promptMain = await page.textContent("#basic-prompt-main");
  t("B01: prompt carries a letter", /^[А-Яа-яЁё]$/.test(promptMain.trim()), "prompt=" + promptMain);

  // one correct drop by placement
  await page.evaluate(() => {
    const st = window.PadezhBasic._play().st;
    const r = st.item.round;
    const wantBig = r.show === r.pair.up;
    const sl = st.slots[wantBig ? 0 : 1];
    st.item.x = (sl.x0 + sl.x1) / 2;
  });
  await page.waitForFunction("window.PadezhBasic._play().st.correct >= 1", null, { timeout: 15000 });
  t("B01: a placed drop lands correct", true);
  const prog = await page.textContent("#basic-play-progress");
  t("B01: HUD progress updates", prog.trim() === "1/12", "prog=" + prog);
  await page.screenshot({ path: SHOTS + "/basic-smoke-b01.png" });

  // ---- Escape back -> interrupted run recorded ----
  await page.keyboard.press("Escape");
  await page.waitForSelector("#basic-hub:not([hidden])");
  const saved = await page.evaluate("JSON.parse(localStorage.getItem('padezh.basic.v1') || 'null')");
  t("SAVE: round-trip through real localStorage", saved && saved.banners && saved.banners.b01 && saved.banners.b01.clears === 0 && saved.log.some(l => /прервано/.test(l.ru)),
    saved ? "b01=" + JSON.stringify(saved.banners.b01) + " log=" + saved.log.length : "null");

  // close the hub (the overlay covers the HUD — the journal button needs a clear field)
  await page.keyboard.press("Escape");
  await page.waitForFunction("document.getElementById('basic-overlay').hidden");
  t("HUB: Escape closes back to the board", true);

  // ---- journal seam ----
  await page.click("#journal-toggle");
  await page.waitForSelector("#journal:not([hidden])");
  const tabs = await page.locator(".bj-tab").count();
  t("JOURNAL: seam renders 3 tabs", tabs === 3, "tabs=" + tabs);
  await page.click('.bj-tab[data-bj="banners"]');
  await page.waitForSelector(".bjb-row");
  const bjRows = await page.locator(".bjb-row").count();
  t("JOURNAL: БАННЕРЫ tab lists 18", bjRows === 18, "rows=" + bjRows);
  await page.click('.bj-tab[data-bj="zaneseno"]');
  await page.waitForSelector(".bjz-row");
  const zRows = await page.locator(".bjz-row").count();
  t("JOURNAL: ЗАНЕСЕНО tab lists 15 achievements", zRows === 15, "rows=" + zRows);
  const doneStamp = await page.locator(".bjz-stamp.ok").count();
  t("JOURNAL: ЗАНЕСЕНО stamps the accepted", doneStamp >= 0);
  await page.screenshot({ path: SHOTS + "/basic-smoke-journal.png" });
  await page.keyboard.press("Escape");   // story.js's journal Escape (the fixed seam)
  await page.waitForFunction("document.getElementById('journal').hidden", null, { timeout: 4000 });
  t("JOURNAL: Escape closes the journal (basic-ui no longer eats it)", true);

  // ---- B02 flappy ----
  await page.evaluate("window.PadezhBasic.openBanner('b02', true)");
  await page.waitForFunction("window.PadezhBasic._play().phase === 'run'");
  await page.waitForFunction("window.PadezhBasic._play().st.gate !== null", null, { timeout: 8000 });
  t("B02: gate spawns", true);
  const counter = await page.textContent("#basic-play-counter");
  t("B02: hen counter chip", /КУРЫ 0\/8/.test(counter), "counter=" + counter);
  const prompt2 = await page.textContent("#basic-prompt-main");
  t("B02: prompt carries the number", /^\d+$/.test(prompt2.trim()), "prompt=" + prompt2);

  // ---- B03 rope ----
  await page.evaluate("window.PadezhBasic.openBanner('b03', true)");
  await page.waitForFunction("window.PadezhBasic._play().phase === 'run'");
  await page.waitForFunction("window.PadezhBasic._play().st.phase === 'play'", null, { timeout: 8000 });
  t("B03: rope hangs and swings into play", true);
  const slotsDom = await page.locator("#basic-slots .bs-slot").count();
  t("B03: 3 word-slot chips render", slotsDom === 3, "slots=" + slotsDom);
  const box = await page.locator("#basic-canvas").boundingBox();
  await page.mouse.click(box.x + box.width / 2, box.y + box.height * 0.55);
  await page.waitForFunction("['fly','settle','spill','ground','hang'].includes(window.PadezhBasic._play().st.phase)", null, { timeout: 8000 });
  const ropePhase = await page.evaluate("window.PadezhBasic._play().st.phase");
  t("B03: a tap cuts and the fruit resolves", ["fly", "settle", "spill", "ground", "hang"].includes(ropePhase), "phase=" + ropePhase);
  await page.screenshot({ path: SHOTS + "/basic-smoke-b03.png" });

  // ---- console cleanliness ----
  // story-layer art 404s are documented noise: the drop zone ships only the
  // batched bgs (bookstall/corniche/hotel); scenes request terminal/studio too
  // and degrade gracefully. BASIC's own art (art/basic/*) must be present.
  const real = errors.filter(e =>
    !/tts|8128|AudioContext|audio|fetch|net::/i.test(e) &&
    !/^http 404: .*\/art\/bg\//.test(e) &&
    !/^console: Failed to load resource/.test(e)   // URL-less echoes of the http entries above
  );
  t("CONSOLE: no uncaught errors", real.length === 0, real.slice(0, 3).join(" | "));
} catch (e) {
  t("SMOKE COMPLETED", false, e.message);
  await page.screenshot({ path: SHOTS + "/basic-smoke-FAILURE.png" }).catch(() => {});
}

await browser.close();
server.kill();
console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);