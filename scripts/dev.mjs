import { spawnSync, spawn } from "node:child_process";
import path from "node:path";
import process from "node:process";

const args = process.argv.slice(2);
const deckArgIndex = args.indexOf("--deck");
const deck = deckArgIndex >= 0 ? args[deckArgIndex + 1] : "example-training";
const viteArgs = ["--host", "127.0.0.1"];
const viteBin = path.join(process.cwd(), "node_modules", "vite", "bin", "vite.js");

const generated = spawnSync(process.execPath, ["scripts/generate-deck-data.mjs"], { stdio: "inherit" });
if (generated.status !== 0) process.exit(generated.status ?? 1);

console.log(`Open http://127.0.0.1:5173/?deck=${deck}`);

const vite = spawn(process.execPath, [viteBin, ...viteArgs], { stdio: "inherit", shell: false });
vite.on("exit", (code) => process.exit(code ?? 0));
