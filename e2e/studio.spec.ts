import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
const admin = "http://127.0.0.1:3101/inventory/arc?studio=ember";
test.beforeEach(async ({ request }) => {
  expect((await request.post("http://127.0.0.1:3102/reset")).ok()).toBe(true);
});
test("S3.1 server HTML isolates stores", async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  for (const [scope, price] of [
    ["ember", "$84"],
    ["juniper", "$104"],
    ["ember", "$84"],
  ]) {
    await page.goto("http://127.0.0.1:3100/" + scope + "/products/arc");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Arc vessel",
    );
    await expect(page.locator("main")).toContainText(price!);
    await expect(page.locator("link[rel=canonical]")).toHaveAttribute(
      "href",
      "http://127.0.0.1:3100/" + scope + "/products/arc",
    );
    await expect(page).toHaveTitle(/Arc vessel/);
  }
  await page.close();
});
test("S3.2 stale checkout, denied edit and stock refresh", async ({
  page,
  context,
}) => {
  await page.goto("/ember/products/arc");
  await page.getByRole("button", { name: "Add to bag" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  const editor = await context.newPage();
  await editor.goto(admin);
  await editor.getByLabel("Quantity").fill("0");
  await editor.getByRole("button", { name: "Save changes" }).click();
  await expect(editor.getByRole("status")).toHaveText("Inventory updated");
  await page.getByRole("button", { name: "Place demo order" }).click();
  await expect(page.getByRole("status")).toContainText("Stock changed");
  await page.reload();
  await expect(page.getByRole("button", { name: "Sold out" })).toBeDisabled();
  await editor.getByLabel("Quantity").fill("-1");
  await editor.getByRole("button", { name: "Save changes" }).click();
  await expect(editor.getByRole("status")).toContainText("whole number");
  await editor.reload();
  await expect(editor.getByLabel("Quantity")).toHaveValue("0");
});
test("S3.3 accessible storefront and RTL mobile sheet", async ({
  page,
  browserName,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/ember");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  if (browserName === "chromium") {
    await page.screenshot({
      path: "test-results/storefront.png",
      fullPage: true,
    });
    const issues = (await new AxeBuilder({ page }).analyze()).violations.filter(
      (issue) => ["critical", "serious"].includes(issue.impact ?? ""),
    );
    expect(issues.map((i) => [i.id, i.nodes.map((n) => n.target)])).toEqual([]);
  }
  for (const width of [360, 768, 1440]) {
    await page.setViewportSize({ width, height: 840 });
    for (const label of ["فارسی", "English"]) {
      await page.getByRole("button", { name: label }).click();
      await expect(page.locator("html")).toHaveAttribute(
        "dir",
        label === "فارسی" ? "rtl" : "ltr",
      );
      for (let i = 0; i < 2; i++) {
        await page
          .getByRole("button", { name: /Change theme|تغییر ظاهر/ })
          .click();
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
        ).toBeLessThanOrEqual(width);
      }
      const trigger = page.getByRole("button", { name: /Sort by|مرتب‌سازی/ });
      await trigger.click();
      await expect(page.getByRole("dialog")).toBeVisible();
      if (width === 360)
        expect(
          await page
            .getByRole("dialog")
            .evaluate((n) => n.getBoundingClientRect().bottom),
        ).toBeCloseTo(840, 0);
      await page.keyboard.press("Escape");
      await expect(trigger).toBeFocused();
    }
  }
  expect(errors).toEqual([]);
});
