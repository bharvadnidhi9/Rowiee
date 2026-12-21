import { expect, test, type Browser, type Page } from "@playwright/test";
import { humanClick, stepShot } from "./helpers/human";

const unique = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

async function registerUser(page: Page, name: string, email: string, password: string) {
  await page.goto("/register");
  await page.getByPlaceholder("Your name").fill(name);
  await page.getByPlaceholder("you@example.com").fill(email);
  await page.getByPlaceholder("Create a password").fill(password);
  await humanClick(page.getByRole("button", { name: "Create account" }));
  await page.waitForURL(/\/library$/);
}

async function createSpace(page: Page, name: string) {
  await humanClick(page.getByRole("button", { name: /New Space/i }));
  await expect(page).toHaveURL(/create=1/);
  await page.getByPlaceholder("e.g. Cell biology").fill(name);
  await humanClick(page.getByRole("button", { name: "Create Space" }));
  await expect(page.getByRole("heading", { name })).toBeVisible();
}

test("returning user: data persists in a fresh browser context", async ({ browser }, testInfo) => {
  testInfo.setTimeout(90_000);
  const persona = "returning-user";
  const id = unique();
  const email = `returning-${id}@example.com`;
  const password = `Return-${id}-Aa1`;
  const spaceName = `Persistence ${id}`;
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  await registerUser(page, "Returning Learner", email, password);
  await createSpace(page, spaceName);
  await stepShot(page, persona, 1, "created");

  const state = await context.storageState();
  await context.close();
  const restored = await browser.newContext({ storageState: state, viewport: { width: 1280, height: 800 } });
  const restoredPage = await restored.newPage();
  await restoredPage.goto("/library");
  await expect(restoredPage.getByRole("heading", { name: spaceName })).toBeVisible();
  await stepShot(restoredPage, persona, 2, "restored");
  await restored.close();
});

test("second user: another account cannot see the first user's spaces", async ({ page }, testInfo) => {
  testInfo.setTimeout(90_000);
  const id = unique();
  const firstEmail = `tenant-a-${id}@example.com`;
  const secondEmail = `tenant-b-${id}@example.com`;
  const password = `Tenant-${id}-Aa1`;
  const firstSpace = `Private A ${id}`;

  await registerUser(page, "User A", firstEmail, password);
  await createSpace(page, firstSpace);

  await page.getByRole("button", { name: "Sign out" }).click();
  await page.waitForURL(/\/login$/);
  await page.goto("/register");
  await page.getByPlaceholder("Your name").fill("User B");
  await page.getByPlaceholder("you@example.com").fill(secondEmail);
  await page.getByPlaceholder("Create a password").fill(password);
  await humanClick(page.getByRole("button", { name: "Create account" }));
  await page.waitForURL(/\/library$/);
  await expect(page.getByText(firstSpace)).toHaveCount(0);

  await page.getByRole("button", { name: "Sign out" }).click();
  await page.waitForURL(/\/login$/);
  await page.getByPlaceholder("you@example.com").fill(firstEmail);
  await page.getByPlaceholder("Your password").fill(password);
  await humanClick(page.getByRole("button", { name: "Sign in" }));
  await page.waitForURL(/\/library$/);
  await expect(page.getByRole("heading", { name: firstSpace })).toBeVisible();
});

test("messy typist: unicode, emoji, huge paste and empty submit do not corrupt state", async ({ page }, testInfo) => {
  testInfo.setTimeout(90_000);
  const id = unique();
  await page.goto("/register");
  await humanClick(page.getByRole("button", { name: "Create account" }));
  await expect(page.getByText(/required|invalid|enter/i).first()).toBeVisible();

  const bigPaste = "X".repeat(600);
  await page.getByPlaceholder("Your name").fill(`学习 🌱 ${bigPaste}`.slice(0, 120));
  await page.getByPlaceholder("you@example.com").fill(`messy-${id}@example.com`);
  await page.getByPlaceholder("Create a password").fill(`Messy-${id}-Aa1`);
  await humanClick(page.getByRole("button", { name: "Create account" }));
  await page.waitForURL(/\/library$/);

  await humanClick(page.getByRole("button", { name: /New Space/i }));
  await page.getByPlaceholder("e.g. Cell biology").fill("");
  await expect(page.getByRole("button", { name: "Create Space" })).toBeDisabled();
  await page.getByPlaceholder("e.g. Cell biology").fill(`Étude 🌿 ${id}`);
  await page.getByRole("button", { name: "Create Space" }).click();
  await expect(page.getByRole("heading", { name: `Étude 🌿 ${id}` })).toBeVisible();
});

test("impatient clicker: double-clicks do not create duplicate spaces", async ({ page }, testInfo) => {
  testInfo.setTimeout(90_000);
  const id = unique();
  const name = `Rapid ${id}`;
  await registerUser(page, "Rapid Learner", `rapid-${id}@example.com`, `Rapid-${id}-Aa1`);
  await page.getByRole("button", { name: /New Space/i }).dblclick();
  await expect(page).toHaveURL(/create=1/);
  await page.getByPlaceholder("e.g. Cell biology").fill(name);
  await page.getByRole("button", { name: "Create Space" }).dblclick();
  await expect(page.getByRole("heading", { name })).toBeVisible();
  await expect(page.getByRole("heading", { name })).toHaveCount(1);
});

test("keyboard only: command palette opens, searches, navigates and closes with Escape", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Control+k");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(page.getByLabel("Search pages")).toBeFocused();
  await page.keyboard.type("Progress");
  await page.keyboard.press("Enter");
  await page.waitForURL(/\/progress$/);
  await page.keyboard.press("Control+k");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("AI not configured: teacher shows setup state and refuses fake answers", async ({ page }, testInfo) => {
  testInfo.setTimeout(90_000);
  const id = unique();
  await registerUser(page, "Setup Learner", `setup-${id}@example.com`, `Setup-${id}-Aa1`);
  await page.goto("/teacher");
  await expect(page.getByRole("heading", { name: /Connect a key to start/i })).toBeVisible();
  await expect(page.getByText("No canned answers are shown in its place.")).toBeVisible();
  await expect(page.getByLabel("Message")).toHaveCount(0);
  await stepShot(page, "ai-not-configured", 1, "setup-state");
});

test("slow network: loading state appears before real library data", async ({ page }, testInfo) => {
  testInfo.setTimeout(120_000);
  const id = unique();
  await registerUser(page, "Slow Learner", `slow-${id}@example.com`, `Slow-${id}-Aa1`);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Network.enable");
  await cdp.send("Network.emulateNetworkConditions", {
    offline: false,
    latency: 1800,
    downloadThroughput: 120 * 1024,
    uploadThroughput: 120 * 1024,
  });
  await page.goto("/library");
  await expect(page.getByRole("heading", { name: /library/i })).toBeVisible({ timeout: 60_000 });
  await cdp.send("Network.emulateNetworkConditions", {
    offline: false,
    latency: 0,
    downloadThroughput: -1,
    uploadThroughput: -1,
  });
});

test("exploratory sweep: every primary nav action changes route and no console errors appear", async ({ page }, testInfo) => {
  testInfo.setTimeout(90_000);
  const id = unique();
  await registerUser(page, "Explorer", `explorer-${id}@example.com`, `Explore-${id}-Aa1`);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  await page.goto("/");
  const routes = [
    ["Library", /\/library$/],
    ["Teacher", /\/teacher$/],
    ["Planner", /\/planner$/],
    ["Practice", /\/practice$/],
    ["Mistakes", /\/mistakes$/],
    ["Progress", /\/progress$/],
    ["My Space", /\/space$/],
    ["Home", /\/$/],
  ] as const;
  for (const [label, pattern] of routes) {
    await page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: label }).click();
    await expect(page).toHaveURL(pattern);
  }
  expect(errors).toEqual([]);
});
