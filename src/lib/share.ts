"use client";

import { toast } from "@/components/ui";

/** The full URL of a public card in this deployment, e.g. https://host/c/sameer. */
export const cardUrl = (handle: string) => `${window.location.origin}/c/${handle}`;

export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Clipboard API blocked (insecure context, no permission): fall back to a hidden textarea.
    const el = document.createElement("textarea");
    el.value = text;
    el.setAttribute("readonly", "");
    el.style.position = "fixed";
    el.style.opacity = "0";
    document.body.appendChild(el);
    el.select();
    const ok = document.execCommand("copy");
    el.remove();
    return ok;
  }
}

/**
 * Shares a card link: the system share sheet where there is one, otherwise
 * copies the link. Returns how it went.
 */
export async function shareCard(handle: string, name: string): Promise<"shared" | "copied" | "failed"> {
  const url = cardUrl(handle);
  if (typeof navigator.share === "function") {
    try {
      await navigator.share({ title: `${name} on ohai`, text: `Say ohai to ${name}`, url });
      return "shared";
    } catch (e) {
      if ((e as DOMException)?.name === "AbortError") return "failed";
    }
  }
  if (await copyText(url)) {
    toast("Link copied");
    return "copied";
  }
  toast("Couldn't copy the link");
  return "failed";
}
