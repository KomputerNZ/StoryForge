import { describe, expect, it } from "vitest";

import { canRevealThemeWithViewTransition } from "./theme-transition";

describe("canRevealThemeWithViewTransition", () => {
  it("allows the reveal when the API exists outside Linux desktop", () => {
    expect(
      canRevealThemeWithViewTransition(
        true,
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0",
      ),
    ).toBe(true);
    expect(
      canRevealThemeWithViewTransition(
        true,
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15",
      ),
    ).toBe(true);
    expect(
      canRevealThemeWithViewTransition(
        true,
        "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/120.0.0.0 Mobile",
      ),
    ).toBe(true);
  });

  it("skips the reveal on Linux desktop even when the API exists", () => {
    expect(
      canRevealThemeWithViewTransition(
        true,
        "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/60.5 Safari/605.1.15",
      ),
    ).toBe(false);
  });

  it("skips the reveal when the API is missing", () => {
    expect(
      canRevealThemeWithViewTransition(
        false,
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0",
      ),
    ).toBe(false);
  });
});
