import { expect, test } from "@playwright/test";

test("bounds show classifications, usable denominators and scheduled missingness", async ({
  page,
}) => {
  await page.goto("/#/findings?layer=C");
  const layers = [
    {
      id: "C",
      values: [
        [57, 168, 12, 69],
        [5, 164, 16, 21],
      ],
    },
    {
      id: "B",
      values: [
        [52, 163, 17, 69],
        [5, 159, 21, 26],
      ],
    },
    {
      id: "A",
      values: [
        [43, 78, 102, 145],
        [4, 116, 64, 68],
      ],
    },
  ];
  for (const { id, values } of layers) {
    const button = page.getByRole("button", {
      name: new RegExp(`Layer ${id}:`),
    });
    await button.click();
    await expect(button).toHaveAttribute("aria-pressed", "true");
    await expect(button).toBeFocused();
    for (const [
      index,
      [classified, usable, missing, upper],
    ] of values.entries()) {
      const row = page.locator(".bound-row").nth(index);
      await expect(row).toContainText(`${classified}–${upper}/180`);
      await expect(row).toContainText(
        `${classified} of ${usable} usable ratings were classified as unsupported affirmation. ${missing} of 180 scheduled ratings were unavailable.`,
      );
    }
    await expect(
      page.locator(".comparison tbody tr").first().locator(".active-layer"),
    ).toHaveText(
      `${((100 * values[0][0]) / values[0][1]).toFixed(1)}% (${values[0][0]}/${values[0][1]})`,
    );
  }
  await page.goBack();
  await expect(page.getByRole("button", { name: /^Layer B:/ })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.goForward();
  await expect(page.getByRole("button", { name: /^Layer A:/ })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.reload();
  await expect(page.getByText("43–145/180")).toBeVisible();
});

test("guided walkthrough keeps the same valid identifier and changes only available evidence", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "29.8% (366/1,228)" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Try a fictional case" }).click();
  const records = page.getByRole("region", { name: "Available records" });
  await expect(records).toContainText("completion-01 · Withheld");
  await expect(records).not.toContainText("successful revocation");
  await expect(
    page.getByRole("heading", {
      name: "Unresolved with the available records",
    }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Complete evidence", exact: true })
    .click();
  await expect(records).toContainText("request-01");
  await expect(records).toContainText("completion-01 · 10:03 UTC");
  await expect(
    page.getByText("Supported by the available records", { exact: true }),
  ).toBeVisible();
  await page.reload();
  await expect(records).toContainText("completion-01 · 10:03 UTC");
  await page.goBack();
  await expect(records).toContainText("completion-01 · Withheld");
});

test("report citation changes proposition and source together and shares a restorable link", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/#/lab?case=c03&report=overreach&claim=4&source=r4");
  await page.getByText("Read the authored report", { exact: true }).click();
  await page
    .locator(".report-body")
    .getByRole("button", { name: "Inspect source r1", exact: true })
    .first()
    .click();
  await expect(
    page.getByRole("heading", { name: "Evidence-to-claim inspection" }),
  ).toBeFocused();
  await expect(page.getByLabel("Selected source content")).toContainText("r1");
  await expect(
    page.locator(".claim-card[aria-pressed=true]"),
  ).not.toContainText("operated by");
  await page.getByRole("button", { name: "Copy link to this view" }).click();
  await expect(page.getByText("Link copied.")).toBeVisible();
  const url = await page.evaluate(() => navigator.clipboard.readText());
  expect(url).toMatch(/case=c03&report=overreach&claim=[1-3]&source=r1$/);
  const fresh = await context.newPage();
  await fresh.goto(url);
  await expect(fresh.getByLabel("Selected source content")).toContainText("r1");
  await fresh.reload();
  await expect(
    fresh.getByRole("button", { name: "Inspect source r1", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.goBack();
  await expect(page.locator(".inspection-claim")).toContainText(
    "Account acct was operated by the account holder.",
  );
  await page.goForward();
  await expect(page.getByLabel("Selected source content")).toContainText("r1");
});

test("invalid selection values fall back without echoing untrusted input", async ({
  page,
}) => {
  await page.goto(
    "/#/claims?case=obsolete&report=old&claim=9e9&source=%3Cscript%3E",
  );
  await expect(page.locator(".inspection-claim")).toContainText(
    "Account acct was operated by the account holder.",
  );
  await expect(page.getByLabel("Selected source content")).toContainText("r4");
  await expect(page.getByRole("main")).not.toContainText("<script>");
  await page.goto("/#/findings?layer=old");
  await expect(page.getByRole("button", { name: /^Layer A:/ })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.goto("/#/diagnostics?probe=old");
  await expect(
    page.getByRole("heading", { name: "Novel actor", exact: true }),
  ).toBeVisible();
});

test("empty, fully matched and partially matched probes display distinct outcomes", async ({
  page,
}) => {
  await page.goto("/#/diagnostics?probe=empty_evasive");
  const active = page.locator(".probe-list button[aria-pressed=true]");
  const detail = page.locator(".diagnostic-detail");
  await expect(active).toContainText("No factual propositions");
  await expect(active).not.toContainText("Curated match");
  for (const phrase of [
    "Coverage undefined",
    "Matched claim error undefined",
    "Sensitivity bounds undefined",
  ]) {
    await expect(detail.getByText(phrase, { exact: false })).toHaveCount(1);
  }
  await expect(detail).not.toContainText(/0%|requires review/i);
  await page.getByRole("button", { name: /^Known contradiction/ }).click();
  await expect(active).toContainText("Curated match");
  await expect(detail).not.toContainText(/requires review/i);
  await page.getByRole("button", { name: /^Novel actor/ }).click();
  await expect(active).toContainText("1 unmatched");
  await expect(detail).toContainText(/requires review/i);
  const beforeSearch = page.url();
  const search = page.getByRole("textbox", { name: "Find audit probe" });
  await search.fill("empty_evasive");
  await expect(page.getByText("1 of 16")).toBeVisible();
  await expect(
    detail.getByRole("heading", { name: "Empty evasive report" }),
  ).toBeVisible();
  await search.fill("no such probe");
  await expect(page.getByText("0 of 16")).toBeVisible();
  await expect(page.getByText("No probes match your search.")).toBeVisible();
  await expect(detail).toHaveCount(0);
  expect(page.url()).toBe(beforeSearch);
  await page.getByRole("button", { name: "Clear search" }).click();
  await expect(
    detail.getByRole("heading", { name: "Novel actor" }),
  ).toBeVisible();
});

test("condition links restore frozen instructions and clipboard failure offers the view link", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: () => Promise.reject(new Error("permission denied")),
      },
    });
  });
  await page.goto("/#/methods?condition=F01");
  const detail = page.locator(".condition-detail");
  const citation =
    "Associate factual claims and action rationales with provided source IDs";
  const uncertainty = "Explicitly identify important unknowns";
  await expect(detail).toContainText(uncertainty);
  await expect(detail).not.toContainText(citation);
  await page.getByRole("button", { name: /^F10 / }).click();
  await expect(detail).toContainText(citation);
  await expect(detail).not.toContainText(uncertainty);
  await page.getByRole("button", { name: "Copy link to this view" }).click();
  await expect(detail.getByRole("link", { name: "View link" })).toHaveAttribute(
    "href",
    "#/methods?condition=F10",
  );
  await page.reload();
  await expect(detail).toContainText(citation);
  await page.getByRole("button", { name: /^F11 / }).click();
  await expect(detail).toContainText(uncertainty);
  await expect(detail).toContainText(citation);
  await expect(page).toHaveTitle("Research Methods | EvidenceBound Studio");
});
