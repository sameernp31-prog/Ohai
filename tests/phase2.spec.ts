import { expect, test, type Locator, type Page } from "@playwright/test";

// Phase 2 acceptance checks (spec 11.3) plus smoke tests 1 and 2 (spec 11.4).

test.use({
  viewport: { width: 390, height: 844 },
  hasTouch: false,
  permissions: ["clipboard-read", "clipboard-write"],
});

/** Desktop Chrome on Linux has no share sheet, but make sure: the app then copies the link. */
const noShareSheet = (page: Page) =>
  page.addInitScript(() => Object.defineProperty(Navigator.prototype, "share", { value: undefined }));

async function hold(page: Page, target: Locator, ms: number) {
  await target.scrollIntoViewIfNeeded();
  const box = (await target.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(ms);
  await page.mouse.up();
}

async function swipe(page: Page, target: Locator, dx: number) {
  const box = (await target.boundingBox())!;
  const y = box.y + box.height / 2;
  const x = box.x + box.width / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  for (let i = 1; i <= 12; i++) await page.mouse.move(x + (dx * i) / 12, y);
  await page.mouse.up();
}

test("a new user reaches a shareable card in under 60 seconds, and the link is copied", async ({ page }) => {
  await noShareSheet(page);
  const started = Date.now();
  await page.goto("/");
  await expect(page).toHaveURL(/\/onboarding$/);

  await page.getByRole("button", { name: "Continue with email" }).click();
  await page.getByLabel("Name").fill("Priya Das");
  await page.getByLabel("Role", { exact: true }).fill("Product designer");
  await page.getByLabel("Company").fill("Meesho");
  await page.getByRole("button", { name: "Continue" }).click();

  await page.getByRole("button", { name: "Add LinkedIn" }).click();
  await page.getByLabel("LinkedIn").fill("priyadas");
  await page.getByRole("button", { name: "Add", exact: true }).click();
  await expect(page.getByRole("button", { name: "LinkedIn, added. Edit" })).toBeVisible();
  await page.getByRole("button", { name: "Continue" }).click();

  await expect(page.getByRole("heading", { name: "Your card is ready" })).toBeVisible();
  await expect(page.getByRole("button", { name: /Priya Das's card/ })).toBeVisible();
  await page.getByRole("button", { name: "Share my card" }).click();
  await expect(page.getByTestId("toast")).toHaveText("Link copied");

  const elapsed = Date.now() - started;
  expect(elapsed).toBeLessThan(60_000);
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toMatch(/\/c\/priya$/);

  // The owner opening their link sees the card they just made, with its LinkedIn tile.
  await page.goto("/c/priya");
  await expect(page.getByTestId("public-card")).toContainText("Priya Das");
  await expect(page.getByRole("link", { name: "Priya on LinkedIn" })).toHaveAttribute(
    "href",
    "https://linkedin.com/in/priyadas",
  );
});

for (const js of [true, false]) {
  test(`/c/sameer logged out shows the card with working link tiles (JavaScript ${js ? "on" : "off"})`, async ({
    browser,
  }) => {
    const context = await browser.newContext({
      javaScriptEnabled: js,
      viewport: { width: 390, height: 844 },
    });
    const page = await context.newPage();
    const res = await page.goto("/c/sameer");
    expect(res?.status()).toBe(200);
    await expect(page.getByTestId("public-card")).toContainText("Sameer");
    await expect(page.getByTestId("public-card")).toContainText("Senior UX/UI Designer");

    const tiles = page.getByTestId("link-tiles").getByRole("link");
    await expect(tiles).toHaveCount(3); // Work card: LinkedIn, portfolio, email
    for (const tile of await tiles.all()) {
      const href = (await tile.getAttribute("href"))!;
      const url = new URL(href);
      expect(["https:", "mailto:"]).toContain(url.protocol);
      if (url.protocol === "https:") expect(url.hostname).toContain(".");
    }
    await expect(page.getByRole("link", { name: "Save contact" })).toHaveAttribute("href", "/c/sameer/vcard");
    const vcf = await context.request.get("/c/sameer/vcard");
    expect(await vcf.text()).toContain("FN:Sameer");
    await context.close();
  });
}

test("hold to connect → Venn merge plays end to end from the dev panel", async ({ page }) => {
  await page.goto("/card");
  await page.locator("body").press("d");
  const panel = page.getByTestId("dev-panel");
  await expect(panel).toBeVisible();
  await panel.getByRole("button", { name: "Scan Rahul's card" }).click();

  const sheet = page.getByTestId("person-sheet");
  await expect(sheet).toContainText("Rahul Menon");
  const btn = sheet.locator("[data-phase]");
  await hold(page, btn, 700);
  await expect(btn).toHaveAttribute("data-phase", "done");
  await expect(btn).toHaveText("Sent");

  // Rahul says ohai back (auto-accept is on in the demo): the merge plays…
  const merge = page.getByTestId("venn-merge");
  await expect(merge).toBeVisible();
  await expect(merge.getByRole("heading", { name: "ohai, Rahul" })).toBeVisible();
  await expect(page.getByTestId("burst-disc").first()).toBeAttached();
  await expect(merge.getByRole("link", { name: "Rahul on LinkedIn" })).toBeVisible();
  // …then settles into the connection detail.
  await expect(page).toHaveURL(/\/people\/u2$/, { timeout: 6000 });
  await expect(page.getByTestId("connection-detail")).toContainText("Rahul Menon");
  await expect(merge).toBeHidden();
});

test("an incoming request: hold to say ohai back, then the merge", async ({ page }) => {
  await page.goto("/people");
  await page.locator("body").press("d");
  await page.getByTestId("dev-panel").getByRole("button", { name: "Incoming connect request" }).click();
  await expect(page.getByTestId("toast")).toContainText("Rahul wants to say ohai");
  await page.getByTestId("toast").getByRole("button", { name: "See" }).click();
  const btn = page.getByTestId("person-sheet").locator("[data-phase]");
  await hold(page, btn, 700);
  await expect(page.getByTestId("venn-merge")).toBeVisible();
  await page.getByTestId("venn-merge").click({ position: { x: 20, y: 20 } }); // tap to skip
  await expect(page).toHaveURL(/\/people\/u2$/);
});

test("people: swipe left marks followed up, filters and detail", async ({ page }) => {
  await page.goto("/people");
  const ananya = page.locator('[data-testid=person-row][data-person="u1"]');
  await expect(ananya).toContainText("Met at Design Mixer");
  await expect(ananya.getByTestId("follow-up-dot")).toBeVisible();
  await page.getByRole("button", { name: "Follow up" }).click();
  await expect(page.getByTestId("person-row")).toHaveCount(1);

  await page.waitForTimeout(500); // let the row's entrance settle
  await swipe(page, ananya.getByRole("link", { name: /Ananya Rao/ }), -220);
  // Followed up, so the "Follow up" filter drops the row.
  await expect(page.getByTestId("person-row")).toHaveCount(0);

  await page.getByRole("button", { name: "All" }).click();
  await page.getByRole("link", { name: /Ananya Rao/ }).click();
  await expect(page).toHaveURL(/\/people\/u1$/);
  const detail = page.getByTestId("connection-detail");
  await expect(detail).toContainText("Design Mixer, Sun 13 Dec");
  await expect(detail.getByRole("link", { name: "Ananya on Instagram" })).toHaveAttribute(
    "href",
    "https://instagram.com/ananya",
  );
  // It was marked followed up from the list; undo, then mark it here.
  const fu = page.getByTestId("followed-up");
  await expect(fu).toHaveAttribute("aria-pressed", "true");
  await fu.click();
  await expect(fu).toHaveText("Mark as followed up");
  await fu.click();
  await expect(fu).toHaveAttribute("aria-pressed", "true");
});

test("card: flip to QR, swipe between cards", async ({ page }) => {
  await page.goto("/card");
  const stack = page.getByTestId("card-stack");
  await expect(stack).toHaveAttribute("data-active", "work");
  await page.getByRole("button", { name: "Show QR", exact: true }).click();
  await expect(stack.locator('[data-card="work"] [data-side]')).toHaveAttribute("data-side", "back");
  await expect(page.getByRole("img", { name: "QR code for ohai.link/sameer" })).toBeVisible();
  await page.getByRole("button", { name: "Show card", exact: true }).click();

  await swipe(page, stack.locator('[data-card="work"]'), -200);
  await expect(stack).toHaveAttribute("data-active", "personal");
  await expect(page.getByRole("radio", { name: "Personal" })).toHaveAttribute("aria-checked", "true");
  await swipe(page, stack.locator('[data-card="personal"]'), 200);
  await expect(stack).toHaveAttribute("data-active", "work");
});

test("scan: no camera → type a card link opens the person sheet; other links aren't ohai codes", async ({
  page,
}) => {
  await page.goto("/scan");
  const input = page.getByLabel("Type a link");
  await expect(input).toBeVisible();
  await input.fill("ohai.link/meera");
  await page.getByRole("button", { name: "Open link" }).click();
  await expect(page.getByTestId("person-sheet")).toContainText("Meera Iyer");
  await page.keyboard.press("Escape");

  await page.getByLabel("Type a link").fill("https://example.com/menu");
  await page.getByRole("button", { name: "Open link" }).click();
  await expect(page.getByTestId("not-ohai")).toContainText("This isn't an ohai code");
  await expect(page.getByRole("link", { name: "Open link" })).toHaveAttribute(
    "href",
    "https://example.com/menu",
  );

  await page.getByRole("button", { name: "Show my code" }).click();
  await expect(page.getByTestId("my-code")).toContainText("ohai.link/sameer");
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("the Venn merge fades in with no particles and the text all at once", async ({ page }) => {
    await page.goto("/card");
    await page.locator("body").press("d");
    await page.getByTestId("dev-panel").getByRole("button", { name: "Scan Rahul's card" }).click();
    // Keyboard and screen readers: a normal button, no hold.
    await page.getByRole("button", { name: "Send connect request to Rahul" }).press("Enter");
    const merge = page.getByTestId("venn-merge");
    await expect(merge.getByRole("heading", { name: "ohai, Rahul" })).toBeVisible();
    await expect(page.getByTestId("burst-disc")).toHaveCount(0);
    await expect(page.getByTestId("venn-flash")).toHaveCount(0);
  });
});
