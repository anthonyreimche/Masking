// The mask whose coverage core tints: hover wins, else the selected mask when
// its editor is on the Coverage tab. Ids can go stale (undo, delete-under-
// pointer races) — a stale id must fall through instead of blanking the tint.

import { describe, expect, it } from "vitest";
import type { Mask, MaskComponent } from "../src/safelight";
import { defaultMaskAdjustments } from "../src/masks";
import { coverageMaskId, liveBrush, outlinedBrushes } from "../src/viz";

const masks = [{ id: "a" }, { id: "b" }];

describe("coverageMaskId", () => {
  it("prefers the hovered mask, on either tab", () => {
    expect(coverageMaskId(masks, "b", "a", "coverage")).toBe("b");
    expect(coverageMaskId(masks, "b", null, "adjust")).toBe("b");
  });

  it("falls back to the selected mask when the hovered id is stale", () => {
    expect(coverageMaskId(masks, "gone", "a", "coverage")).toBe("a");
  });

  it("shows the selected mask only on the Coverage tab", () => {
    expect(coverageMaskId(masks, null, "a", "coverage")).toBe("a");
    expect(coverageMaskId(masks, null, "a", "adjust")).toBeNull();
  });

  it("resolves to none when every id is stale or absent", () => {
    expect(coverageMaskId(masks, "gone", "gone-too", "coverage")).toBeNull();
    expect(coverageMaskId(masks, null, null, "coverage")).toBeNull();
    expect(coverageMaskId([], "a", "a", "coverage")).toBeNull();
  });
});

describe("coverageMaskId with a mask the canvas tints itself", () => {
  it("leaves the selected mask to the canvas while its brush paints it, on either tab", () => {
    expect(coverageMaskId(masks, null, "a", "coverage", "a")).toBeNull();
    expect(coverageMaskId(masks, null, "a", "adjust", "a")).toBeNull();
  });

  it("still shows a hovered mask", () => {
    expect(coverageMaskId(masks, "b", "a", "coverage", "a")).toBe("b");
  });
});

describe("liveBrush", () => {
  const dabs = [{ x: 0.3, y: 0.5, radius: 0.04, erase: false, feather: 0.3 }];
  const brush = (over: Partial<MaskComponent> = {}): MaskComponent => ({
    id: "c", kind: "brush", mode: "add", invert: false, brush: { dabs, feather: 0.3 }, ...over,
  });
  const maskOf = (comp: MaskComponent, invert = false): Mask => ({
    id: "m", name: "Brush", visible: true, invert, opacity: 100, adj: defaultMaskAdjustments(), panels: [], components: [comp],
  });
  const painting = { activeTool: "mask", maskToolType: "brush", selectedMaskId: "m", selectedComponentId: "c" } as const;

  it("is the selected brush while the mask brush is held", () => {
    expect(liveBrush([maskOf(brush())], painting)).toEqual({ maskId: "m", dabs });
  });

  it("is none with another tool, or none held", () => {
    expect(liveBrush([maskOf(brush())], { ...painting, maskToolType: "radial" })).toBeNull();
    expect(liveBrush([maskOf(brush())], { ...painting, activeTool: "none" })).toBeNull();
  });

  it("is none for a brush whose dabs alone don't show the mask", () => {
    expect(liveBrush([maskOf(brush({ mode: "subtract" }))], painting)).toBeNull();
    expect(liveBrush([maskOf(brush({ invert: true }))], painting)).toBeNull();
    expect(liveBrush([maskOf(brush(), true)], painting)).toBeNull();
  });
});

describe("outlinedBrushes", () => {
  const dabs = [{ x: 0.3, y: 0.5, radius: 0.04, erase: false, feather: 0.3 }];
  const brush = (id: string, over: Partial<MaskComponent> = {}): MaskComponent => ({
    id, kind: "brush", mode: "add", invert: false, brush: { dabs, feather: 0.3 }, ...over,
  });
  const maskOf = (id: string, components: MaskComponent[]): Mask => ({
    id, name: id, visible: true, invert: false, opacity: 100, adj: defaultMaskAdjustments(), panels: [], components,
  });
  const none = { hoveredMaskId: null, selectedMaskId: null, selectedComponentId: null };

  it("is every brush of the selected mask, the selected one marked", () => {
    const all = [maskOf("a", [brush("c1"), brush("c2", { mode: "subtract" })]), maskOf("b", [brush("c3")])];
    expect(outlinedBrushes(all, { ...none, selectedMaskId: "a", selectedComponentId: "c2" })).toEqual([
      { id: "c1", dabs, selected: false },
      { id: "c2", dabs, selected: true },
    ]);
  });

  it("is the hovered mask's before the selected one's, and falls through a stale hover", () => {
    const all = [maskOf("a", [brush("c1")]), maskOf("b", [brush("c2")])];
    const ids = (hoveredMaskId: string) => outlinedBrushes(all, { ...none, hoveredMaskId, selectedMaskId: "a" }).map((b) => b.id);
    expect(ids("b")).toEqual(["c2"]);
    expect(ids("gone")).toEqual(["c1"]);
  });

  it("is none with no mask pointed at, or one that holds another kind, whose coverage its brushes don't show", () => {
    const radial: MaskComponent = { id: "r", kind: "radial", mode: "add", invert: false, radial: { cx: 0.5, cy: 0.5, rx: 0.1, ry: 0.1, feather: 0.5, angle: 0 } };
    expect(outlinedBrushes([maskOf("a", [brush("c1")])], none)).toEqual([]);
    expect(outlinedBrushes([maskOf("a", [brush("c1"), radial])], { ...none, selectedMaskId: "a" })).toEqual([]);
  });
});
