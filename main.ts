// Lantern Market Duel — entry program (Node 22, standard library only).
// Step one rebuilds the single-file game page from its pure logic and its
// template, so what ships is exactly what the tests exercised. Step two
// hands the game in: game/ and screenshots/ are copied to the output
// directory and dossier.json is written with the kit's vendored library.
import { chmodSync, cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const root = dirname(fileURLToPath(import.meta.url));

// --- rebuild the offline page ---
const logic = readFileSync(join(root, "game", "logic.js"), "utf8").replace(/^export\s+/gm, "");
const template = readFileSync(join(root, "game", "template.html"), "utf8");
if (!template.includes("/*__LOGIC__*/")) throw new Error("template placeholder missing");
const page = template.replace("/*__LOGIC__*/", () => logic);
if (/https?:\/\//.test(page)) throw new Error("game must make no network references");
// --- hand it in ---
// The grader mounts the repository read-only, so the rebuilt page is
// written only into the output copy, never back into the repo.
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(out, { recursive: true });
cpSync(join(root, "game"), join(out, "game"), { recursive: true });
// cpSync preserves the read-only modes of the grader-mounted repo (0444
// files, 0555 dirs), so make the output copy writable before overwriting.
chmodSync(join(out, "game"), 0o755);
chmodSync(join(out, "game", "index.html"), 0o644);
writeFileSync(join(out, "game", "index.html"), page);
cpSync(join(root, "screenshots"), join(out, "screenshots"), { recursive: true });
writeFileSync(
  join(out, "dossier.json"),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  }),
);
console.log(`Lantern Market Duel: game/index.html ${page.length} bytes, dossier written to ${out}`);
