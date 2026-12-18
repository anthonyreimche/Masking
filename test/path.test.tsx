// Path components (#396): an outline drawn point by point on the photo. A
// click places a point, a click on the first point closes the outline, a drag
// moves a point, Alt-click deletes one and a click on a closed outline adds
// one there. Like any component, a path adds to or subtracts from its mask.

import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { React, initRuntime } from "../src/rt";
import type { Mask, MaskComponent, PathMaskGeo } from "../src/safelight";
import { DEFAULT_MASK_PANELS, MAX_PATH_POINTS, defaultMaskAdjustments } from "../src/masks";
import { MasksPanel } from "../src/MasksPanel";
import { MASK_TOOL, MaskCanvas } from "../src/MaskCanvas";
import { maskTool, resetMaskTool, setMaskTool, type MaskTool } from "../src/state";
import { fakeApi, PARAMS, type Rig } from "./support/fake-api";

HTMLElement.prototype.setPointerCapture ??= () => {};

const TRIANGLE = [
  { x: 0.2, y: 0.2 },
  { x: 0.8, y: 0.2 },
  { x: 0.5, y: 0.8 },
];

const pathComp = (id: string, over: Partial<PathMaskGeo> = {}, mode: MaskComponent["mode"] = "add"): MaskComponent => ({
  id,
  kind: "path",
  mode,
  invert: false,
  path: { points: TRIANGLE, feather: 0.1, closed: true, ...over },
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

const RECT = { x: 0, y: 0, w: 1000, h: 1000 };

let rig: Rig;
const masks = () => rig.develop.getState().params.masks;
const setMasks = (next: Mask[], processVersion = 3) => rig.develop.setState({ params: { ...PARAMS, processVersion, masks: next } });
const labels = () => rig.calls.flatMap((c) => ("commitEdit" in c ? [c.commitEdit] : []));
const onlyPath = () => masks()[0]?.components[0]?.path;

beforeEach(() => {
  rig = fakeApi();
  initRuntime(rig.api);
  rig.api.develop.setCanvasTool(MASK_TOOL);
  resetMaskTool();
  setMasks([]);
});

afterEach(cleanup);

function canvas() {
  const { container } = render(<MaskCanvas rect={RECT} />);
  const el = container.firstElementChild;
  if (!el) throw new Error("MaskCanvas rendered nothing");
  return { el, container };
}

const press = (el: Element, x: number, y: number, init: Record<string, unknown> = {}) =>
  fireEvent.pointerDown(el, { pointerId: 1, button: 0, clientX: x, clientY: y, ...init });
const release = (el: Element) => fireEvent.pointerUp(el, { pointerId: 1 });
const clickAt = (el: Element, x: number, y: number, init: Record<string, unknown> = {}) => {
  press(el, x, y, init);
  release(el);
};

const arm = (over: Partial<MaskTool> = {}) =>
  setMaskTool({ activeTool: "mask", maskToolType: "path", maskCompMode: "add", maskAddTarget: "new", ...over });

const editing = (comp: MaskComponent, over: Partial<MaskTool> = {}) => {
  setMasks([mask("m1", [comp])]);
  arm({ selectedMaskId: "m1", selectedComponentId: comp.id, maskAddTarget: "current", ...over });
};

describe("drawing a path", () => {
  it("starts a mask named Path with its first point, open, as one step", () => {
    arm();
    clickAt(canvas().el, 200, 300);
    expect(masks()).toHaveLength(1);
    const [m] = masks();
    expect(m.name).toBe("Path");
    expect(m.components[0]).toMatchObject({ kind: "path", mode: "add", invert: false, path: { points: [{ x: 0.2, y: 0.3 }], feather: 0.1, closed: false } });
    expect(labels()).toEqual(["Add Path Point"]);
    expect(maskTool()).toMatchObject({ selectedMaskId: m.id, selectedComponentId: m.components[0].id, maskAddTarget: "current" });
  });

  it("places each further click as the next point", () => {
    arm();
    const { el } = canvas();
    clickAt(el, 200, 200);
    clickAt(el, 800, 200);
    clickAt(el, 500, 800);
    expect(masks()).toHaveLength(1);
    expect(onlyPath()?.points).toEqual(TRIANGLE);
    expect(onlyPath()?.closed).toBe(false);
    expect(labels()).toEqual(["Add Path Point", "Add Path Point", "Add Path Point"]);
  });

  it("closes the outline at a click on its first point", () => {
    editing(pathComp("p", { closed: false }));
    clickAt(canvas().el, 205, 196);
    expect(onlyPath()).toMatchObject({ points: TRIANGLE, closed: true });
    expect(labels()).toEqual(["Close Path"]);
  });

  it("can't close an outline of fewer than three points", () => {
    editing(pathComp("p", { points: TRIANGLE.slice(0, 2), closed: false }));
    clickAt(canvas().el, 200, 200);
    expect(onlyPath()).toMatchObject({ points: TRIANGLE.slice(0, 2), closed: false });
  });

  it("adds a path to the selected mask in the armed mode once the selected one is closed", () => {
    editing(pathComp("p"), { maskCompMode: "subtract" });
    clickAt(canvas().el, 900, 900);
    const [m] = masks();
    expect(m.components).toHaveLength(2);
    expect(m.components[1]).toMatchObject({ kind: "path", mode: "subtract", path: { points: [{ x: 0.9, y: 0.9 }], closed: false } });
    expect(maskTool().selectedComponentId).toBe(m.components[1].id);
  });

  it(`places no point past ${MAX_PATH_POINTS} across the photo's paths`, () => {
    const full = Array.from({ length: MAX_PATH_POINTS }, (_, i) => ({ x: i / MAX_PATH_POINTS, y: 0.1 }));
    editing(pathComp("p", { points: full, closed: false }));
    const { el } = canvas();
    clickAt(el, 500, 900);
    setMaskTool({ selectedComponentId: null });
    clickAt(el, 500, 900);
    expect(masks()[0].components).toHaveLength(1);
    expect(onlyPath()?.points).toHaveLength(MAX_PATH_POINTS);
    expect(labels()).toEqual([]);
  });
});

describe("editing a path", () => {
  it("moves a point by dragging it", () => {
    editing(pathComp("p"));
    const { el } = canvas();
    press(el, 800, 200);
    fireEvent.pointerMove(el, { pointerId: 1, clientX: 900, clientY: 100 });
    release(el);
    expect(onlyPath()?.points).toEqual([TRIANGLE[0], { x: 0.9, y: 0.1 }, TRIANGLE[2]]);
    expect(labels()).toEqual(["Move Path Point"]);
  });

  it("deletes a point at an Alt-click, opening an outline left with two", () => {
    editing(pathComp("p"));
    clickAt(canvas().el, 500, 800, { altKey: true });
    expect(onlyPath()).toMatchObject({ points: TRIANGLE.slice(0, 2), closed: false });
    expect(labels()).toEqual(["Delete Path Point"]);
  });

  it("removes the component with its last point", () => {
    editing(pathComp("p", { points: [{ x: 0.5, y: 0.5 }], closed: false }));
    clickAt(canvas().el, 500, 500, { altKey: true });
    expect(masks()).toEqual([]);
  });

  it("adds a point where a closed outline is clicked, between its ends", () => {
    editing(pathComp("p"));
    clickAt(canvas().el, 500, 202);
    expect(onlyPath()?.points).toEqual([TRIANGLE[0], { x: 0.5, y: 0.202 }, TRIANGLE[1], TRIANGLE[2]]);
    expect(labels()).toEqual(["Add Path Point"]);
  });

  it("edits the selected path's points whatever tool is armed", () => {
    editing(pathComp("p"), { maskToolType: "radial" });
    clickAt(canvas().el, 500, 800, { altKey: true });
    expect(onlyPath()?.points).toHaveLength(2);
  });
});

describe("the outline", () => {
  it("is drawn closed through the points, with a dot on each while selected", () => {
    editing(pathComp("p"));
    const { container } = canvas();
    const shape = container.querySelector("path[data-handle=shape]");
    expect(shape?.getAttribute("d")).toBe("M200 200 L800 200 L500 800 Z");
    expect(shape?.getAttribute("data-selected")).toBe("true");
    const dots = [...container.querySelectorAll("circle[data-path-point]")];
    expect(dots.map((d) => [d.getAttribute("cx"), d.getAttribute("cy")])).toEqual([
      ["200", "200"],
      ["800", "200"],
      ["500", "800"],
    ]);
  });

  it("is dashed when it subtracts, and has no dots when another component is selected", () => {
    setMasks([mask("m1", [pathComp("p", {}, "subtract"), pathComp("q")])]);
    arm({ selectedMaskId: "m1", selectedComponentId: "q" });
    const { container } = canvas();
    const shapes = [...container.querySelectorAll("path[data-handle=shape]")];
    expect(shapes.map((s) => s.getAttribute("data-dashed"))).toEqual(["true", "false"]);
    expect(container.querySelectorAll("circle[data-path-point]")).toHaveLength(3);
  });

  it("lights the point under the pointer", () => {
    editing(pathComp("p"));
    const { el, container } = canvas();
    fireEvent.pointerMove(el, { pointerId: 1, clientX: 803, clientY: 198 });
    const dots = [...container.querySelectorAll("circle[data-path-point]")];
    expect(dots.map((d) => d.getAttribute("data-hot"))).toEqual(["false", "true", "false"]);
  });

  it("follows the pointer from the last point while open", () => {
    editing(pathComp("p", { closed: false }));
    const { el, container } = canvas();
    fireEvent.pointerMove(el, { pointerId: 1, clientX: 300, clientY: 600 });
    const line = container.querySelector("line[data-path-next]");
    expect([line?.getAttribute("x1"), line?.getAttribute("y1"), line?.getAttribute("x2"), line?.getAttribute("y2")]).toEqual(["500", "800", "300", "600"]);
    expect(line?.getAttribute("data-dashed")).toBe("true");
  });
});

describe("the panel", () => {
  const button = (name: string) => screen.getByRole("button", { name });
  const item = (label: string) => screen.getByRole("menuitem", { name: label });

  it("offers Path among the drawn kinds and arms it for a new mask", () => {
    render(<MasksPanel />);
    fireEvent.click(button("+ Create Mask ▾"));
    fireEvent.click(item("Path"));
    expect(maskTool()).toMatchObject({ activeTool: "mask", maskToolType: "path", maskAddTarget: "new" });
  });

  it("holds Path back on a photo with the first processing, saying why", () => {
    setMasks([], 1);
    render(<MasksPanel />);
    fireEvent.click(button("+ Create Mask ▾"));
    expect(rig.menu()?.items.find((i) => i !== "separator" && i.label === "Path")).toMatchObject({
      disabled: true,
      title: "Needs the current processing: use Update processing on this photo first",
    });
  });

  it("sets the selected path's feather, committed as one step", () => {
    setMasks([mask("m1", [pathComp("p")])]);
    setMaskTool({ selectedMaskId: "m1", selectedComponentId: "p", maskTab: "coverage" });
    render(<MasksPanel />);
    const [feather] = rig.sliders(document.body);
    expect(feather).toMatchObject({ label: "Feather", value: 10, min: 0, max: 100 });
    act(() => feather.onChange(40));
    act(() => feather.onCommit?.());
    expect(onlyPath()?.feather).toBeCloseTo(0.4);
    expect(labels()).toEqual(["Mask Feather"]);
  });

  it("arms Path again when its row is clicked", () => {
    setMasks([mask("m1", [pathComp("p")])]);
    setMaskTool({ selectedMaskId: "m1", selectedComponentId: null, maskTab: "coverage" });
    render(<MasksPanel />);
    fireEvent.click(screen.getByText("Path"));
    expect(maskTool()).toMatchObject({ activeTool: "mask", maskToolType: "path", selectedComponentId: "p", maskAddTarget: "current" });
  });

  it.each<[string, Partial<MaskTool>, MaskComponent[], string]>([
    ["a new path", { maskAddTarget: "new" }, [], "Click the photo to place points, then the first point to close"],
    ["an open path", { selectedMaskId: "m1", selectedComponentId: "p" }, [pathComp("p", { closed: false })], "Click the photo to place points, then the first point to close"],
    ["a closed path", { selectedMaskId: "m1", selectedComponentId: "p" }, [pathComp("p")], "Drag a point to move it, Alt-click to delete it, click the outline to add one"],
    [
      "a photo full of points",
      { selectedMaskId: "m1", selectedComponentId: "p" },
      [pathComp("p", { points: Array.from({ length: MAX_PATH_POINTS }, (_, i) => ({ x: i / MAX_PATH_POINTS, y: 0 })), closed: false })],
      `A photo holds at most ${MAX_PATH_POINTS} path points`,
    ],
  ])("tells how to draw %s on Done", (_, tool, components, how) => {
    setMasks(components.length ? [mask("m1", components)] : []);
    arm(tool);
    render(<MasksPanel />);
    expect(button("Done").getAttribute("title")).toBe(how);
  });
});
