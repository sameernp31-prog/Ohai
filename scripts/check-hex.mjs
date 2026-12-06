// Acceptance check (spec 11.3, Phase 0): no hex colour values outside src/styles/tokens.css.
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

const ROOTS = ["src", "public", "tests", "next.config.ts"];
const ALLOWED = new Set([path.normalize("src/styles/tokens.css")]);
const EXT = /\.(tsx?|jsx?|mjs|cjs|css|svg|json|html|md)$/;
const HEX = /#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b/g;

function* walk(p) {
  let st;
  try {
    st = statSync(p);
  } catch {
    return;
  }
  if (st.isDirectory()) for (const f of readdirSync(p)) yield* walk(path.join(p, f));
  else if (EXT.test(p)) yield p;
}

const hits = [];
for (const root of ROOTS) {
  for (const file of walk(root)) {
    if (ALLOWED.has(path.normalize(file))) continue;
    readFileSync(file, "utf8")
      .split("\n")
      .forEach((line, i) => {
        for (const m of line.matchAll(HEX)) hits.push(`${file}:${i + 1}  ${m[0]}`);
      });
  }
}
if (hits.length) {
  console.error(`Found ${hits.length} hex value(s) outside tokens.css:\n` + hits.join("\n"));
  process.exit(1);
}
console.log("OK: no hex values outside src/styles/tokens.css");
