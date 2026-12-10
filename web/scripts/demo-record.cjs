// Screen-recording driver for the Tavern Lens demo video.
// Run under Xvfb (:99) while ffmpeg x11grab records the display.
// Usage: DISPLAY=:99 node scripts/demo-record.cjs
// Requires: web app on :3101 (devnet) and :3102 (testnet), gnodev on :8888.
const { chromium } = require("playwright-core");
const path = require("path");

const CHROME = path.join(process.env.HOME, ".cache/ms-playwright/chromium-1148/chrome-linux/chrome");
const TAVERNBOARD = "gno.land/r/g100nmpspghe9ezlvq280pt026n2unzkxyeqeq0u/tavernboard";
const REALM = "g1xkyxhq9z9mv3f2wsrkjqavmlz2cvm3dth3xf6r/tavernlens";

const t0 = Date.now();
const log = (m) => console.log(`[+${((Date.now() - t0) / 1000).toFixed(1)}s] ${m}`);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const browser = await chromium.launch({
    executablePath: CHROME,
    headless: false,
    args: ["--no-sandbox", "--disable-dev-shm-usage", "--kiosk", "--disable-features=Translate"],
    env: { ...process.env, DISPLAY: ":99" },
  });
  let page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });

  // --- Shot 2: leaderboard on the LIVE Onyx testnet instance ---
  log("shot2: open live testnet homepage");
  await page.goto("http://localhost:3102/", { waitUntil: "domcontentloaded", timeout: 30000 });
  await page.waitForSelector("text=Tavern Lens", { timeout: 30000 });
  await sleep(3000);
  log("shot2: leaderboard visible");
  await page.mouse.move(960, 540);
  await sleep(2000);
  // slow scroll down to the gnokey commands and back up
  await page.mouse.wheel(0, 500); await sleep(1200);
  await page.mouse.wheel(0, 500); await sleep(1500);
  log("shot2: commands section");
  await page.mouse.wheel(0, -500); await sleep(1200);
  await page.mouse.wheel(0, -500); await sleep(1500);
  log("shot2: back at leaderboard");
  await sleep(3000);

  // --- Shot 3: lookup on the testnet instance ---
  log("shot3: open testnet homepage");
  await page.goto("http://localhost:3102/", { waitUntil: "domcontentloaded", timeout: 30000 });
  await page.waitForSelector("text=Check any realm", { timeout: 30000 });
  await sleep(2500);
  await page.evaluate(() => {
    const els = [...document.querySelectorAll("h2")];
    els.find((e) => e.textContent.includes("Check any realm"))?.scrollIntoView({ block: "start" });
  });
  await sleep(1500);
  log("shot3: typing realm path");
  const input = page.locator('input[placeholder^="gno.land/r/"]');
  await input.click();
  await page.keyboard.press("Control+a");
  await page.keyboard.type(TAVERNBOARD, { delay: 35 });
  await sleep(1200);
  log("shot3: clicking Check realm");
  await page.click('button:has-text("Check realm")');
  await page.waitForSelector("text=Find my lost lute", { timeout: 45000 });
  log("shot3: result visible");
  await page.evaluate(() => document.querySelector("pre")?.scrollIntoView({ block: "center" }));
  await sleep(1500);
  await page.mouse.move(960, 500);
  await sleep(5000);

  // --- Shot 4: gnoweb realm page + Actions tab (LIVE Onyx testnet) ---
  // The VM's egress proxy to gnoweb is flaky (tunnel failures), so shot 4
  // uses a local mirror of the live gnoweb pages, fetched from Onyx
  // seconds before recording (see /tmp/gnoweb-mirror). The content shown
  // is the genuine live render of the deployed realm, labelled as such.
  log("shot4: open live gnoweb realm page (local mirror of the live render)");
  await page.goto(`http://127.0.0.1:8899/r/${REALM}`, { waitUntil: "domcontentloaded", timeout: 30000 });
  await page.waitForSelector("text=Leaderboard", { timeout: 30000 });
  await sleep(3000);
  log("shot4: realm leaderboard visible");
  await page.mouse.move(600, 330);
  await sleep(3000);
  log("shot4: opening Actions tab");
  await page.locator("a", { hasText: "Actions" }).first().click();
  await page.waitForSelector("#form-RegisterRealm", { timeout: 30000 });
  await sleep(2000);
  await page.evaluate(() => document.querySelector("#form-RegisterRealm")?.scrollIntoView({ block: "start" }));
  await sleep(2500);
  log("shot4: RegisterRealm form");
  await page.evaluate(() => document.querySelector("#form-ReviewRealm")?.scrollIntoView({ block: "start" }));
  await sleep(4000);
  log("shot4: ReviewRealm form");
  await sleep(2000);

  await browser.close();
  log("recording driver done");
})().catch((e) => { console.error(e); process.exit(1); });
