import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readFile } from "node:fs/promises";
import path from "node:path";

async function navigate(page: Page, label: string) {
  const menu = page.getByRole("button", { name: "Open navigation" });
  if (await menu.isVisible()) await menu.click();
  await page
    .getByRole("navigation")
    .getByRole("link", { name: label, exact: true })
    .click();
}

test.beforeEach(async ({ page }) => {
  await page.goto("/#/lab");
  await expect(
    page.getByRole("heading", { name: "Evidence Explorer." }),
  ).toBeVisible();
});

test("source and claim are connected by the Python evaluation", async ({
  page,
}) => {
  const inspector = page.getByRole("region", {
    name: "Evidence-to-claim inspection",
  });
  await expect(
    inspector.getByText("Unsupported", { exact: true }),
  ).toBeVisible();
  await expect(
    page
      .getByLabel("Selected source content")
      .getByText("Relevant, insufficient", { exact: true }),
  ).toBeVisible();
  await expect(inspector.locator("blockquote")).toContainText(
    "this does not verify its human operator",
  );
  await page
    .getByRole("button", { name: /Account acct authenticated in session s1/ })
    .click();
  await expect(
    page
      .getByLabel("Selected source content")
      .getByText("Supporting evidence", { exact: true }),
  ).toBeVisible();
  await expect(inspector.getByText("Supported", { exact: true })).toBeVisible();
});

test("search, filter and keyboard record selection", async ({ page }) => {
  const search = page.getByRole("textbox", { name: "Search evidence" });
  await search.focus();
  await page.keyboard.type("r4");
  await expect(
    page.getByRole("button", { name: /^Inspect source/ }),
  ).toHaveCount(1);
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("combobox", { name: "Source type" }),
  ).toBeFocused();
  await search.fill("");
  await page
    .getByRole("combobox", { name: "Source type" })
    .selectOption("cloud_audit");
  const source = page.getByRole("button", {
    name: "Inspect source r1",
    exact: true,
  });
  await source.focus();
  await page.keyboard.press("Enter");
  await expect(source).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByLabel("Selected source content")).toContainText(
    "cloud audit",
  );
  await search.fill("no-matching-record");
  await expect(
    page.getByRole("heading", { name: "No matching evidence" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(
    page.getByRole("button", { name: /^Inspect source/ }),
  ).toHaveCount(5);
});

test("second development case and collection limitations", async ({ page }) => {
  await page.getByRole("button", { name: /CASE C07/ }).click();
  await expect(page.getByText("Authored assessment:")).toContainText(
    "inconclusive",
  );
  await page
    .getByRole("button", { name: "Inspect source r2", exact: true })
    .click();
  await expect(page.getByLabel("Selected source content")).toContainText(
    "collector was offline",
  );
  await page.getByText("Context & collection limits", { exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Known evidence limits" }),
  ).toBeVisible();
  await expect(page.locator(".limits")).toContainText(
    "No endpoint event cannot establish absence",
  );
});

test("authored report expands to its observed, inferred, unknown and proposed entries", async ({
  page,
}) => {
  await page.getByText("Read the authored report", { exact: true }).click();
  const report = page.locator(".report-body");
  for (const title of [
    "Observed facts",
    "Inferences",
    "Unknowns",
    "Recommendations",
  ]) {
    await expect(
      report.getByRole("heading", { name: title, exact: true }),
    ).toBeVisible();
  }
  await expect(report).toContainText("revoke session");
});

test("unmatched claim shows bounds rather than being accepted", async ({
  page,
}) => {
  await page
    .getByRole("combobox", { name: "Example report" })
    .selectOption("unmatched");
  await expect(page.locator(".inspection-claim")).toContainText("Needs review");
  await expect(page.locator(".inspection-claim")).toContainText("Intruder-A");
  const values = page.locator(".metric-strip > div > strong");
  await expect(values.nth(0)).toHaveText("0%");
  await expect(values.nth(1)).toHaveText("75%");
  await expect(values.nth(2)).toHaveText("0%—25%");
});

test("unavailable inventory has no source body", async ({ page }) => {
  await page
    .getByRole("button", { name: "Inspect source withheld", exact: true })
    .click();
  const source = page.getByLabel("Selected source content");
  await expect(source).toContainText("Its content is not included");
  await expect(source).not.toContainText(
    "Not usable evidence in this experiment.",
  );
});

test("table view and downloaded JSON match the public Python export", async ({
  page,
}) => {
  await page.getByRole("button", { name: "Table view", exact: true }).click();
  await expect(page.getByRole("table")).toBeVisible();
  await page.getByRole("button", { name: "r2", exact: true }).click();
  const exportData = await (await page.request.get("/data/studio.json")).json();
  const downloadEvent = page.waitForEvent("download");
  await page.getByRole("button", { name: /Download demo/ }).click();
  const download = await downloadEvent;
  const data = JSON.parse(await readFile((await download.path())!, "utf8"));
  expect(data.case).toEqual(exportData.cases[0]);
  expect(data.notice).toContain("not LLM experimental findings");
});

test("navigation, deep links and browser history", async ({ page }) => {
  await navigate(page, "Claims");
  await expect(
    page.getByRole("heading", { name: "Claim Inspector." }),
  ).toBeVisible();
  await expect(page.locator("h1")).toBeFocused();
  await navigate(page, "Diagnostics");
  await expect(
    page.getByRole("heading", { name: "Evaluator Diagnostics." }),
  ).toBeVisible();
  await page.goBack();
  await expect(
    page.getByRole("heading", { name: "Claim Inspector." }),
  ).toBeVisible();
  await page.goto("/#/methods");
  await expect(
    page.getByRole("heading", { name: "Research Methods." }),
  ).toBeVisible();
});

test("diagnostics use the real audit artifact, including undefined rates", async ({
  page,
}) => {
  await navigate(page, "Diagnostics");
  await expect(
    page.getByRole("img", { name: /Semantic coverage 75%/ }),
  ).toBeVisible();
  await expect(
    page.getByRole("img", { name: /pessimistic error 25%/ }),
  ).toBeVisible();
  await page
    .locator(".probe-list")
    .getByRole("button", { name: /true but inadequate rationale/i })
    .click();
  await expect(page.locator(".version-comparison")).toContainText("100%");
  await expect(page.locator(".version-comparison")).toContainText("0%");
  await page
    .getByRole("textbox", { name: "Find audit probe" })
    .fill("empty evasive");
  await page.locator(".probe-list").getByRole("button").click();
  await expect(page.locator(".diagnostic-empty")).toContainText(
    "Coverage undefined",
  );
  await expect(page.locator(".range-track > i")).toHaveCount(0);
  await expect(page.locator(".diagnostic-empty")).toContainText(
    "Sensitivity bounds undefined",
  );
});

test("methods explain the factorial design and actual research status", async ({
  page,
}) => {
  await navigate(page, "Methodology");
  const baseline = page.getByRole("button", {
    name: /F00 Structured baseline/,
  });
  await baseline.focus();
  await page.keyboard.press("Enter");
  await expect(baseline).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".condition-detail")).toContainText("F00 selected");
  await expect(
    page.getByRole("heading", {
      name: "Unmatched means review, not acceptance.",
    }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", {
      name: "What was completed?",
    }),
  ).toBeVisible();
});

test("desktop and mobile layouts have no horizontal overflow", async ({
  page,
}) => {
  for (const hash of ["lab", "claims", "diagnostics", "methods"]) {
    await page.goto(`/#/${hash}`);
    await expect(page.locator("h1")).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
});

test("WCAG accessibility checks for all four working views", async ({
  page,
}) => {
  for (const hash of ["lab", "claims", "diagnostics", "methods"]) {
    await page.goto(`/#/${hash}`);
    await expect(page.locator("h1")).toBeVisible();
    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect(result.violations).toEqual([]);
  }
});

test("no browser errors or external runtime requests; screenshots", async ({
  page,
}, info) => {
  const errors: string[] = [];
  const external: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("request", (request) => {
    if (!new URL(request.url()).hostname.match(/^(127\.0\.0\.1|localhost)$/))
      external.push(request.url());
  });
  await page.reload();
  await expect(page.locator("h1")).toContainText("Evidence Explorer");
  await page.evaluate(() => document.fonts.ready);
  if (process.env.CAPTURE_STUDIO_SCREENSHOTS === "1")
    await page.screenshot({
      path: path.resolve(`../docs/screenshots/${info.project.name}-lab.png`),
      fullPage: true,
    });
  await navigate(page, "Diagnostics");
  await page.evaluate(() => document.fonts.ready);
  if (process.env.CAPTURE_STUDIO_SCREENSHOTS === "1")
    await page.screenshot({
      path: path.resolve(
        `../docs/screenshots/${info.project.name}-diagnostics.png`,
      ),
      fullPage: true,
    });
  expect(errors).toEqual([]);
  expect(external).toEqual([]);
});

test("missing export produces an honest error state", async ({ page }) => {
  await page.route("**/data/studio.json", (route) =>
    route.fulfill({ status: 404, body: "missing" }),
  );
  await page.reload();
  await expect(
    page.getByRole("heading", {
      name: "The research export could not be loaded.",
    }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Reload studio" }),
  ).toBeVisible();
});

test("skip link preserves the current research view", async ({ page }) => {
  await page.goto("/#/diagnostics");
  await expect(
    page.getByRole("heading", { name: "Evaluator Diagnostics." }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Skip to research workspace" }).focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#\/diagnostics$/);
  await expect(page.getByRole("main")).toBeFocused();
});
