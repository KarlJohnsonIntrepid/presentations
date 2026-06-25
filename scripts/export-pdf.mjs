import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { spawn, spawnSync } from "node:child_process";
import { chromium } from "playwright";

const root = process.cwd();
const args = process.argv.slice(2);
const deckArgIndex = args.indexOf("--deck");
const requestedDeck = deckArgIndex >= 0 ? args[deckArgIndex + 1] : null;
const outArgIndex = args.indexOf("--out");
const requestedOutFile = outArgIndex >= 0 ? path.resolve(root, args[outArgIndex + 1]) : null;
const port = 4173;
const decksDir = path.join(root, "decks");

function run(command, commandArgs) {
  const result = spawnSync(command, commandArgs, {
    stdio: "inherit",
    shell: false,
  });
  if (result.error) {
    throw result.error;
  }
  if (result.status !== 0) process.exit(result.status ?? 1);
}

async function waitForServer(url) {
  const deadline = Date.now() + 15_000;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
  }
  throw new Error(`Timed out waiting for ${url}`);
}

run(process.execPath, ["scripts/generate-deck-data.mjs"]);
run(process.execPath, ["node_modules/typescript/bin/tsc"]);
run(process.execPath, ["node_modules/vite/bin/vite.js", "build"]);
run(process.execPath, ["scripts/stage-deck-routes.mjs"]);

const decks = requestedDeck
  ? [requestedDeck]
  : fs.readdirSync(decksDir).filter((entry) => fs.existsSync(path.join(decksDir, entry, "deck.json")));

const preview = spawn(process.execPath, ["node_modules/vite/bin/vite.js", "preview", "--host", "127.0.0.1", "--port", String(port)], {
  cwd: root,
  stdio: "ignore",
  shell: false,
});

try {
  const browser = await chromium.launch();
  try {
    for (const deck of decks) {
      const url = `http://127.0.0.1:${port}/${deck}/?print=1`;
      await waitForServer(url);

      const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
      await page.goto(url, { waitUntil: "networkidle" });
      await page.locator(".slide").first().waitFor();
      await page.emulateMedia({ media: "print" });

      const outFile = requestedOutFile ?? path.join(root, "dist", deck, "deck.pdf");
      fs.mkdirSync(path.dirname(outFile), { recursive: true });
      await page.pdf({
        path: outFile,
        width: "13.333in",
        height: "7.5in",
        printBackground: true,
        margin: { top: "0", right: "0", bottom: "0", left: "0" },
      });

      await page.close();
      console.log(`Exported ${outFile}`);
    }
  } finally {
    await browser.close();
  }
} finally {
  preview.kill();
}
