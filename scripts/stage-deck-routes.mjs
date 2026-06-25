import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const distDir = path.join(root, "dist");
const indexFile = path.join(distDir, "index.html");
const decksDir = path.join(root, "decks");

if (!fs.existsSync(indexFile) || !fs.existsSync(decksDir)) {
  process.exit(0);
}

for (const slug of fs.readdirSync(decksDir)) {
  if (!fs.existsSync(path.join(decksDir, slug, "deck.json"))) continue;
  const targetDir = path.join(distDir, slug);
  fs.mkdirSync(targetDir, { recursive: true });
  fs.copyFileSync(indexFile, path.join(targetDir, "index.html"));
  for (const dir of ["assets", "generated", "theme"]) {
    const source = path.join(distDir, dir);
    if (fs.existsSync(source)) {
      fs.cpSync(source, path.join(targetDir, dir), { recursive: true });
    }
  }
}
