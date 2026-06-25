import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const validLayouts = new Set(["title", "section", "content", "two-column", "code", "diagram"]);
const root = process.cwd();
const deckArgIndex = process.argv.indexOf("--deck");
const requestedDeck = deckArgIndex >= 0 ? process.argv[deckArgIndex + 1] : null;
const decksDir = path.join(root, "decks");
const failures = [];

function fail(message) {
  failures.push(message);
}

function validateDeck(slug) {
  const deckDir = path.join(decksDir, slug);
  const manifestFile = path.join(deckDir, "deck.json");

  if (!fs.existsSync(manifestFile)) {
    fail(`${slug}: missing deck.json`);
    return;
  }

  let manifest;
  try {
    manifest = JSON.parse(fs.readFileSync(manifestFile, "utf8"));
  } catch (error) {
    fail(`${slug}: deck.json is invalid JSON: ${error.message}`);
    return;
  }

  if (manifest.slug !== slug) fail(`${slug}: deck.json slug must match folder name`);
  if (!manifest.title) fail(`${slug}: deck.json missing title`);
  if (!Array.isArray(manifest.slides) || manifest.slides.length === 0) {
    fail(`${slug}: deck.json must list at least one slide`);
    return;
  }

  for (const slidePath of manifest.slides) {
    const slideFile = path.join(deckDir, slidePath);
    if (!fs.existsSync(slideFile)) {
      fail(`${slug}: missing slide ${slidePath}`);
      continue;
    }

    const parsed = matter(fs.readFileSync(slideFile, "utf8"));
    const layout = parsed.data.layout ?? "content";
    if (!validLayouts.has(layout)) fail(`${slug}/${slidePath}: unknown layout "${layout}"`);
    if (!parsed.content.trim()) fail(`${slug}/${slidePath}: slide body is empty`);

    for (const match of parsed.content.matchAll(/!\[[^\]]*]\((?!https?:\/\/|\/)([^)]+)\)/g)) {
      const assetPath = match[1].split(/\s+/)[0];
      if (!fs.existsSync(path.join(deckDir, assetPath))) {
        fail(`${slug}/${slidePath}: missing image asset ${assetPath}`);
      }
    }
  }
}

const deckSlugs = requestedDeck
  ? [requestedDeck]
  : fs.readdirSync(decksDir).filter((entry) => fs.existsSync(path.join(decksDir, entry, "deck.json")));

for (const slug of deckSlugs) validateDeck(slug);

if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}

console.log(`Validated ${deckSlugs.length} deck(s).`);
