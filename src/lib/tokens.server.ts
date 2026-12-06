import "server-only";
import { readFileSync } from "node:fs";
import path from "node:path";

/**
 * Reads the design tokens straight out of src/styles/tokens.css so that file
 * stays the single place where raw values (hex colours included) live.
 * Server-only: used for the /dev/components reference page and for meta tags
 * (like theme-color) that need a literal value instead of a CSS variable.
 */
export type Token = { name: string; value: string };

let cache: Token[] | null = null;

export function readTokens(): Token[] {
  if (cache) return cache;
  const css = readFileSync(path.join(process.cwd(), "src/styles/tokens.css"), "utf8");
  const root = css.match(/:root\s*{([\s\S]*?)}/)?.[1] ?? "";
  const withoutComments = root.replace(/\/\*[\s\S]*?\*\//g, "");
  cache = [...withoutComments.matchAll(/--([\w-]+)\s*:\s*([^;]+);/g)].map((m) => ({
    name: m[1],
    value: m[2].trim(),
  }));
  return cache;
}

export function tokenValue(name: string): string {
  const t = readTokens().find((x) => x.name === name);
  if (!t) throw new Error(`Unknown token --${name}`);
  return t.value;
}
