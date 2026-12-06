import { expect, test } from "@playwright/test";

const COLOURS = [
  "surface",
  "surface-raised",
  "line",
  "text",
  "text-muted",
  "lime",
  "on-lime",
  "violet",
  "danger",
];
const TYPE = ["display", "title", "heading", "body", "label", "caption"];

test("swatch page shows all 9 colours with names and values, and all 6 type styles", async ({ page }) => {
  await page.goto("/dev/components");

  const swatches = page.getByTestId("swatch");
  await expect(swatches).toHaveCount(9);
  for (const [i, name] of COLOURS.entries()) {
    const sw = swatches.nth(i);
    await expect(sw).toContainText(name);
    // Shown value must equal the live CSS variable.
    const live = await page.evaluate(
      (n) => getComputedStyle(document.documentElement).getPropertyValue(`--${n}`).trim(),
      name,
    );
    expect(live).toMatch(/^#[0-9A-Fa-f]{6}$/);
    await expect(sw).toContainText(live, { ignoreCase: true });
  }

  const styles = page.getByTestId("type-style");
  await expect(styles).toHaveCount(6);
  const expected: Record<string, [string, string, string]> = {
    display: ["48px", "52px", "700"],
    title: ["28px", "34px", "700"],
    heading: ["20px", "26px", "500"],
    body: ["16px", "24px", "400"],
    label: ["14px", "20px", "500"],
    caption: ["12px", "16px", "400"],
  };
  for (const [i, name] of TYPE.entries()) {
    const row = styles.nth(i);
    await expect(row).toContainText(name);
    const sample = row.locator("p").last();
    const css = await sample.evaluate((el) => {
      const s = getComputedStyle(el);
      return [s.fontSize, s.lineHeight, s.fontWeight, s.fontFamily, s.letterSpacing];
    });
    expect(css.slice(0, 3)).toEqual(expected[name]);
    expect(css[3]).toMatch(/Space Grotesk/i);
    if (name === "display" || name === "title") expect(css[4]).not.toBe("normal");
  }

  await expect.poll(() => page.evaluate(() => document.fonts.check("700 16px 'Space Grotesk'"))).toBe(true);
});
