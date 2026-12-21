// Build: src/*.css (entries) + src/components/*.css → dist/
// Lightning CSS bundles @import, lowers modern syntax for the browserslist targets, and minifies.
import { bundle, browserslistToTargets } from "lightningcss";
import browserslist from "browserslist";
import { mkdir, readdir, writeFile, rm } from "node:fs/promises";
import { join, basename, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = join(root, "src");
const dist = join(root, "dist");

const targets = browserslistToTargets(browserslist(undefined, { path: root }));

const entries = [
  "livery.css",
  "livery.tokens.css",
  "livery.classless.css",
];

async function build(input, output, { minify = false } = {}) {
  const { code, warnings } = bundle({
    filename: input,
    minify,
    targets,
    sourceMap: false,
  });
  for (const w of warnings) console.warn(`⚠ ${basename(input)}: ${w.message}`);
  await mkdir(dirname(output), { recursive: true });
  await writeFile(output, code);
  return code.length;
}

await rm(dist, { recursive: true, force: true });

const report = [];
for (const name of entries) {
  const input = join(src, name);
  report.push([name, await build(input, join(dist, name))]);
  const min = name.replace(/\.css$/, ".min.css");
  report.push([min, await build(input, join(dist, min), { minify: true })]);
}

// Per-component files: each one carries its own @layer and only needs the tokens.
for (const file of await readdir(join(src, "components"))) {
  if (!file.endsWith(".css")) continue;
  const out = join(dist, "components", file);
  report.push([`components/${file}`, await build(join(src, "components", file), out, { minify: true })]);
}

for (const [name, size] of report) {
  console.log(`${name.padEnd(32)} ${(size / 1024).toFixed(1).padStart(6)} KiB`);
}
