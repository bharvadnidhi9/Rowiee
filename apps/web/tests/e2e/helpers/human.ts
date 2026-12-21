import path from "node:path";
import type { Locator, Page } from "@playwright/test";

const pause = (page: Page, ms: number) => page.waitForTimeout(ms);
const random = (min: number, max: number) => min + Math.random() * (max - min);

export async function humanType(locator: Locator, text: string, persona = "generic") {
  await locator.scrollIntoViewIfNeeded();
  await locator.click();
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const makeTypo = char !== " " && Math.random() < 0.06;
    if (makeTypo) {
      const wrong = char === "a" ? "s" : "a";
      await locator.pressSequentially(wrong, { delay: random(40, 130) });
      await pause(locator.page(), random(60, 180));
      await locator.press("Backspace");
    }
    await locator.pressSequentially(char, { delay: random(40, 130) });
    if (i > 0 && i % 12 === 0) await pause(locator.page(), random(80, 250));
  }
  await pause(locator.page(), random(150, 600));
  void persona;
}

export async function humanClick(locator: Locator) {
  await locator.scrollIntoViewIfNeeded();
  const box = await locator.boundingBox();
  const page = locator.page();
  if (box) {
    const startX = box.x + box.width * 0.25;
    const endX = box.x + box.width * 0.75;
    const y = box.y + box.height / 2;
    await page.mouse.move(startX, y - 8);
    await page.mouse.move((startX + endX) / 2, y, { steps: 3 });
    await page.mouse.move(endX, y);
  }
  await pause(page, random(150, 600));
  await locator.click();
}

export async function think(page: Page, min = 400, max = 1500) {
  await pause(page, random(min, max));
}

export async function stepShot(page: Page, persona: string, index: number, name: string) {
  const safe = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const directory = path.join("test-results", "humanized", persona);
  const file = path.join(directory, `${String(index).padStart(2, "0")}-${safe}-step.png`);
  await page.screenshot({ path: file, fullPage: false });
  return file;
}

export function simplePdfBytes(content: string): Buffer {
  const escaped = content.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
  const stream = Buffer.from(`BT /F1 14 Tf 72 720 Td (${escaped}) Tj ET`, "latin1");
  const objects = [
    Buffer.from("<< /Type /Catalog /Pages 2 0 R >>"),
    Buffer.from("<< /Type /Pages /Kids [3 0 R] /Count 1 >>"),
    Buffer.from("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>"),
    Buffer.concat([Buffer.from(`<< /Length ${stream.length} >>\nstream\n`, "latin1"), stream, Buffer.from("\nendstream")]),
    Buffer.from("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>"),
  ];
  const out = Buffer.from("%PDF-1.4\n", "ascii");
  const chunks: Buffer[] = [out];
  const offsets: number[] = [];
  let length = out.length;
  objects.forEach((object, index) => {
    offsets.push(length);
    const chunk = Buffer.concat([Buffer.from(`${index + 1} 0 obj\n`, "ascii"), object, Buffer.from("\nendobj\n")]);
    chunks.push(chunk);
    length += chunk.length;
  });
  let xref = Buffer.from(`xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`, "ascii");
  for (const offset of offsets) xref = Buffer.concat([xref, Buffer.from(`${String(offset).padStart(10, "0")} 00000 n \n`, "ascii")]);
  chunks.push(xref);
  chunks.push(Buffer.from(`trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${length}\n%%EOF\n`, "ascii"));
  return Buffer.concat(chunks);
}
