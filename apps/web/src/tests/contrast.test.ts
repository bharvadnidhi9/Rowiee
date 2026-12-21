import { contrastPairs, palette } from "@/lib/tokens";

function luminance(hex: string): number {
  const h = hex.replace("#", "");
  const channels = [0, 2, 4].map((i) => {
    const c = parseInt(h.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function ratio(a: string, b: string): number {
  const l1 = luminance(a);
  const l2 = luminance(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

describe("WCAG contrast", () => {
  it("all declared text pairs meet AA for normal text", () => {
    const failures = contrastPairs
      .map((pair) => ({ label: pair.label, value: ratio(pair.fg, pair.bg) }))
      .filter((row) => row.value < 4.5);
    expect(failures).toEqual([]);
  });

  it("keeps the palette exactly neutral apart from status colors", () => {
    expect(Object.keys(palette).sort()).toEqual(
      [
        "charcoal",
        "ghost",
        "linen",
        "mist",
        "mutedDark",
        "mutedLight",
        "overlay",
        "raised",
        "sage",
        "success",
        "warning",
        "error",
      ].sort(),
    );
  });
});
