import fs from "node:fs";
import path from "node:path";
import axe from "axe-core";
import { expect, test } from "@playwright/test";

const routes = [
  ["home", "/"],
  ["library", "/library"],
  ["teacher", "/teacher"],
  ["planner", "/planner"],
  ["practice", "/practice"],
  ["mistakes", "/mistakes"],
  ["progress", "/progress"],
  ["space", "/space"],
  ["upload", "/upload"],
  ["login", "/login"],
  ["register", "/register"],
  ["design-system", "/design-system"],
] as const;

test("visual sweep: all routes, both themes, three widths, axe and overflow checks", async ({ page }, testInfo) => {
  testInfo.setTimeout(480_000);
  const report: string[] = [];
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];
  const failedRequests: string[] = [];
  const violations: string[] = [];
  const overflow: string[] = [];

  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });
  page.on("pageerror", (error) => pageErrors.push(error.message));
  page.on("requestfailed", (request) => {
    const failure = request.failure()?.errorText ?? "unknown";
    if (!failure.includes("ERR_ABORTED")) failedRequests.push(`${request.method()} ${request.url()} ${failure}`);
  });

  const id = Date.now().toString(36);
  const registered = await page.request.post("/api/auth/register", {
    data: {
      email: `visual-${id}@example.com`,
      password: `Visual-${id}-Aa1`,
      name: "Visual Reviewer",
      timezone: "UTC",
    },
  });
  expect(registered.ok()).toBeTruthy();

  await page.goto("/");
  for (const width of [390, 768, 1440]) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    for (const theme of ["dark", "light"] as const) {
      await page.evaluate((value) => localStorage.setItem("rowiee-theme", value), theme);
      for (const [name, route] of routes) {
        await page.goto(route);
        await page.waitForLoadState("networkidle");
        const directory = path.join("docs", "screenshots", `${theme}-${width}`);
        fs.mkdirSync(directory, { recursive: true });
        await page.screenshot({ path: path.join(directory, `${name}.png`), fullPage: true });
        const metrics = await page.evaluate(() => ({
          documentWidth: document.documentElement.scrollWidth,
          windowWidth: window.innerWidth,
          theme: document.documentElement.dataset.theme,
        }));
        if (metrics.documentWidth > metrics.windowWidth + 1) {
          overflow.push(`${theme}/${width}/${name}: ${metrics.documentWidth} > ${metrics.windowWidth}`);
        }
        if (metrics.theme !== theme) report.push(`THEME MISMATCH ${theme}/${width}/${name}: ${metrics.theme}`);
        if (width === 1440) {
          await page.addScriptTag({ content: axe.source });
          const result = await page.evaluate(async () => {
            const run = (window as unknown as { axe: typeof axe }).axe;
            return await run.run(document, { rules: { "color-contrast": { enabled: false } } });
          });
          for (const violation of result.violations) {
            violations.push(`${theme}/${name}: ${violation.id} (${violation.nodes.length})`);
          }
        }
      }
    }
  }

  fs.mkdirSync("docs/evidence", { recursive: true });
  report.push("VISUAL SWEEP RESULT");
  report.push(`Routes: ${routes.length}, themes: 2, widths: 3, screenshots: ${routes.length * 6}`);
  report.push(`Console errors: ${consoleErrors.length}`);
  consoleErrors.forEach((item) => report.push(`  console: ${item}`));
  report.push(`Page errors: ${pageErrors.length}`);
  pageErrors.forEach((item) => report.push(`  page: ${item}`));
  report.push(`Failed requests (excluding navigation aborts): ${failedRequests.length}`);
  failedRequests.forEach((item) => report.push(`  request: ${item}`));
  report.push(`Horizontal overflow: ${overflow.length}`);
  overflow.forEach((item) => report.push(`  overflow: ${item}`));
  report.push(`Axe violations at 1440: ${violations.length}`);
  violations.forEach((item) => report.push(`  axe: ${item}`));
  fs.writeFileSync(path.join("docs", "evidence", "G7_VISUAL_SWEEP.txt"), report.join("\n"), "utf8");

  expect(overflow).toEqual([]);
  expect(violations).toEqual([]);
  expect(pageErrors).toEqual([]);
  expect(failedRequests).toEqual([]);
  expect(consoleErrors).toEqual([]);
});
