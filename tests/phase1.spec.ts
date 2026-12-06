import { expect, test, type Page } from "@playwright/test";

// Phase 1 acceptance checks (spec 11.3).

const COMPONENTS = [
  "Button",
  "HoldButton",
  "Chip",
  "Avatar",
  "AvatarStack",
  "ConnectCard",
  "MatchCard",
  "EventCard",
  "Radar",
  "BottomSheet",
  "TabBar",
  "Toast",
  "QRCode",
  "Scanner",
  "IntentPicker",
  "StoryViewer",
  "StatTile",
  "Input",
  "SegmentedControl",
  "EmptyState",
  "Burst",
];

const demo = (page: Page, name: string) => page.locator(`[data-testid=demo][data-component="${name}"]`);

test("every section 9 component has a demo", async ({ page }) => {
  await page.goto("/dev/components");
  for (const name of COMPONENTS) await expect(demo(page, name), name).toBeVisible();
  await expect(page.getByTestId("demo")).toHaveCount(COMPONENTS.length);
});

test.describe("full motion", () => {
  test.use({ reducedMotion: "no-preference" });

  test("travel and particles run", async ({ page }) => {
    await page.goto("/dev/components");
    await expect(page.getByTestId("motion-state")).toHaveAttribute("data-reduced", "false");

    await demo(page, "Burst").getByRole("button", { name: "Burst" }).click();
    await expect(page.getByTestId("burst-disc")).toHaveCount(14);

    await expect(demo(page, "Radar").locator("[data-orbit]")).toHaveAttribute("data-orbit", "on");
    await expect(demo(page, "IntentPicker").getByTestId("intent-slots").first()).toBeVisible();

    // The connect card flips with a 3D rotation.
    const card = demo(page, "ConnectCard").locator("[data-side]").first();
    await card.click();
    await expect(card).toHaveAttribute("data-side", "back");
    await expect.poll(() => card.evaluate((el) => getComputedStyle(el).transform)).not.toBe("none");
  });

  test("hold to connect needs a 600ms hold", async ({ page }) => {
    await page.goto("/dev/components");
    const btn = demo(page, "HoldButton").locator("[data-phase]");
    await btn.scrollIntoViewIfNeeded();
    const box = (await btn.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.waitForTimeout(200);
    await page.mouse.up();
    await expect(btn).toHaveAttribute("data-phase", "early");
    await page.mouse.down();
    await page.waitForTimeout(700);
    await page.mouse.up();
    await expect(btn).toHaveAttribute("data-phase", "done");
    await expect(btn).toContainText("Sent");
  });
});

test.describe("reduced motion (OS setting)", () => {
  test.use({ reducedMotion: "reduce" });

  test("removes travel and particles", async ({ page }) => {
    await page.goto("/dev/components");
    await expect(page.getByTestId("motion-state")).toHaveAttribute("data-reduced", "true");

    // Particles: Burst renders nothing.
    await demo(page, "Burst").getByRole("button", { name: "Burst" }).click();
    await page.waitForTimeout(100);
    await expect(page.getByTestId("burst-disc")).toHaveCount(0);

    // Radar: no orbit; matches get a violet ring instead of pulsing.
    const radar = demo(page, "Radar");
    await expect(radar.locator("[data-orbit]")).toHaveAttribute("data-orbit", "off");
    const list = radar.getByRole("list", { name: "People here" });
    expect(await list.evaluate((el) => getComputedStyle(el).transform)).toBe("none");
    const match = radar.getByRole("button", { name: /one of your matches/ }).first();
    const ring = await match
      .locator("span")
      .first()
      .evaluate((el) => getComputedStyle(el).outlineStyle);
    expect(ring).toBe("solid");

    // Connect card: no 3D flip, the faces crossfade.
    const card = demo(page, "ConnectCard").locator("[data-side]").first();
    await card.click();
    await expect(card).toHaveAttribute("data-side", "back");
    await page.waitForTimeout(400);
    expect(await card.evaluate((el) => getComputedStyle(el).transform)).toBe("none");

    // Intent picker: a plain toggle list with a counter.
    await expect(demo(page, "IntentPicker").getByTestId("intent-list").first()).toBeVisible();
    await expect(demo(page, "IntentPicker").getByTestId("intent-counter").first()).toHaveText(
      "1 of 2 picked",
    );

    // Typewriter: text appears all at once.
    const mc = demo(page, "MatchCard").getByRole("button", { name: "Reveal match" }).first();
    await mc.click();
    await expect(demo(page, "MatchCard").locator("[data-face=up]").first()).toBeVisible();

    // Stat tiles show their final value at once (no count-up).
    await expect(demo(page, "StatTile").getByTestId("stat-tile").nth(1)).toContainText("64");
  });

  test("the dev page switch simulates the OS setting", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/dev/components");
    await expect(page.getByTestId("motion-state")).toHaveAttribute("data-reduced", "false");
    await page.getByLabel("Simulate reduced motion").check();
    await expect(page.getByTestId("motion-state")).toHaveAttribute("data-reduced", "true");
  });
});

test("keyboard: every interactive element is reachable and shows the lime focus ring", async ({ page }) => {
  await page.goto("/dev/components");
  const lime = await page.evaluate(() => {
    const probe = document.createElement("div");
    probe.style.color = "var(--lime)";
    document.body.append(probe);
    const c = getComputedStyle(probe).color;
    probe.remove();
    return c;
  });

  // Everything that should be in the tab order.
  const expected = await page.evaluate(() => {
    const sel =
      'a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])';
    let i = 0;
    return [...document.querySelectorAll<HTMLElement>(sel)]
      .filter((el) => el.tabIndex >= 0 && el.getClientRects().length > 0 && !el.closest("[aria-hidden=true]"))
      .map((el) => {
        el.dataset.kbd = String(i++);
        return el.dataset.kbd;
      });
  });
  expect(expected.length).toBeGreaterThan(50);

  const reached = new Set<string>();
  const failures: string[] = [];
  await page.locator("body").focus();
  for (let n = 0; n < expected.length + 20; n++) {
    await page.keyboard.press("Tab");
    const info = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el || el === document.body) return null;
      const ringEl = (el.closest("[data-focus-ring]") as HTMLElement | null) ?? el;
      const s = getComputedStyle(ringEl);
      return {
        id: el.dataset.kbd ?? "",
        desc: `${el.tagName.toLowerCase()} "${(el.getAttribute("aria-label") ?? el.textContent ?? "").trim().slice(0, 40)}"`,
        style: s.outlineStyle,
        width: s.outlineWidth,
        color: s.outlineColor,
        offset: s.outlineOffset,
      };
    });
    if (!info) continue;
    if (info.id) reached.add(info.id);
    if (info.style !== "solid" || info.width !== "2px" || info.color !== lime || info.offset !== "2px") {
      // Story tap zones use an inset ring so the story's rounded edge doesn't clip it.
      if (!(info.desc.includes("slide") && info.offset === "-4px" && info.color === lime))
        failures.push(`${info.desc}: ${info.style} ${info.width} ${info.color} offset ${info.offset}`);
    }
  }
  const missing = expected.filter((id) => !reached.has(id));
  expect(missing, "elements never reached with Tab").toEqual([]);
  expect(failures, "elements without the lime focus ring").toEqual([]);
});

test("keyboard: hold button sends at once, sheet opens and closes with Escape", async ({ page }) => {
  await page.goto("/dev/components");
  const hold = demo(page, "HoldButton").locator("[data-phase]");
  await hold.focus();
  await page.keyboard.press("Enter");
  await expect(hold).toHaveAttribute("data-phase", "done");

  const open = demo(page, "BottomSheet").getByRole("button", { name: "Open sheet" });
  await open.focus();
  await page.keyboard.press("Enter");
  const sheet = page.getByRole("dialog");
  await expect(sheet).toBeVisible();
  await expect(sheet).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(sheet).toHaveCount(0);
  await expect(open).toBeFocused();
});

test("segmented control moves with arrow keys", async ({ page }) => {
  await page.goto("/dev/components");
  const group = demo(page, "SegmentedControl").getByRole("radiogroup", { name: "View" });
  await group.getByRole("radio", { name: "Radar" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(group.getByRole("radio", { name: "List" })).toHaveAttribute("aria-checked", "true");
  await expect(group.getByRole("radio", { name: "List" })).toBeFocused();
});
