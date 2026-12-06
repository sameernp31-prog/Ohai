import { events, me } from "@/mocks/data";
import { personByHandle, SHORT_HOST } from "./people";

export type ScanResult =
  | { kind: "card"; handle: string; personId: string | null; self: boolean }
  | { kind: "event"; slug: string; title: string }
  | { kind: "other"; text: string; url: string | null };

/**
 * Works out what a scanned or typed code is (spec 7.5): an ohai event code
 * (ohai.link/e/<slug> or /e/<slug> on this site), an ohai card code
 * (ohai.link/<handle> or /c/<handle> on this site), or anything else.
 */
export function parseCode(raw: string, ownHosts: string[] = [], ownHandle: string = me.handle): ScanResult {
  const text = raw.trim();
  let url: URL | null = null;
  try {
    url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(text) ? text : `https://${text}`);
  } catch {
    url = null;
  }
  const looksLikeUrl = Boolean(url && url.hostname.includes("."));
  const host = url?.host.toLowerCase() ?? "";
  const parts = url?.pathname.split("/").filter(Boolean) ?? [];
  const ours = host === SHORT_HOST || ownHosts.includes(host);

  if (url && ours) {
    if (parts[0] === "e" && parts[1]) {
      const ev = events.find((e) => e.slug === parts[1]);
      if (ev) return { kind: "event", slug: ev.slug, title: ev.title };
    }
    const handle = host === SHORT_HOST ? parts[0] : parts[0] === "c" ? parts[1] : undefined;
    if (handle) {
      const h = handle.toLowerCase();
      if (h === ownHandle) return { kind: "card", handle: h, personId: null, self: true };
      const p = personByHandle(h);
      if (p) return { kind: "card", handle: h, personId: p.id, self: false };
    }
  }
  return { kind: "other", text, url: looksLikeUrl && url ? url.href : null };
}
