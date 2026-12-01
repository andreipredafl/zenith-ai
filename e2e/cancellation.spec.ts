import { expect, test } from "@playwright/test";
import { Client } from "pg";

const subscriberId = "aaaaaaaa-0000-4000-8000-000000000011";

test.beforeEach(async () => {
  const db = new Client({ connectionString: process.env.DATABASE_URL });
  await db.connect();
  await db.query(
    "UPDATE subscriptions SET status = 'active', paused_until = NULL, discount_percent = NULL, canceled_at = NULL WHERE subscriber_id = $1",
    [subscriberId]
  );
  await db.end();
});

test("accepts a discount instead of canceling", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Cancel subscription" }).click();
  await page.getByRole("button", { name: "Get 20% off" }).click();
  await expect(page.getByRole("heading", { name: "You now have 20% off" })).toBeVisible();

  await page.getByRole("button", { name: "Back to subscription" }).click();
  await expect(page.getByRole("heading", { name: "Current plan" })).toBeVisible();
  await expect(page.getByText("Active", { exact: true })).toBeVisible();
  await expect(page.getByText("20% off", { exact: true })).toBeVisible();
});
