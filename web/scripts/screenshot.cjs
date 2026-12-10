// One-off screenshot script (not part of the shipped app).
// Usage: node scripts/screenshot.mjs
const { chromium } = require("playwright-core");
const path = require("path");

(async () => {
  const browser = await chromium.launch({
    executablePath: path.join(process.env.HOME, ".cache/ms-playwright/chromium_headless_shell-1148/chrome-linux/headless_shell"),
    args: ["--no-sandbox"],
  });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  const out = path.join(__dirname, "..", "..", "public", "screenshots");

  // 1. Tavern Lens homepage (local dev server on 3101)
  await page.goto("http://localhost:3101/", { waitUntil: "domcontentloaded", timeout: 30000 });
  await page.waitForTimeout(3000);
  await page.screenshot({ path: path.join(out, "01-homepage.png") });

  // 2. Lookup section with a live realm loaded
  await page.fill('input[placeholder^="gno.land/r/"]', "gno.land/r/g100nmpspghe9ezlvq280pt026n2unzkxyeqeq0u/tavernboard");
  await page.click('button:has-text("Check realm")');
  await page.waitForTimeout(12000);
  await page.screenshot({ path: path.join(out, "02-realm-lookup.png") });

  await browser.close();
  console.log("screenshots done");
})();
