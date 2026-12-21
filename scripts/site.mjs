// Assemble the GitHub Pages site into _site/ (run after `npm run build`).
//   docs/*  → _site/        (links to ../dist/ are rewritten to dist/)
//   dist/*  → _site/dist/
import { cp, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const site = join(root, "_site");

await rm(site, { recursive: true, force: true });
await mkdir(site, { recursive: true });
await cp(join(root, "dist"), join(site, "dist"), { recursive: true });

for (const entry of await readdir(join(root, "docs"), { withFileTypes: true })) {
  const from = join(root, "docs", entry.name);
  const to = join(site, entry.name);
  if (entry.isFile() && entry.name.endsWith(".html")) {
    const html = await readFile(from, "utf8");
    await writeFile(to, html.replaceAll('"../dist/', '"dist/'));
  } else {
    await cp(from, to, { recursive: true });
  }
}

console.log(`site → ${site}`);
