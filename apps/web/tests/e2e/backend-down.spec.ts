import { execFileSync, spawn } from "node:child_process";
import path from "node:path";
import { expect, test } from "@playwright/test";

const apiDir = path.resolve(__dirname, "../../../api");
const python = path.join(apiDir, ".venv", "Scripts", "python.exe");

function stopApi() {
  execFileSync("powershell.exe", [
    "-NoProfile",
    "-Command",
    "Get-NetTCPConnection -LocalPort 8000 -State Listen -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }",
  ], { stdio: "ignore" });
}

function startApi() {
  const child = spawn(python, ["-m", "uvicorn", "app.main:app", "--host", "127.0.0.1", "--port", "8000"], {
    cwd: apiDir,
    detached: true,
    stdio: "ignore",
    windowsHide: true,
  });
  child.unref();
}

async function waitForStatus(ok: boolean, timeoutMs = 30_000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const response = await fetch("http://127.0.0.1:3000/api/status");
      if (response.ok === ok) return;
    } catch {
      if (!ok) return;
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error(`status did not become ok=${ok}`);
}

test("backend down: offline state appears and recovers automatically when API returns", async ({ page }, testInfo) => {
  testInfo.setTimeout(120_000);
  await page.goto("/");
  await expect(page.getByText("Connected", { exact: true })).toBeVisible();

  stopApi();
  await waitForStatus(false);
  await expect(page.getByText("Offline", { exact: true })).toBeVisible({ timeout: 20_000 });

  startApi();
  await waitForStatus(true);
  await expect(page.getByText("Connected", { exact: true })).toBeVisible({ timeout: 30_000 });
});
