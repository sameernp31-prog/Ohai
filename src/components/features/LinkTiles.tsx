import { ICON_STROKE, LINK_META } from "@/components/ui/links";
import { cn } from "@/lib/cn";
import type { LinkKey } from "@/mocks/types";

/**
 * Big 56px link tiles (spec 7.9, 7.10). Each one opens the app directly. Plain
 * anchors, so they work without JavaScript on the public card page. They
 * stagger in with a CSS animation (reduced motion: a fade).
 *
 * tone "lime": one lime row holding all the tiles (the public page's one shout).
 */
export function LinkTiles({
  links,
  tone = "quiet",
  name,
  className,
  delay = 0,
}: {
  links: [LinkKey, string][];
  tone?: "quiet" | "lime";
  /** Whose links these are, for the accessible names ("Ananya on LinkedIn"). */
  name?: string;
  className?: string;
  /** Seconds before the first tile comes in. */
  delay?: number;
}) {
  if (!links.length) return null;
  return (
    <ul
      aria-label={name ? `${name}'s links` : "Links"}
      className={cn(
        "flex flex-wrap gap-(--space-3)",
        tone === "lime" && "rounded-lg bg-lime p-(--space-3)",
        className,
      )}
      data-testid="link-tiles"
    >
      {links.map(([key, href], i) => {
        const { Icon, label } = LINK_META[key];
        const external = !href.startsWith("mailto:");
        return (
          <li key={key} className="stagger-in" style={{ animationDelay: `${delay + i * 0.05}s` }}>
            <a
              href={href}
              {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              aria-label={name ? `${name} on ${label}` : label}
              data-link={key}
              className={cn(
                "flex size-14 flex-col items-center justify-center rounded-md",
                tone === "lime" ? "text-on-lime" : "bg-line text-text",
              )}
            >
              <Icon size={24} stroke={ICON_STROKE} aria-hidden="true" />
            </a>
          </li>
        );
      })}
    </ul>
  );
}
