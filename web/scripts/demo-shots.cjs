// Demo screenshots for the Tavern Lens video (not part of the shipped app).
// Usage: node scripts/demo-shots.cjs
// Requires: web app on :3102 (live Onyx testnet) and the gnoweb mirror on :8899
// (local mirror of the live gnoweb pages, fetched from Onyx — see README).
const { chromium } = require("playwright-core");
const path = require("path");

const SHELL = path.join(process.env.HOME, ".cache/ms-playwright/chromium_headless_shell-1148/chrome-linux/headless_shell");
const OUT = path.join(__dirname, "..", "..", "public", "screenshots");
const TAVERNBOARD = "gno.land/r/g100nmpspghe9ezlvq280pt026n2unzkxyeqeq0u/tavernboard";
const REALM = "g1xkyxhq9z9mv3f2wsrkjqavmlz2cvm3dth3xf6r/tavernlens";

(async () => {
  const browser = await chromium.launch({ executablePath: SHELL, args: ["--no-sandbox"] });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });

  // 1. Homepage on the live testnet instance: leaderboard with Tavern Lens 5.0/5
  await page.goto("http://localhost:3102/", { waitUntil: "domcontentloaded", timeout: 30000 });
  await page.waitForSelector("text=Tavern Lens", { timeout: 30000 });
  await page.waitForTimeout(2500); // let hydration + fetches settle
  await page.screenshot({ path: path.join(OUT, "01-homepage.png") });

  // 2. Lookup on the testnet instance: live Tavern Quest Board render
  await page.goto("http://localhost:3102/", { waitUntil: "domcontentloaded", timeout: 30000 });
  await page.waitForSelector("text=Check any realm", { timeout: 30000 });
  await page.waitForTimeout(2500); // hydration must finish or the click does nothing
  await page.fill('input[placeholder^="gno.land/r/"]', TAVERNBOARD);
  await page.click('button:has-text("Check realm")');
  await page.waitForSelector("text=Find my lost lute", { timeout: 45000 });
  await page.waitForTimeout(800);
  await page.evaluate(() => document.querySelector("pre")?.scrollIntoView({ block: "center" }));
  await page.waitForTimeout(800);
  await page.screenshot({ path: path.join(OUT, "02-realm-lookup.png") });

  // 3. Realm page on live gnoweb (local mirror of the live render)
  await page.goto(`http://127.0.0.1:8899/r/${REALM}`, { waitUntil: "domcontentloaded", timeout: 30000 });
  await page.waitForSelector("text=Tavern Lens", { timeout: 30000 });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: path.join(OUT, "03-gnoweb-realm.png") });

  // 4. gnoweb Actions ($help) page: RegisterRealm + ReviewRealm forms
  await page.goto(`http://127.0.0.1:8899/r/${REALM}$help`, { waitUntil: "domcontentloaded", timeout: 30000 });
  await page.waitForSelector("#form-RegisterRealm", { timeout: 30000 });
  await page.evaluate(() => document.querySelector("#form-RegisterRealm")?.scrollIntoView({ block: "start" }));
  await page.waitForTimeout(800);
  await page.screenshot({ path: path.join(OUT, "04-gnoweb-actions.png") });

  // 5. gnokey commands section on the live testnet instance
  await page.goto("http://localhost:3102/", { waitUntil: "domcontentloaded", timeout: 30000 });
  await page.waitForSelector("text=Use the board from the command line", { timeout: 30000 });
  await page.evaluate(() => {
    const els = [...document.querySelectorAll("h2")];
    els.find((e) => e.textContent.includes("Use the board"))?.scrollIntoView({ block: "start" });
  });
  await page.waitForTimeout(800);
  await page.screenshot({ path: path.join(OUT, "05-commands.png") });

  await browser.close();
  console.log("demo screenshots done");
})().catch((e) => { console.error(e); process.exit(1); });
