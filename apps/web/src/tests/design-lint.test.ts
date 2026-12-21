import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

const root = path.resolve(process.cwd(), "src");
const allowedTokenFiles = new Set([
  path.join(root, "lib", "tokens.ts").replace(/\\/g, "/"),
  path.join(root, "app", "globals.css").replace(/\\/g, "/"),
]);

function sourceFiles(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) {
      out.push(...sourceFiles(full));
    } else if (/\.(ts|tsx|css)$/.test(name)) {
      out.push(full);
    }
  }
  return out;
}

describe("design lint", () => {
  const files = sourceFiles(root);

  it("does not contain raw hex/rgb colors outside token files", () => {
    const offenders: string[] = [];
    for (const file of files) {
      const normalized = file.replace(/\\/g, "/");
      if (allowedTokenFiles.has(normalized)) continue;
      const text = readFileSync(file, "utf8");
      if (/#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})\b/i.test(text) || /\brgba?\(|\bhsla?\(/i.test(text)) {
        offenders.push(path.relative(process.cwd(), file));
      }
    }
    expect(offenders).toEqual([]);
  });

  it("only declares the three approved font families", () => {
    const offenders: string[] = [];
    for (const file of files) {
      const normalized = file.replace(/\\/g, "/");
      if (normalized.includes("/tests/") || normalized.endsWith("/app/globals.css")) continue;
      const text = readFileSync(file, "utf8");
      if (/@font-face|fonts\.googleapis|fonts\.gstatic|font-family:\s*["'][^"']+["']/i.test(text)) {
        offenders.push(path.relative(process.cwd(), file));
      }
    }
    expect(offenders).toEqual([]);
  });

  it("every img element has an alt attribute", () => {
    const offenders: string[] = [];
    for (const file of files) {
      if (!/\.tsx$/.test(file)) continue;
      const text = readFileSync(file, "utf8");
      for (const match of text.matchAll(/<img\b[^>]*>/g)) {
        if (!/\balt=/.test(match[0])) offenders.push(path.relative(process.cwd(), file));
      }
    }
    expect(offenders).toEqual([]);
  });
});
