// Safelight — founded and principally authored by Anthony Reimche.
// Copyright (C) 2026 Anthony Reimche. Licensed under the GNU GPL v3 with an
// attribution-preservation term (GPL v3 §7b) — see LICENSE. This notice must
// be preserved in derived versions.

// An extension's mask component (Safelight 3.2.8) at line 3: its coverage is a
// channel of the raster core packs for the photo (uMaskRasters), inversion
// included, so the program reads it as it is. Lines 1 and 2 never read one.

import { describe, expect, it } from "vitest";
import type { DevelopParams, Mask, MaskComponent } from "../src/safelight";
import { DEFAULT_MASK_PANELS, MAX_PATH_POINTS, defaultMaskAdjustments } from "../src/masks";
import { masksStage, rasterChannels } from "../src/stages";
import { DERIVE_CTX, PARAMS } from "./support/fake-api";

const fuzzy = (id: string, over: Partial<MaskComponent> = {}): MaskComponent => ({
  id,
  kind: "extension",
  mode: "add",
  invert: false,
  extension: { type: "fuzzy-select.fuzzy", values: { seeds: [] } },
  ...over,
});

const brush = (id: string): MaskComponent => ({
  id,
  kind: "brush",
  mode: "add",
  invert: false,
  brush: { dabs: [], feather: 0.5 },
});

const mask = (id: string, components: MaskComponent[]): Mask => ({
  id,
  name: id,
  visible: true,
  invert: false,
  opacity: 100,
  adj: defaultMaskAdjustments(),
  panels: [...DEFAULT_MASK_PANELS],
  components,
});

const params = (masks: Mask[]): DevelopParams => ({ ...PARAMS, masks });

const derived = (line: 1 | 2 | 3, masks: Mask[]) => {
  const values = masksStage(line).derive?.(params(masks), DERIVE_CTX) ?? {};
  const ints = (key: string) => values[key] as number[];
  return { type: ints("uCompType"), ch: ints("uCompBrushCh"), invert: ints("uCompInvert") };
};

describe("the raster channels", () => {
  it("go to extension components by their place among them across masks, the fifth and later none", () => {
    const masks = [
      mask("m1", [fuzzy("a"), brush("b1"), fuzzy("b")]),
      mask("m2", [fuzzy("c"), fuzzy("d"), fuzzy("e")]),
    ];
    expect(rasterChannels(masks)).toEqual({ a: 0, b: 1, c: 2, d: 3, e: -1 });
  });

  it("skip a component marked extension without its values", () => {
    expect(rasterChannels([mask("m1", [{ ...fuzzy("a"), extension: undefined }, fuzzy("b")])])).toEqual({ b: 0 });
  });
});

describe("line 3", () => {
  const stage = masksStage(3);

  it("declares the raster core feeds", () => {
    expect(stage.textures).toContainEqual({ key: "uMaskRasters", kind: "dynamic" });
  });

  it("reads an extension component's channel of the raster, nothing where none is held", () => {
    expect(stage.helpers).toContain("} else if (type == 5) {");
    expect(stage.helpers).toMatch(/textureLod\(uMaskRasters, uv, 0\.0\)/);
    expect(stage.helpers).toMatch(/textureSize\(uMaskRasters, 0\)\.x < 2/);
  });

  it("draws an extension component from its channel, the brush atlas keeping its own", () => {
    const got = derived(3, [mask("m1", [brush("b1"), fuzzy("a"), brush("b2"), fuzzy("b")])]);
    expect(got.type.slice(0, 4)).toEqual([2, 5, 2, 5]);
    expect(got.ch.slice(0, 4)).toEqual([0, 0, 1, 1]);
  });

  it("leaves an extension component's inversion to the raster, which holds it", () => {
    const got = derived(3, [mask("m1", [fuzzy("a", { invert: true }), { ...brush("b1"), invert: true }])]);
    expect(got.invert.slice(0, 2)).toEqual([0, 1]);
  });

  it("gives the fifth extension component no channel", () => {
    const comps = ["a", "b", "c", "d", "e"].map((id) => fuzzy(id, { invert: true }));
    const got = derived(3, [mask("m1", comps)]);
    expect(got.type.slice(0, 5)).toEqual([5, 5, 5, 5, 5]);
    expect(got.ch.slice(0, 5)).toEqual([0, 1, 2, 3, -1]);
    expect(got.invert.slice(0, 5)).toEqual([0, 0, 0, 0, 0]);
  });
});

// Where a stage fills the frame past the photo's edge (Safelight 3.4.0), a
// brush lies where it was painted, and an extension's component, which reads
// the photo, covers a copy as it covers the place copied from.
describe("past the photo's edge", () => {
  const plain = masksStage(3).helpers ?? "";
  const past = masksStage(3, true).helpers ?? "";

  it("reads the brushes through Safelight, and an extension's coverage where the copy came from", () => {
    expect(past).toContain("vec4 cov = slBrushCoverage(uv);");
    expect(past).toContain("textureLod(uMaskRasters, uv - slPlaceShift, 0.0)");
    expect(past).not.toContain("uMaskTex");
  });

  it("changes nothing else", () => {
    const back = past.replace("slBrushCoverage(uv)", "texture(uMaskTex, uv)").replace("uv - slPlaceShift", "uv");
    expect(back).toBe(plain);
  });

  it("names nothing an older Safelight lacks unless asked", () => {
    expect(plain).not.toMatch(/slBrushCoverage|slPlaceShift/);
  });
});

describe.each([1, 2] as const)("line %i", (line) => {
  const stage = masksStage(line);

  it("declares no raster and reads none", () => {
    expect(stage.textures).toEqual([{ key: "uMaskCurves", kind: "photo" }]);
    expect(stage.helpers).not.toContain("uMaskRasters");
    expect(stage.helpers).not.toContain("type == 5");
  });

  it("draws an extension component as a brush with no channel, never inverted", () => {
    const got = derived(line, [mask("m1", [fuzzy("a", { invert: true }), brush("b1")])]);
    expect(got.type.slice(0, 2)).toEqual([2, 2]);
    expect(got.ch.slice(0, 2)).toEqual([-1, 0]);
    expect(got.invert.slice(0, 2)).toEqual([0, 0]);
  });
});

// A path (#396) on line 3: its points ride uPathPts, two to a row, and the
// program tells inside its closed outline from outside, feathered across it.
describe("paths", () => {
  const square = [
    { x: 0.2, y: 0.2 },
    { x: 0.8, y: 0.2 },
    { x: 0.8, y: 0.8 },
    { x: 0.2, y: 0.8 },
  ];
  const path = (id: string, over: Partial<NonNullable<MaskComponent["path"]>> = {}): MaskComponent => ({
    id,
    kind: "path",
    mode: "subtract",
    invert: false,
    path: { points: square, feather: 0.5, closed: true, ...over },
  });
  const geometry = (line: 1 | 2 | 3, masks: Mask[]) => {
    const values = masksStage(line).derive?.(params(masks), DERIVE_CTX) ?? {};
    const at = (key: string) => values[key] as number[];
    return { type: at("uCompType"), a: at("uCompGeoA"), b: at("uCompGeoB"), points: at("uPathPts"), ch: at("uCompBrushCh") };
  };

  it("declares their points on line 3, within an official stage's 256", () => {
    const uniform = masksStage(3).uniforms.find((u) => u.key === "uPathPts");
    expect(uniform).toMatchObject({ glslType: "vec4", length: MAX_PATH_POINTS / 2 });
    expect(uniform?.length).toBeLessThanOrEqual(256);
    expect(masksStage(3).helpers).toContain("} else if (type == 6) {");
  });

  it("places each closed path's points in turn, with where they start, how many and how far its feather reaches", () => {
    const tri = [{ x: 0.1, y: 0.1 }, { x: 0.3, y: 0.1 }, { x: 0.2, y: 0.4 }];
    const got = geometry(3, [mask("m1", [brush("b1"), path("p1")]), mask("m2", [path("p2", { points: tri, feather: 1 })])]);
    expect(got.type.slice(0, 3)).toEqual([2, 6, 6]);
    expect(got.a.slice(4, 12)).toEqual([0, 4, 0, 0, 4, 3, 0, 0]);
    expect(got.b[4]).toBeCloseTo(0.125 * 0.25, 9);
    expect(got.b[8]).toBeCloseTo(0.125, 9);
    expect(got.points.slice(0, 14)).toEqual([0.2, 0.2, 0.8, 0.2, 0.8, 0.8, 0.2, 0.8, 0.1, 0.1, 0.3, 0.1, 0.2, 0.4]);
    expect(got.points).toHaveLength(MAX_PATH_POINTS * 2);
  });

  it("draws nothing for an open path, or one with too few points", () => {
    const got = geometry(3, [mask("m1", [path("open", { closed: false }), path("two", { points: square.slice(0, 2) }), path("p")])]);
    expect(got.type.slice(0, 3)).toEqual([2, 2, 6]);
    expect(got.ch.slice(0, 3)).toEqual([-1, -1, -1]);
    expect(got.a.slice(8, 10)).toEqual([0, 4]);
  });

  it("gives a path past the room left no points, and the next that fits its own", () => {
    const many = Array.from({ length: MAX_PATH_POINTS - 3 }, (_, i) => ({ x: i / MAX_PATH_POINTS, y: (i % 2) * 0.5 }));
    const got = geometry(3, [mask("m1", [path("big", { points: many }), path("square"), path("tri", { points: square.slice(0, 3) })])]);
    expect(got.type.slice(0, 3)).toEqual([6, 2, 6]);
    expect(got.a.slice(8, 10)).toEqual([MAX_PATH_POINTS - 3, 3]);
    expect(rasterChannels([mask("m1", [path("p")])])).toEqual({});
  });

  it.each([1, 2] as const)("draws nothing on line %i, which has no points", (line) => {
    const got = geometry(line, [mask("m1", [path("p")])]);
    expect(got.type[0]).toBe(2);
    expect(got.ch[0]).toBe(-1);
    expect(got.points).toBeUndefined();
    expect(masksStage(line).helpers).not.toContain("pathPoint");
  });
});
