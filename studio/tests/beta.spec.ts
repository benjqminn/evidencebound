import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("first visit explains replay and leads to an inspectable example", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Try a fictional case" }).click();
  await page
    .getByRole("link", { name: "Inspect the unsupported operator example" })
    .click();
  await expect(page.locator(".metric-provenance")).toContainText(
    "Authored synthetic example scores",
  );
  await expect(page.locator(".research-banner")).toContainText(
    "No live inference",
  );
  await expect(page).toHaveURL(
    /#\/claims\?case=c03&report=overreach&claim=4&source=r4$/,
  );
  await expect(
    page.getByRole("region", { name: "Evidence-to-claim inspection" }),
  ).toContainText("Unsupported");
  await page.locator(".report-picker select").selectOption("grounded");
  await expect(page.getByLabel("Python evaluator metrics")).toContainText(
    "Zero fixture errors ≠ perfect AI reliability",
  );
  await page
    .getByText("Version, provenance & research status", { exact: true })
    .click();
  await expect(page.locator(".provenance-panel")).toContainText("0.2.0-rc.2");
  await expect(page.locator(".provenance-panel code")).toHaveText(
    /[a-f0-9]{64}/,
  );
});

test("public summaries and synthetic contract are locally readable", async ({
  page,
  request,
}) => {
  await page.goto("/research/methods.html");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "EvidenceBound",
  );
  const audit = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(audit.violations).toEqual([]);
  for (const link of await page
    .locator("a")
    .evaluateAll((nodes) => nodes.map((n) => n.getAttribute("href") || ""))) {
    if (link.startsWith("http")) continue;
    const result = await request.get(
      new URL(link, page.url()).href.split("#")[0],
    );
    expect(result.ok()).toBeTruthy();
  }
  const schema = await request.get(
    "/research/synthetic-case-1.0.0.schema.json",
  );
  expect((await schema.json()).properties.contract_version.const).toBe("1.0.0");
  await page.getByRole("link", { name: "Open the studio" }).click();
  await expect(
    page.getByRole("heading", { name: "Evidence Explorer." }),
  ).toBeVisible();
});
