import { describe, expect, it } from "vitest";
import type { UITokens } from "../src/safelight";
import { cls, masksCss } from "../src/styles";

const tokens = new Proxy({}, { get: (_, key) => `var(--${String(key)})` }) as UITokens;

const colourOf = (css: string, mode: string): string | undefined =>
  css.match(new RegExp(`\.${cls.mode}\.${mode} \{ color: ([^;]+);`))?.[1];

describe("mode chip colours", () => {
  const css = masksCss(tokens);

  it("gives union a label colour like the other two modes", () => {
    expect(colourOf(css, cls.add)).toBe("var(--labelGreen)");
    expect(colourOf(css, cls.subtract)).toBe("var(--labelYellow)");
    expect(colourOf(css, cls.intersect)).toBe("var(--labelBlue)");
  });
});
