import { expect, test } from "@playwright/test";

test("home performance: capture real LCP and FPS in the browser", async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

  const metrics = await page.evaluate(async () => {
    const lcp = await new Promise<number>((resolve) => {
      let value = 0;
      const observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) value = entry.startTime;
      });
      observer.observe({ type: "largest-contentful-paint", buffered: true });
      setTimeout(() => {
        observer.disconnect();
        resolve(value);
      }, 1500);
    });

    const fps = await new Promise<number>((resolve) => {
      let frames = 0;
      const started = performance.now();
      function frame() {
        frames++;
        if (performance.now() - started >= 2000) resolve((frames * 1000) / (performance.now() - started));
        else requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    });

    return { lcpMs: Math.round(lcp), fps: Math.round(fps) };
  });

  await testInfo.attach("performance-metrics", { body: JSON.stringify(metrics, null, 2), contentType: "application/json" });
  console.log(`LCP=${metrics.lcpMs}ms FPS=${metrics.fps}`);
  expect(metrics.lcpMs).toBeGreaterThan(0);
  expect(metrics.fps).toBeGreaterThan(0);
});
