import { expect, test } from "@playwright/test";
import { humanClick, humanType, simplePdfBytes, stepShot, think } from "./helpers/human";

test("first timer: register, build library, confirm syllabus PDF, reach AI setup state", async ({ page }, testInfo) => {
  testInfo.setTimeout(120_000);
  const persona = "first-timer-phone";
  await page.setViewportSize({ width: 390, height: 844 });
  let step = 0;

  const id = Date.now().toString(36);
  const email = `learner-${id}@example.com`;
  const password = `Learn-${id}-Aa1`;
  const spaceName = `Cell biology ${id}`;

  await page.goto("/register");
  await expect(page.getByRole("heading", { name: "Create account" })).toBeVisible();
  await stepShot(page, persona, ++step, "register-empty");

  await humanType(page.getByPlaceholder("Your name"), "Rowiee Learner", persona);
  await humanType(page.getByPlaceholder("you@example.com"), email, persona);
  await humanType(page.getByPlaceholder("Create a password"), password, persona);
  await stepShot(page, persona, ++step, "register-filled");
  await humanClick(page.getByRole("button", { name: "Create account" }));
  await page.waitForURL(/\/library$/);
  await expect(page.getByRole("heading", { name: /library/i })).toBeVisible();
  await stepShot(page, persona, ++step, "library-empty");

  await humanClick(page.getByRole("button", { name: /New Space/i }));
  await expect(page).toHaveURL(/create=1/);
  await humanType(page.getByPlaceholder("e.g. Cell biology"), spaceName, persona);
  await humanClick(page.getByRole("button", { name: "Create Space" }));
  await page.waitForURL(/space=/);
  await expect(page.getByRole("heading", { name: spaceName })).toBeVisible();
  await stepShot(page, persona, ++step, "space-created");

  await humanType(page.getByLabel(`New subject in ${spaceName}`), "Biology", persona);
  await humanClick(page.getByRole("button", { name: "Add subject" }));
  await expect(page.getByText("Biology", { exact: true })).toBeVisible();
  await humanType(page.getByLabel("New chapter in Biology"), "Unit 1", persona);
  await humanClick(page.getByRole("button", { name: "Add chapter" }));
  await expect(page.getByText("Unit 1", { exact: true }).first()).toBeVisible();
  await humanType(page.getByLabel("New topic in Unit 1"), "Mitosis", persona);
  await humanClick(page.getByRole("button", { name: "Add topic" }));
  await expect(page.getByRole("link", { name: "Mitosis" })).toBeVisible();
  await stepShot(page, persona, ++step, "tree-built");

  const pdf = simplePdfBytes("1. Cell Biology\n1.1 Mitosis\n1.1.1 Phases of mitosis\n2. Genetics\n2.1 Inheritance");
  await page.locator('input[type="file"]').setInputFiles({ name: "syllabus.pdf", mimeType: "application/pdf", buffer: pdf });
  await page.waitForURL(/\/upload\?source=/);
  await expect(page.getByRole("heading", { name: /Review the structure/i })).toBeVisible();
  await stepShot(page, persona, ++step, "upload-review");

  await page.getByLabel("Space for confirmed structure").selectOption({ label: spaceName });
  const confirm = page.getByRole("button", { name: /Confirm structure/i });
  await expect(confirm).toBeEnabled();
  await humanClick(confirm);
  await page.waitForURL(/\/library\?space=/);
  await stepShot(page, persona, ++step, "structure-confirmed");

  await page.goto("/teacher");
  await expect(page.getByRole("heading", { name: /Connect a key to start/i })).toBeVisible();
  await expect(page.getByText("No canned answers are shown in its place.")).toBeVisible();
  await stepShot(page, persona, ++step, "ai-setup-state");

  await think(page, 400, 900);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  expect(errors).toEqual([]);
});
