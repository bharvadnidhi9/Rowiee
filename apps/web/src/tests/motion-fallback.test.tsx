import React from "react";
import { render, waitFor } from "@testing-library/react";
import { ThemeProvider } from "@/components/theme-provider";
import { HeroSceneLazy } from "@/components/scene/hero-scene-lazy";

describe("reduced motion fallback", () => {
  it("renders the static composition when reduced motion is requested", async () => {
    vi.stubGlobal("matchMedia", (query: string) => ({
      matches: query.includes("prefers-reduced-motion"),
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }));

    const { container } = render(
      <ThemeProvider>
        <HeroSceneLazy />
      </ThemeProvider>,
    );

    await waitFor(() => {
      expect(container.querySelector("canvas")).toBeNull();
    });
    expect(container.querySelectorAll("div").length).toBeGreaterThan(0);
  });
});
