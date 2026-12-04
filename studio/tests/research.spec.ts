import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("overview, findings and authenticated analytical layers", async ({
  page,
}) => {
  const demoRequests: string[] = [];
  page.on("request", (request) => {
    if (request.url().endsWith("/data/studio.json"))
      demoRequests.push(request.url());
  });
  await page.goto("/");
  await expect(
    page.getByRole("heading", {
      name: "The citation is valid. Is the conclusion?",
    }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Explore the findings" }).click();
  await expect(
    page.getByRole("heading", { name: "Research findings", exact: true }),
  ).toBeFocused();
  const table = page.getByRole("table", {
    name: "Observed counts by analytical layer",
  });
  await expect(
    table.getByRole("row", { name: /Unsupported affirmation · incomplete/ }),
  ).toContainText("43/78");
  await expect(
    table.getByRole("row", { name: /Unsupported affirmation · incomplete/ }),
  ).toContainText("57/168");
  await expect(page.getByText("43–145/180")).toBeVisible();
  const layer = page.getByRole("button", {
    name: "Layer C: Endpoint-specific analysis",
  });
  await layer.focus();
  await page.keyboard.press("Enter");
  await expect(layer).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText("57–69/180")).toBeVisible();
  await expect(page.getByText("5–21/180")).toBeVisible();
  const link = page.getByRole("link", { name: "Download aggregate JSON" });
  const data = await (
    await page.request.get((await link.getAttribute("href"))!)
  ).json();
  expect(data.layers.C.usable).toBe(380);
  expect(data.layers.A.stage_a).toBe(48);
  expect(data.layers.C.stage_b).toBe(332);
  expect(demoRequests).toEqual([]);
});

test("appearance follows system, persists selection, and supports keyboard navigation", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await page.goto("/");
  const html = page.locator("html");
  await expect(html).toHaveCSS("color-scheme", "dark");
  await page.getByLabel("Appearance").selectOption("light");
  await page.reload();
  await expect(html).toHaveCSS("color-scheme", "light");
  const menu = page.getByRole("button", { name: "Open navigation" });
  if (await menu.isVisible()) {
    await menu.click();
    await page.keyboard.press("Escape");
    await expect(menu).toBeFocused();
    await expect(menu).toHaveAttribute("aria-expanded", "false");
  }
});

const views = {
  overview: "The citation is valid. Is the conclusion?",
  "lab?guide=sufficiency": "When is a citation enough?",
  findings: "Research findings",
  lab: "Evidence Explorer.",
  claims: "Claim Inspector.",
  diagnostics: "Evaluator Diagnostics.",
  methods: "Research Methods.",
};

for (const mode of ["light", "dark"] as const) {
  for (const [view, title] of Object.entries(views)) {
    test(`${view} passes contrast and layout checks in ${mode} appearance`, async ({
      page,
    }, info) => {
      const widths =
        info.project.name === "desktop"
          ? [768, 1024, 1280, 1440, 1920]
          : [360, 390, 430];
      await page.emulateMedia({ colorScheme: mode });
      for (const width of widths) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(`/#/${view}`);
        await expect(page.locator("main h1")).toHaveText(title);
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          `${mode} ${width} ${view}`,
        ).toBe(true);
        if (width === 390 || width === 1440) {
          const result = await new AxeBuilder({ page })
            .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
            .analyze();
          expect(result.violations, `${mode} ${width} ${view}`).toEqual([]);
        }
      }
    });
  }
}
