// What activate() registers, the stage that declares the masks (its text
// pinned by the hashes core holds for each line), the coverage core is asked
// to tint, the panel and the canvas tool: drawing, painting, editing handles,
// and the shortcuts and Escape core hands the tool.

import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { LINE, PANEL_ID, STYLESHEET_ID, activate, deactivate } from "../src/index";
import { React } from "../src/rt";
import type { DevelopParams, Mask, MaskComponent, MaskPanelEntry, ProcessingStageContribution } from "../src/safelight";
import { DEFAULT_MASK_PANELS, MAX_MASKS, defaultColorRange, defaultLumRange, defaultMaskAdjustments } from "../src/masks";
import { MasksPanel } from "../src/MasksPanel";
import { BRUSH_OUTLINE_SLOT, BrushOutline } from "../src/BrushOutline";
import { MASK_TOOL, MaskCanvas } from "../src/MaskCanvas";
import { type Line, STAGE_ID, masksStage } from "../src/stages";
import { BRUSH_MASK_LOOK, type MaskTool, maskTool, setMaskTool } from "../src/state";
import { cls } from "../src/styles";
import { ScopedMask, fakeApi, type Rig } from "./support/fake-api";

// jsdom has no pointer capture.
HTMLElement.prototype.setPointerCapture ??= () => {};

/** core's ESSENTIAL_LINE_HASHES for safelight.masks.coverage. */
const LINE_HASHES: Record<Line, string> = {
  1: "19474e2690a267a8dd81dbc3a248c6831f990c9673629fb9842cb27368d92fbc",
  2: "84c45658aa749f02ef686b98dda4249aed77bce8383c9763d3b712f462d15667",
  3: "40f3d367f1da73f73478bbb7dcf06a2c0b8a40cac8cc352345789242c9d4d6d6",
};

type StageText = ProcessingStageContribution & { defines?: Record<string, number>; patch?: unknown };

/** What a line's hash covers, as the app's stageText writes it. */
const stageText = (s: StageText): string =>
  JSON.stringify([
    s.id, s.phase, s.priority ?? null, s.anchor ?? null, s.glsl, s.helpers ?? null, s.uniforms, s.textures ?? null,
    ...(s.defines ? [s.defines, s.patch ?? null] : []),
  ]);

const comp = (over: Partial<MaskComponent> = {}): MaskComponent => ({
  id: "c1",
  kind: "radial",
  mode: "add",
  invert: false,
  radial: { cx: 0.5, cy: 0.5, rx: 0.2, ry: 0.2, feather: 0.5, angle: 0 },
  ...over,
});

const mask = (over: Partial<Mask> = {}): Mask => ({
  id: "m1",
  name: "Mask 1",
  visible: true,
  invert: false,
  opacity: 100,
  adj: defaultMaskAdjustments(),
  panels: [...DEFAULT_MASK_PANELS],
  components: [comp()],
  ...over,
});

let rig: Rig;
const params = () => rig.develop.getState().params;
const masks = () => params().masks;
const setParams = (over: Partial<DevelopParams>) => rig.develop.setState({ params: { ...params(), ...over } });
const labels = () => rig.calls.flatMap((c) => ("commitEdit" in c ? [c.commitEdit] : []));
const RECT = { x: 0, y: 0, w: 1000, h: 1000 };

beforeEach(() => {
  rig = fakeApi();
  activate(rig.api);
});

afterEach(() => {
  deactivate();
  cleanup();
});

describe("activate", () => {
  it("registers the Masking panel, as core's core.masks did, and this line's stage", () => {
    expect(PANEL_ID).toBe("core.masks");
    expect(rig.panels).toEqual([
      {
        id: "core.masks",
        title: "Masking",
        component: MasksPanel,
        defaultDock: { module: "develop", direction: "left", order: 0, width: 240, height: 240 },
        modules: ["develop"],
        onReset: expect.any(Function),
      },
    ]);
    expect(rig.stylesheets.map((s) => s.id)).toEqual([STYLESHEET_ID]);
    expect(rig.stages.map((s) => s.id)).toEqual([STAGE_ID]);
    expect(stageText(rig.stages[0])).toBe(stageText(masksStage(LINE)));
  });

  it("registers the stage that reads past the photo's edge on a Safelight that has what it names", () => {
    deactivate();
    rig = fakeApi();
    activate(Object.assign(rig.api, { registerLibraryGrouping: () => {} }));
    expect(stageText(rig.stages[0])).toBe(stageText(masksStage(LINE, true)));
  });

  it("removes every mask as one step on reset, dropping the selection", () => {
    setParams({ masks: [mask()] });
    setMaskTool({ selectedMaskId: "m1", selectedComponentId: "c1" });
    rig.calls.length = 0;
    rig.panels[0].onReset?.();
    expect(rig.calls).toEqual([{ resetParams: ["masks"], label: "Reset Masking" }]);
    expect(maskTool()).toMatchObject({ selectedMaskId: null, selectedComponentId: null });
  });

  it("holds the canvas while the mask tool is armed, and lets go when it is left", () => {
    act(() => setMaskTool({ activeTool: "mask" }));
    expect(rig.held()).toBe(MASK_TOOL);
    act(() => setMaskTool({ activeTool: "none" }));
    expect(rig.held()).toBeNull();
  });

  it("registers how brush masks show as its one preference, tinted unless changed, and the outline's overlay", () => {
    expect(rig.settingsSections.map((s) => s.title)).toEqual(["Masking"]);
    expect(rig.settingsSections[0].fields).toMatchObject([
      { key: BRUSH_MASK_LOOK, type: "select", default: "tint", options: [{ value: "tint" }, { value: "outline" }] },
    ]);
    expect(rig.slots).toEqual([{ id: BRUSH_OUTLINE_SLOT, slot: "develop-canvas-overlay", component: BrushOutline }]);
  });

  // Delete takes the selected component with no tool on through core's action
  // claim (Safelight 3.2.10), so the canvas is held only while a tool is armed
  // and a plain drag still pans, a click still zooms.
  it("claims Delete for the selected component with no tool on, without holding the canvas", () => {
    setParams({ masks: [mask()] });
    act(() => setMaskTool({ activeTool: "none", selectedMaskId: "m1", selectedComponentId: "c1" }));
    expect(rig.held()).toBeNull();
    const claim = rig.claim();
    expect(claim?.wants("mask.delete")).toBe(true);
    expect(claim?.onAction("mask.delete")).toBe(true);
    expect(masks()).toEqual([]);
    expect(labels()).toEqual(["Delete Component"]);
    expect(rig.held()).toBeNull();
  });

  it("keeps Delete after it leaves the mask selected with none, so the next never reaches the photo", () => {
    setParams({ masks: [mask({ components: [comp(), comp({ id: "c2" })] })] });
    act(() => setMaskTool({ activeTool: "none", selectedMaskId: "m1", selectedComponentId: "c1" }));
    act(() => void rig.claim()?.onAction("mask.delete"));
    expect(masks()[0].components.map((c) => c.id)).toEqual(["c2"]);
    expect(maskTool()).toMatchObject({ selectedMaskId: "m1", selectedComponentId: null });
    expect(rig.claim()?.wants("mask.delete")).toBe(true);
    act(() => void rig.claim()?.onAction("mask.delete"));
    expect(masks()[0].components.map((c) => c.id)).toEqual(["c2"]);
    expect(labels()).toEqual(["Delete Component"]);
  });

  it("leaves Delete to the photo with no mask selected, and the brush keys to an armed brush", () => {
    setParams({ masks: [mask()] });
    act(() => setMaskTool({ activeTool: "none", selectedMaskId: null, selectedComponentId: null, brushFeather: 0.5 }));
    expect(rig.claim()?.wants("mask.delete")).toBe(false);
    act(() => setMaskTool({ selectedMaskId: "m1", selectedComponentId: "c1" }));
    expect(rig.claim()?.wants("brush.featherUp")).toBe(false);
    expect(rig.claim()?.onAction("brush.featherUp")).toBe(false);
    expect(maskTool().brushFeather).toBe(0.5);
  });

  it("starts building the program with the masks in each time the mask tool is armed", () => {
    act(() => setMaskTool({ activeTool: "mask" }));
    expect(rig.prewarms()).toBe(1);
    act(() => setMaskTool({ maskToolType: "brush" }));
    act(() => setMaskTool({ activeTool: "none" }));
    expect(rig.prewarms()).toBe(1);
    act(() => setMaskTool({ activeTool: "mask" }));
    expect(rig.prewarms()).toBe(2);
  });

  it("arms the tool on a Safelight too old to take the hint", () => {
    deactivate();
    rig = fakeApi({ prewarmApi: false });
    activate(rig.api);
    act(() => setMaskTool({ activeTool: "mask" }));
    expect(rig.held()).toBe(MASK_TOOL);
  });

  it("leaves the tool, the selection, the hover and the eyedropper when another photo opens", () => {
    setParams({ masks: [mask()] });
    setMaskTool({ activeTool: "mask", selectedMaskId: "m1", selectedComponentId: "c1", hoveredMaskId: "m1", maskColorPicking: true });
    act(() => rig.develop.setState({ photoId: "q" }));
    expect(rig.held()).toBeNull();
    expect(maskTool()).toMatchObject({
      activeTool: "none",
      selectedMaskId: null,
      selectedComponentId: null,
      hoveredMaskId: null,
      maskColorPicking: false,
    });
  });
});

describe("the coverage core tints", () => {
  beforeEach(() => setParams({ masks: [mask(), mask({ id: "m2" })] }));

  it("is the hovered mask, else the selected one on the Coverage tab", () => {
    setMaskTool({ selectedMaskId: "m1" });
    setMaskTool({ hoveredMaskId: "m2" });
    setMaskTool({ hoveredMaskId: null });
    setMaskTool({ maskTab: "adjust" });
    expect(rig.coverage).toEqual(["m1", "m2", "m1", null]);
  });

  it("follows the masks: a selected mask removed by undo shows none", () => {
    setMaskTool({ selectedMaskId: "m2" });
    setParams({ masks: [mask()] });
    expect(rig.coverage).toEqual(["m2", null]);
  });

  it("is cleared when the extension goes", () => {
    setMaskTool({ selectedMaskId: "m1" });
    deactivate();
    expect(rig.coverage).toEqual(["m1", null]);
  });
});

// #450: a brush mask outlined, as a radial or a path is, in place of the tint.
describe("a brush mask shown as an outline", () => {
  const dabs = [{ x: 0.3, y: 0.5, radius: 0.04, erase: false, feather: 0.3 }];
  const brush = (over: Partial<MaskComponent> = {}) => comp({ id: "b1", kind: "brush", radial: undefined, brush: { dabs, feather: 0.3 }, ...over });
  const outlines = () => [...document.querySelectorAll("[data-brush-outline]")].map((el) => el.getAttribute("data-brush-outline"));
  const outline = () => act(() => rig.setSetting(BRUSH_MASK_LOOK, "outline"));

  beforeEach(() => setParams({ masks: [mask({ components: [brush()] }), mask({ id: "m2" })] }));

  it("is drawn only with the preference set, following it as it changes", () => {
    render(<BrushOutline />);
    act(() => setMaskTool({ selectedMaskId: "m1", selectedComponentId: "b1" }));
    expect(outlines()).toEqual([]);
    expect(rig.coverage).toEqual(["m1"]);
    outline();
    expect(outlines()).toEqual(["b1"]);
    expect(rig.brushTints()).toEqual([{ dabs, opacity: 1 }]);
    expect(rig.coverage).toEqual(["m1", null]);
    act(() => rig.setSetting(BRUSH_MASK_LOOK, "tint"));
    expect(outlines()).toEqual([]);
    expect(rig.coverage).toEqual(["m1", null, "m1"]);
  });

  it("stays while the mask is adjusted, and goes with the selection", () => {
    outline();
    render(<BrushOutline />);
    act(() => setMaskTool({ selectedMaskId: "m1", selectedComponentId: "b1", maskTab: "adjust" }));
    expect(outlines()).toEqual(["b1"]);
    act(() => setMaskTool({ selectedMaskId: null, selectedComponentId: null }));
    expect(outlines()).toEqual([]);
  });

  it("follows the brush in place of the tint while it paints", () => {
    outline();
    act(() => setMaskTool({ activeTool: "mask", maskToolType: "brush", maskAddTarget: "current", selectedMaskId: "m1", selectedComponentId: "b1" }));
    render(<><MaskCanvas rect={RECT} /><BrushOutline /></>);
    const canvas = document.querySelector("[data-mask-canvas]") as HTMLElement;
    fireEvent.pointerDown(canvas, { pointerId: 1, button: 0, clientX: 600, clientY: 500 });
    expect(rig.brushTints().map((t) => [t.dabs.length, t.opacity])).toEqual([[2, 1]]);
    expect(rig.coverage.filter((c) => c !== null)).toEqual([]);
  });

  it("leaves the tint to a mask that holds another kind too", () => {
    setParams({ masks: [mask({ components: [brush(), comp()] })] });
    outline();
    render(<BrushOutline />);
    act(() => setMaskTool({ selectedMaskId: "m1", selectedComponentId: "b1" }));
    expect(outlines()).toEqual([]);
    expect(rig.coverage).toEqual(["m1"]);
  });
});

describe("the stage", () => {
  it.each([1, 2, 3] as const)("holds line %i as core's copy does", (line) => {
    expect(createHash("sha256").update(stageText(masksStage(line))).digest("hex")).toBe(LINE_HASHES[line]);
  });
});

describe("the panel", () => {
  const button = (name: string) => screen.getByRole("button", { name });
  const item = (label: string) => screen.getByRole("menuitem", { name: label });
  const draw = () => render(<MasksPanel />);
  const placeAt = (el: HTMLElement, left: number, bottom: number) => {
    el.getBoundingClientRect = () => new DOMRect(left, bottom - 20, 120, 20);
  };

  // #450: the brush stayed on when another mask was picked from the list.
  describe("with the brush armed", () => {
    const dabs = [{ x: 0.3, y: 0.5, radius: 0.04, erase: false, feather: 0.3 }];
    const brushMask = (id: string, name: string) =>
      mask({ id, name, components: [comp({ id: `${id}-b`, kind: "brush", radial: undefined, brush: { dabs, feather: 0.3 } })] });
    const pick = (name: string) => fireEvent.click(screen.getByText(name));
    const arm = (over: Partial<MaskTool> = {}) =>
      act(() => setMaskTool({ activeTool: "mask", maskToolType: "brush", maskAddTarget: "current", selectedMaskId: "m1", selectedComponentId: "m1-b", ...over }));

    beforeEach(() => {
      setParams({ masks: [brushMask("m1", "Sky"), brushMask("m2", "Bird")] });
      arm();
      draw();
    });

    it("puts the brush down when another mask is selected", () => {
      pick("Bird");
      expect(maskTool()).toMatchObject({ activeTool: "none", selectedMaskId: "m2", selectedComponentId: "m2-b" });
      expect(rig.held()).toBeNull();
    });

    it("takes it up again on that mask with one click on its brush", () => {
      pick("Bird");
      fireEvent.click(screen.getByTitle("Add (union) — click to cycle").parentElement as HTMLElement);
      expect(maskTool()).toMatchObject({ activeTool: "mask", maskToolType: "brush", maskAddTarget: "current", selectedMaskId: "m2", selectedComponentId: "m2-b" });
    });

    it("puts down a brush armed for a new mask too", () => {
      arm({ maskAddTarget: "new", selectedMaskId: null, selectedComponentId: null });
      pick("Bird");
      expect(maskTool()).toMatchObject({ activeTool: "none", selectedMaskId: "m2" });
    });

    it("keeps it on the mask already selected", () => {
      pick("Sky");
      expect(maskTool()).toMatchObject({ activeTool: "mask", selectedMaskId: "m1" });
    });

    it("keeps another tool armed, whose handles the new mask shows", () => {
      arm({ maskToolType: "radial" });
      pick("Bird");
      expect(maskTool()).toMatchObject({ activeTool: "mask", maskToolType: "radial", selectedMaskId: "m2" });
    });
  });

  it("opens Create Mask as core's menu, just under the button", () => {
    draw();
    placeAt(button("+ Create Mask ▾"), 12, 48);
    fireEvent.click(button("+ Create Mask ▾"));
    expect(rig.menu()).toMatchObject({ x: 12, y: 48 });
    expect(screen.getAllByRole("menuitem").map((b) => b.textContent)).toEqual([
      "Radial",
      "Linear",
      "Brush",
      "Path",
      "Luminance Range",
      "Colour Range",
    ]);
    expect(screen.getAllByRole("separator")).toHaveLength(1);
  });

  it("shows each kind's icon beside it in the menu", () => {
    draw();
    fireEvent.click(button("+ Create Mask ▾"));
    const items = rig.menu()!.items.filter((i) => i !== "separator");
    expect(items.map((i) => i.icon)).toEqual(["◯", "▤", "✎", "⬠", "◐", "⬤"]);
  });

  it("lets core close the menu: Escape, a scroll or a click away", () => {
    draw();
    fireEvent.click(button("+ Create Mask ▾"));
    const menu = rig.menu();
    expect(menu).not.toBeNull();
    act(() => menu?.onClose());
    expect(screen.queryByRole("menu")).toBeNull();
    expect(masks()).toHaveLength(0);
    expect(maskTool().activeTool).toBe("none");
  });

  it("has no click-away layer of its own", () => {
    expect(Object.keys(cls)).not.toContain("catcher");
    expect(rig.stylesheets.map((s) => s.css).join("\n")).not.toMatch(/position: fixed; inset: 0/);
  });

  it("keeps no mask-row look of its own, and tints a selected component row as core's list rows are", () => {
    for (const gone of ["eye", "hidden", "off", "reveal", "muted"]) expect(Object.keys(cls)).not.toContain(gone);
    const css = rig.stylesheets.map((s) => s.css).join("\n");
    expect(css).toContain(`:where(.${cls.row}.${cls.on}) { background-color: var(--sl-row-selected);`);
  });

  it("arms a geometric tool for a new mask from Create Mask", () => {
    setParams({ masks: [mask()] });
    setMaskTool({ selectedMaskId: "m1", maskTab: "adjust" });
    draw();
    fireEvent.click(button("+ Create Mask ▾"));
    fireEvent.click(item("Radial"));
    expect(maskTool()).toMatchObject({
      activeTool: "mask",
      maskToolType: "radial",
      maskCompMode: "add",
      maskAddTarget: "new",
      selectedMaskId: null,
      maskTab: "coverage",
    });
    expect(rig.held()).toBe(MASK_TOOL);
    expect(screen.getByText("1/16 masks")).toBeTruthy();
    expect(button("Done").getAttribute("title")).toBe("Drag on the photo to add a radial");
  });

  it("makes a range mask at once from Create Mask, as one step", () => {
    draw();
    fireEvent.click(button("+ Create Mask ▾"));
    fireEvent.click(item("Luminance Range"));
    expect(masks()).toHaveLength(1);
    expect(masks()[0]).toMatchObject({ name: "Luminance", components: [{ kind: "lumRange", mode: "add" }] });
    expect(maskTool().selectedMaskId).toBe(masks()[0].id);
    expect(labels()).toEqual(["New Mask"]);
    expect(screen.getByText("Luminance range")).toBeTruthy();
  });

  // A range mask has nothing to draw: the tool armed before it is let go, so
  // the next drag neither adds to the range mask nor starts another mask.
  for (const before of ["brush", "radial"] as const) {
    for (const range of ["Colour Range", "Luminance Range"]) {
      it(`lets go of the ${before} armed before Create Mask > ${range}`, () => {
        setParams({ masks: [mask()] });
        setMaskTool({ activeTool: "mask", maskToolType: before, selectedMaskId: "m1", maskAddTarget: "current", maskColorPicking: true });
        const { container } = draw();
        fireEvent.click(button("+ Create Mask ▾"));
        fireEvent.click(item(range));
        expect(maskTool()).toMatchObject({ activeTool: "none", maskColorPicking: false });
        expect(rig.held()).toBeNull();
        expect(screen.queryByRole("button", { name: "Done" })).toBeNull();
        expect(container.querySelector("[data-brush-controls]")).toBeNull();
        const made = masks().map((m) => m.components.map((c) => c.kind));
        render(<MaskCanvas rect={RECT} />);
        const surface = document.querySelector("[data-mask-canvas]") as HTMLElement;
        fireEvent.pointerDown(surface, { pointerId: 1, button: 0, clientX: 400, clientY: 400 });
        fireEvent.pointerMove(surface, { pointerId: 1, clientX: 600, clientY: 500 });
        fireEvent.pointerUp(surface, { pointerId: 1 });
        expect(masks().map((m) => m.components.map((c) => c.kind))).toEqual(made);
      });
    }
  }

  it("can't make a mask past the cap, and says why", () => {
    setParams({ masks: Array.from({ length: MAX_MASKS }, (_, i) => mask({ id: `m${i}` })) });
    draw();
    expect(button("+ Create Mask ▾")).toHaveProperty("disabled", true);
    expect(button("+ Create Mask ▾").getAttribute("title")).toBe("Mask limit reached (16)");
    expect(screen.getByText("16/16 masks")).toBeTruthy();
  });

  const maskRow = (name: string) => screen.getByText(name).closest("button") as HTMLElement;

  it("lists the masks as core's list rows: a click selects one on Coverage, hovering any part of it shows its coverage", () => {
    setParams({ masks: [mask({ components: [comp(), comp({ id: "c2", kind: "brush", radial: undefined, brush: { dabs: [], feather: 0.5 } })] })] });
    setMaskTool({ maskTab: "adjust" });
    const { container } = draw();
    expect(container.querySelectorAll("[data-kit=list] > [data-kit=list-row]")).toHaveLength(1);
    const row = maskRow("Mask 1");
    expect(row.textContent).toBe("◯✎Mask 1(2)");
    expect(row.getAttribute("aria-current")).toBeNull();
    fireEvent.click(row);
    expect(maskTool()).toMatchObject({ selectedMaskId: "m1", selectedComponentId: "c1", maskTab: "coverage" });
    expect(maskRow("Mask 1").getAttribute("aria-current")).toBe("true");
    fireEvent.mouseEnter(row);
    expect(maskTool().hoveredMaskId).toBe("m1");
    fireEvent.mouseLeave(row);
    expect(maskTool().hoveredMaskId).toBeNull();
    fireEvent.mouseEnter(screen.getByRole("button", { name: "Hide Mask 1" }));
    expect(maskTool().hoveredMaskId).toBe("m1");
  });

  // The glyphs are of different widths, so each sits in a cell of one width
  // and the names start level.
  it("sets each kind glyph in a row in a cell of one width", () => {
    setParams({
      masks: [
        mask({ components: [comp(), comp({ id: "c2", kind: "brush", radial: undefined, brush: { dabs: [], feather: 0.5 } })] }),
        mask({ id: "m2", name: "Mask 2", components: [comp({ kind: "lumRange", radial: undefined, lumRange: defaultLumRange() })] }),
      ],
    });
    draw();
    const cells = (name: string) => [...maskRow(name).querySelectorAll(`.${cls.kinds} > *`)];
    expect(cells("Mask 1").map((c) => [c.className, c.textContent])).toEqual([[cls.glyph, "◯"], [cls.glyph, "✎"]]);
    expect(cells("Mask 2").map((c) => [c.className, c.textContent])).toEqual([[cls.glyph, "◐"]]);
    const css = rig.stylesheets.map((s) => s.css).join("\n");
    expect(css).toMatch(new RegExp(`:where\\(\\.${cls.glyph}\\) \\{ display: inline-block; width: [0-9.]+em; text-align: center;`));
  });

  it("hides, inverts and deletes a mask from its row, each as one step", () => {
    setParams({ masks: [mask(), mask({ id: "m2", name: "Mask 2" })] });
    setMaskTool({ selectedMaskId: "m2", selectedComponentId: "c1", hoveredMaskId: "m2" });
    const { container } = draw();
    const rows = () => [...container.querySelectorAll("[data-kit=list-row]")];
    fireEvent.click(screen.getByRole("button", { name: "Hide Mask 1" }));
    expect(masks()[0].visible).toBe(false);
    expect(screen.getByRole("button", { name: "Show Mask 1" })).toBeTruthy();
    expect(rows().map((r) => r.hasAttribute("data-dimmed"))).toEqual([true, false]);
    const invert = screen.getAllByRole("button", { name: "Invert whole mask" })[0];
    expect(invert.getAttribute("aria-pressed")).toBe("false");
    fireEvent.click(invert);
    expect(masks()[0].invert).toBe(true);
    expect(screen.getAllByRole("button", { name: "Invert whole mask" })[0].getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(screen.getByRole("button", { name: "Delete Mask 2" }));
    expect(masks().map((m) => m.id)).toEqual(["m1"]);
    expect(maskTool()).toMatchObject({ selectedMaskId: null, selectedComponentId: null, hoveredMaskId: null });
    expect(labels()).toEqual(["Mask Visibility", "Mask Invert", "Delete Mask"]);
  });

  it("renames a mask in place from a double-click on its row, as one step only when the name changes", () => {
    setParams({ masks: [mask()] });
    draw();
    fireEvent.doubleClick(maskRow("Mask 1"));
    const field = screen.getByRole("textbox", { name: "Name" });
    expect(field).toHaveProperty("value", "Mask 1");
    fireEvent.keyDown(field, { key: "Enter" });
    expect(labels()).toEqual([]);
    fireEvent.doubleClick(maskRow("Mask 1"));
    fireEvent.change(screen.getByRole("textbox", { name: "Name" }), { target: { value: "  Sky  " } });
    fireEvent.keyDown(screen.getByRole("textbox", { name: "Name" }), { key: "Enter" });
    expect(masks()[0].name).toBe("Sky");
    expect(labels()).toEqual(["Rename Mask"]);
  });

  it("keeps showing a mask's coverage after its rename while the pointer stays on the row, and stops when it leaves", () => {
    setParams({ masks: [mask()] });
    const { container } = draw();
    fireEvent.mouseEnter(maskRow("Mask 1"));
    fireEvent.keyDown(maskRow("Mask 1"), { key: "F2" });
    fireEvent.change(screen.getByRole("textbox", { name: "Name" }), { target: { value: "Sky" } });
    fireEvent.keyDown(screen.getByRole("textbox", { name: "Name" }), { key: "Enter" });
    expect(masks()[0].name).toBe("Sky");
    expect(maskTool().hoveredMaskId).toBe("m1");
    fireEvent.mouseLeave(container.querySelector("[data-kit=list-row]") as HTMLElement);
    expect(maskTool().hoveredMaskId).toBeNull();
  });

  it("deselects on a click in the gaps between the mask rows", () => {
    setParams({ masks: [mask(), mask({ id: "m2", name: "Mask 2" })] });
    setMaskTool({ selectedMaskId: "m1", selectedComponentId: "c1", hoveredMaskId: "m1" });
    const { container } = draw();
    fireEvent.click(container.querySelector("[data-kit=list]") as HTMLElement);
    expect(maskTool()).toMatchObject({ selectedMaskId: null, selectedComponentId: null, hoveredMaskId: null });
  });

  it("deselects on a click in the panel's empty space", () => {
    setParams({ masks: [mask()] });
    setMaskTool({ selectedMaskId: "m1", selectedComponentId: "c1", hoveredMaskId: "m1" });
    const { container } = draw();
    fireEvent.click(container.querySelector("section > div") as HTMLElement);
    expect(maskTool()).toMatchObject({ selectedMaskId: null, selectedComponentId: null, hoveredMaskId: null });
  });

  it("resets its brush sliders to the official brush's defaults", () => {
    deactivate();
    rig = fakeApi({ brushDefaults: { size: 0.12, feather: 0.3, opacity: 0.9, flow: 0.7 } });
    activate(rig.api);
    setMaskTool({ activeTool: "mask", maskToolType: "brush" });
    const { container } = draw();
    const sliders = rig.sliders(container);
    expect(sliders.map((s) => s.value)).toEqual([12, 30, 90, 70]);
    expect(sliders.map((s) => s.defaultValue)).toEqual([12, 30, 90, 70]);
  });

  it("shows the brush settings while the brush is armed, the slider dragged showing the brush", () => {
    setMaskTool({ activeTool: "mask", maskToolType: "brush" });
    const { container } = draw();
    // Core's own controls, which name the brush's shortcuts in their tooltips.
    expect(rig.brushControlsDrawn()).toBeGreaterThan(0);
    expect(button("Done").getAttribute("title")).toBe("Paint to add");
    const [size, feather, opacity, flow] = rig.sliders(container);
    expect([size.value, feather.value, opacity.value, flow.value]).toEqual([8, 50, 100, 100]);
    act(() => size.onChange(20));
    expect(maskTool()).toMatchObject({ brushSize: 0.2, brushPreview: true });
    act(() => size.onCommit?.());
    act(() => flow.onChange(40));
    expect(maskTool()).toMatchObject({ brushFlow: 0.4, brushPreview: true });
    act(() => flow.onCommit?.());
    fireEvent.click(screen.getByRole("switch", { name: "Erase" }));
    expect(maskTool()).toMatchObject({ brushPreview: false, brushErase: true });
    expect(rig.calls).toEqual([]);
  });

  it("offers Edge aware under the brush, off at first, with its Sensitivity while on", () => {
    setMaskTool({ activeTool: "mask", maskToolType: "brush" });
    const { container } = draw();
    expect(maskTool()).toMatchObject({ brushEdge: false, brushEdgeSensitivity: 0.5 });
    const edge = screen.getByRole("switch", { name: "Edge aware" });
    expect(edge.getAttribute("aria-checked")).toBe("false");
    expect(rig.sliders(container)).toHaveLength(4);
    fireEvent.click(edge);
    expect(maskTool().brushEdge).toBe(true);
    const sensitivity = rig.sliders(container)[4];
    expect(sensitivity.label).toBe("Sensitivity");
    act(() => sensitivity.onChange(80));
    expect(maskTool()).toMatchObject({ brushEdge: true, brushEdgeSensitivity: 0.8 });
    expect(rig.calls).toEqual([]);
  });

  it("says how to paint in tooltips, not in the panel", () => {
    setMaskTool({ activeTool: "mask", maskToolType: "brush", maskCompMode: "subtract" });
    const { container } = draw();
    expect(button("Done").getAttribute("title")).toBe("Paint to subtract");
    expect(container.textContent).not.toMatch(/Paint to|size ·|Alt erase/);
    const erase = screen.getByRole("switch", { name: "Erase" });
    expect(erase.dataset.kit).toBe("toggle");
    expect(erase.closest("[title]")?.getAttribute("title")).toBe("Hold Alt while painting to erase");
  });

  it("tells an extension kind's click tool apart in the Done tooltip, the head naming the kind", () => {
    rig.setKinds([{ type: "acme.dots.dot", owner: "acme.dots", name: "dot", label: "Dot", generation: 1, create: () => ({}), coverage: async () => null }]);
    setMaskTool({ activeTool: "mask", maskToolType: "acme.dots.dot" });
    draw();
    expect(screen.getByText("Dot")).toBeTruthy();
    expect(button("Done").getAttribute("title")).toBe("Click the photo to place a point");
  });

  it("leaves the tool with Done, dropping the selection and hover", () => {
    setParams({ masks: [mask()] });
    setMaskTool({ activeTool: "mask", selectedMaskId: "m1", selectedComponentId: "c1", hoveredMaskId: "m1" });
    draw();
    fireEvent.click(button("Done"));
    expect(maskTool()).toMatchObject({ activeTool: "none", selectedMaskId: null, selectedComponentId: null, hoveredMaskId: null });
    expect(rig.held()).toBeNull();
    expect(screen.getByText("1/16 masks")).toBeTruthy();
  });

  it("treats the tool as left when another tool takes the canvas", () => {
    act(() => setMaskTool({ activeTool: "mask" }));
    draw();
    act(() => rig.takeCanvas());
    expect(maskTool().activeTool).toBe("none");
  });

  describe("the Coverage tab", () => {
    beforeEach(() => {
      setParams({
        masks: [mask({ components: [comp(), comp({ id: "c2", kind: "lumRange", radial: undefined, lumRange: defaultLumRange() })] })],
      });
      setMaskTool({ selectedMaskId: "m1", selectedComponentId: "c1" });
    });

    it("draws each component's mode, invert and delete as the kit's ghost icon buttons", () => {
      draw();
      const mode = screen.getAllByTitle("Add (union) — click to cycle")[0];
      const invert = screen.getAllByRole("button", { name: "Invert this component" })[0];
      const remove = screen.getAllByRole("button", { name: "Delete component" })[0];
      for (const b of [mode, invert, remove]) {
        expect(b.getAttribute("data-kit")).toBe("button");
        expect(b.getAttribute("data-variant")).toBe("ghost");
        expect(b.getAttribute("data-size")).toBe("icon");
      }
      expect(invert.getAttribute("data-active")).toBe("false");
      expect(mode.getAttribute("aria-pressed")).toBeNull();
    });

    it("cycles, inverts and deletes a component, each as one step", () => {
      draw();
      fireEvent.click(screen.getAllByTitle("Add (union) — click to cycle")[0]);
      expect(masks()[0].components[0].mode).toBe("subtract");
      expect(screen.getByTitle("Subtract (carve) — click to cycle")).toBeTruthy();
      expect(screen.getAllByRole("button", { name: "Invert this component" })[1].getAttribute("aria-pressed")).toBe("false");
      fireEvent.click(screen.getAllByTitle("Invert this component")[1]);
      expect(masks()[0].components[1].invert).toBe(true);
      expect(screen.getAllByRole("button", { name: "Invert this component" })[1].getAttribute("aria-pressed")).toBe("true");
      fireEvent.click(screen.getAllByRole("button", { name: "Delete component" })[0]);
      expect(masks()[0].components.map((c) => c.id)).toEqual(["c2"]);
      expect(maskTool().selectedComponentId).toBeNull();
      expect(labels()).toEqual(["Component Mode", "Component Invert", "Delete Component"]);
    });

    it("edits a geometric component on the canvas from its row", () => {
      setParams({ masks: [mask({ components: [comp(), comp({ id: "c3", mode: "subtract", kind: "linear", radial: undefined, linear: { x0: 0, y0: 0, x1: 1, y1: 1 } })] })] });
      draw();
      fireEvent.click(screen.getByText("Linear"));
      expect(maskTool()).toMatchObject({
        selectedComponentId: "c3",
        activeTool: "mask",
        maskToolType: "linear",
        maskCompMode: "subtract",
        maskAddTarget: "current",
      });
    });

    it("arms a fresh brush for the mask from Add Component", () => {
      draw();
      fireEvent.click(button("+ Add Component ▾"));
      fireEvent.click(item("Brush"));
      expect(maskTool()).toMatchObject({
        selectedMaskId: "m1",
        selectedComponentId: null,
        activeTool: "mask",
        maskToolType: "brush",
        maskCompMode: "add",
        maskAddTarget: "current",
      });
    });

    it("adds a colour range to the mask as an intersect, as one step", () => {
      draw();
      fireEvent.click(button("+ Add Component ▾"));
      fireEvent.click(item("Colour Range"));
      expect(masks()[0].components.map((c) => [c.kind, c.mode])).toEqual([
        ["radial", "add"],
        ["lumRange", "add"],
        ["colorRange", "intersect"],
      ]);
      expect(labels()).toEqual(["Add Component"]);
    });

    it("lets go of the brush armed before Add Component > a range", () => {
      setMaskTool({ activeTool: "mask", maskToolType: "brush", maskAddTarget: "current" });
      const { container } = draw();
      fireEvent.click(button("+ Add Component ▾"));
      fireEvent.click(item("Luminance Range"));
      expect(maskTool().activeTool).toBe("none");
      expect(rig.held()).toBeNull();
      expect(container.querySelector("[data-brush-controls]")).toBeNull();
    });

    it("feathers a radial, its geometry typed only with keyboard canvas editing on", () => {
      const { container } = draw();
      expect(screen.queryByLabelText("Centre X (%)")).toBeNull();
      const [feather] = rig.sliders(container);
      act(() => feather.onChange(20));
      act(() => feather.onCommit?.());
      expect(masks()[0].components[0].radial?.feather).toBe(0.2);
      act(() => rig.setKeyboardEditing(true));
      const x = screen.getByLabelText("Centre X (%)");
      expect(x.dataset.kit).toBe("number-input");
      expect(x.getAttribute("title")).toBe("Centre X (%)");
      expect(screen.getByText("Geometry").closest("[data-kit]")?.getAttribute("data-kit")).toBe("section");
      fireEvent.change(x, { target: { value: "30" } });
      fireEvent.change(screen.getByLabelText("Radius X (%)"), { target: { value: "-5" } });
      fireEvent.change(screen.getByLabelText("Angle (degrees)"), { target: { value: "90" } });
      fireEvent.blur(x);
      expect(masks()[0].components[0].radial).toMatchObject({ cx: 0.3, rx: 0 });
      expect(masks()[0].components[0].radial?.angle).toBeCloseTo(Math.PI / 2);
      expect(labels()).toEqual(["Mask Feather", "Mask Geometry"]);
    });

    it("keeps a luminance range's low end below its high end", () => {
      setMaskTool({ selectedComponentId: "c2" });
      const { container } = draw();
      act(() => rig.sliders(container)[1].onChange(40));
      act(() => rig.sliders(container)[0].onChange(70));
      act(() => rig.sliders(container)[0].onCommit?.());
      expect(masks()[0].components[1].lumRange).toMatchObject({ lo: 0.4, hi: 0.4 });
      expect(labels()).toEqual(["Lum Range"]);
    });

    it("turns the colour range eyedropper on with the mask tool, and off again", () => {
      setParams({ masks: [mask({ components: [comp({ kind: "colorRange", radial: undefined, colorRange: defaultColorRange() })] })] });
      draw();
      const pick = screen.getByTitle("Pick a target colour from the image");
      expect(pick.getAttribute("aria-pressed")).toBe("false");
      expect(pick.querySelector("[data-kit=picker-icon]")?.getAttribute("data-size")).toBe("12");
      fireEvent.click(pick);
      expect(maskTool()).toMatchObject({ activeTool: "mask", maskColorPicking: true });
      expect(screen.getByTitle("Pick a target colour from the image").getAttribute("aria-pressed")).toBe("true");
      expect(rig.held()).toBe(MASK_TOOL);
      fireEvent.click(screen.getByTitle("Pick a target colour from the image"));
      expect(maskTool()).toMatchObject({ activeTool: "none", maskColorPicking: false });
      expect(rig.held()).toBeNull();
      expect(screen.queryByRole("button", { name: "Done" })).toBeNull();
    });

    // Pick holds the canvas only to pick: the drawing tool armed before it is
    // let go, so neither the pick nor a later drag adds a component.
    for (const before of ["brush", "radial", "linear"] as const) {
      it(`lets go of the ${before} armed before Pick`, () => {
        setParams({ masks: [mask({ components: [comp({ kind: "colorRange", radial: undefined, colorRange: defaultColorRange() })] })] });
        setMaskTool({ activeTool: "mask", maskToolType: before, maskAddTarget: "current" });
        const { container } = draw();
        fireEvent.click(screen.getByTitle("Pick a target colour from the image"));
        expect(container.querySelector("[data-brush-controls]")).toBeNull();
        render(<MaskCanvas rect={RECT} />);
        const surface = document.querySelector("[data-mask-canvas]") as HTMLElement;
        const drag = () => {
          fireEvent.pointerDown(surface, { pointerId: 1, button: 0, clientX: 400, clientY: 400 });
          fireEvent.pointerMove(surface, { pointerId: 1, clientX: 600, clientY: 500 });
          fireEvent.pointerUp(surface, { pointerId: 1 });
        };
        drag();
        expect(maskTool().maskColorPicking).toBe(false);
        drag();
        expect(masks()[0].components.map((c) => c.kind)).toEqual(["colorRange"]);
        expect(container.querySelector("[data-brush-controls]")).toBeNull();
      });
    }

    it("leaves the geometry fields core's NumberInput width, so Larger text fits two digits", () => {
      draw();
      act(() => rig.setKeyboardEditing(true));
      for (const name of ["Centre X (%)", "Centre Y (%)", "Radius X (%)", "Radius Y (%)", "Angle (degrees)"]) {
        expect(screen.getByLabelText(name).style.width).toBe("56px");
      }
    });
  });

  describe("its controls are core's kit", () => {
    const look = (el: HTMLElement) => [el.dataset.kit, el.dataset.variant, el.dataset.size, el.dataset.active, el.dataset.full];

    it("draws Create Mask, Done, the tabs, Add Component and the colour Pick with the kit", () => {
      setParams({ masks: [mask({ components: [comp({ kind: "colorRange", radial: undefined, colorRange: defaultColorRange() })] })] });
      setMaskTool({ selectedMaskId: "m1", selectedComponentId: "c1", maskTab: "coverage", activeTool: "mask", maskColorPicking: true });
      draw();
      expect(look(button("+ Create Mask ▾"))).toEqual(["button", "secondary", "md", "false", "true"]);
      expect(look(button("Done"))).toEqual(["button", "secondary", "sm", "false", "false"]);
      expect(look(button("+ Add Component ▾"))).toEqual(["button", "secondary", "sm", "false", "true"]);
      expect(look(screen.getByTitle("Pick a target colour from the image"))).toEqual(["button", "secondary", "sm", "true", "false"]);
      const tabs = screen.getByRole("group");
      expect([tabs.dataset.kit, tabs.dataset.size]).toEqual(["segmented", "sm"]);
      expect([...tabs.querySelectorAll("button")].map((b) => [b.textContent, b.getAttribute("aria-pressed")])).toEqual([
        ["Coverage", "true"],
        ["Adjust", "false"],
      ]);
      fireEvent.click(button("Adjust"));
      expect(maskTool().maskTab).toBe("adjust");
    });

    const gapOf = (container: HTMLElement) =>
      [...container.querySelectorAll("[data-slider]")].map((el) => el.parentElement?.dataset.kit === "stack" && el.parentElement.dataset.gap);

    // The brush's run is core's BrushControls.
    it("sets each run of sliders in a Stack with a gap of 2", () => {
      setParams({ masks: [mask({ components: [comp({ kind: "lumRange", radial: undefined, lumRange: defaultLumRange() })] })] });
      setMaskTool({ activeTool: "none", selectedMaskId: "m1", selectedComponentId: "c1", maskTab: "coverage" });
      expect(gapOf(draw().container)).toEqual(["2", "2", "2", "2"]);
      cleanup();
      setParams({ masks: [mask({ components: [comp({ kind: "colorRange", radial: undefined, colorRange: defaultColorRange() })] })] });
      expect(gapOf(draw().container)).toEqual(["2", "2", "2"]);
    });

    it("heads its groups with the kit's Section", () => {
      setParams({ masks: [mask({ components: [comp({ kind: "colorRange", radial: undefined, colorRange: defaultColorRange() })] })] });
      setMaskTool({ selectedMaskId: "m1", selectedComponentId: "c1", maskTab: "coverage" });
      draw();
      const head = screen.getByText("Colour range").closest("[data-kit=section]");
      expect(head?.contains(screen.getByTitle("Pick a target colour from the image"))).toBe(true);
      fireEvent.click(button("Adjust"));
      expect(screen.getByText("Amount").closest("[data-kit=section]")?.contains(button("Reset"))).toBe(true);
    });

    it("draws Reset and the sub-panels to add with the kit", () => {
      rig.setMaskPanels([{ id: "core.curve", title: "Tone Curve", owns: ["toneCurve"], component: () => null, extensionParams: false }]);
      setParams({ masks: [mask({ panels: [] })] });
      setMaskTool({ selectedMaskId: "m1", maskTab: "adjust" });
      draw();
      expect(look(button("Reset"))).toEqual(["button", "ghost", "sm", "false", "false"]);
      expect(look(button("+ Tone Curve"))).toEqual(["button", "secondary", "sm", "false", "false"]);
    });
  });

  describe("the Adjust tab", () => {
    const Gain = () => <span>gain {String(masks().find((m) => m.id === React.useContext(ScopedMask))?.bag?.["acme.gain.amount"])}</span>;
    const Basic = () => <span>basic for {React.useContext(ScopedMask)}</span>;
    const BASIC: MaskPanelEntry = { id: "core.basic", title: "Basic", owns: ["exposure", "contrast"], component: Basic, extensionParams: false };
    const CURVE: MaskPanelEntry = { id: "core.curve", title: "Tone Curve", owns: ["toneCurve"], component: () => null, extensionParams: false };
    const GAIN: MaskPanelEntry = { id: "acme.gain-panel", title: "Gain", owns: ["acme.gain.amount"], component: Gain, extensionParams: true };

    beforeEach(() => {
      rig.setMaskPanels([BASIC, CURVE, GAIN]);
      setParams({ masks: [mask()] });
      setMaskTool({ selectedMaskId: "m1", maskTab: "adjust" });
    });

    it("draws each sub-panel the mask carries in the mask's scope, and offers the rest", () => {
      draw();
      expect(screen.getByText("basic for m1")).toBeTruthy();
      expect(screen.getByText("Adjust:")).toBeTruthy();
      const offered = screen.getByText("Adjust:").parentElement as HTMLElement;
      expect([...offered.querySelectorAll("button")].map((b) => b.textContent)).toEqual(["+ Tone Curve", "+ Gain"]);
    });

    it("sets the mask's opacity as one step", () => {
      const { container } = draw();
      const [opacity] = rig.sliders(container);
      act(() => opacity.onChange(40));
      act(() => opacity.onCommit?.());
      expect(masks()[0].opacity).toBe(40);
      expect(labels()).toEqual(["Mask Amount"]);
    });

    it("adds a sub-panel, seeding its values, and removes one, clearing them", () => {
      draw();
      fireEvent.click(button("+ Tone Curve"));
      expect(masks()[0].panels).toEqual(["core.basic", "core.curve"]);
      expect(masks()[0].toneCurve).toBeDefined();
      const remove = button("Remove Tone Curve");
      expect(remove.getAttribute("title")).toBe("Remove Tone Curve (resets its values)");
      expect([remove.dataset.kit, remove.dataset.variant, remove.dataset.size]).toEqual(["button", "ghost", "sm"]);
      expect(remove.closest("[data-kit=section]")?.parentElement?.dataset.kit).toBe("card");
      fireEvent.click(remove);
      expect(masks()[0].panels).toEqual(["core.basic"]);
      expect(masks()[0].toneCurve).toBeUndefined();
      expect(labels()).toEqual(["Add Mask Panel", "Remove Mask Panel"]);
    });

    it("resets the mask's adjustments and re-seeds its sub-panels as one step", () => {
      setParams({ masks: [mask({ adj: { ...defaultMaskAdjustments(), exposure: 40, clarity: 20 } })] });
      draw();
      fireEvent.click(button("Reset"));
      expect(masks()[0].adj).toEqual(defaultMaskAdjustments());
      expect(labels()).toEqual(["Mask Reset"]);
    });

    it("keeps a sub-panel nothing offers any more, removable", () => {
      setParams({ masks: [mask({ panels: ["core.basic", "gone.panel"] })] });
      draw();
      expect(screen.getByText("(not installed)")).toBeTruthy();
      fireEvent.click(screen.getByTitle("Remove gone.panel"));
      expect(masks()[0].panels).toEqual(["core.basic"]);
    });

    describe("an extension's sub-panel", () => {
      it("adds to a mask on a photo at the current processing, seeding the mask's values", () => {
        draw();
        fireEvent.click(button("+ Gain"));
        expect(masks()[0].panels).toEqual(["core.basic", "acme.gain-panel"]);
        expect(masks()[0].bag).toEqual({ "acme.gain.amount": 1 });
        expect(screen.getByText("gain 1")).toBeTruthy();
      });

      // A sub-panel's own state (a field being typed in, a listener it
      // attached) belongs to the mask it was mounted for.
      it("mounts afresh for each mask selected", () => {
        let mounts = 0;
        function Counted() {
          React.useEffect(() => void mounts++, []);
          return <span>scope {React.useContext(ScopedMask)}</span>;
        }
        rig.setMaskPanels([{ ...GAIN, component: Counted }]);
        setParams({ masks: [mask({ panels: ["acme.gain-panel"] }), mask({ id: "m2", panels: ["acme.gain-panel"] })] });
        draw();
        expect(screen.getByText("scope m1")).toBeTruthy();
        act(() => setMaskTool({ selectedMaskId: "m2" }));
        expect(screen.getByText("scope m2")).toBeTruthy();
        expect(mounts).toBe(2);
      });

      it("carries its own on/off switch, core's dock-header control, before its ×, its body left out while off", () => {
        const asked: boolean[] = [];
        rig.setPanelSwitches({ "acme.gain-panel": { enabled: false, onEnabledChange: (on) => void asked.push(on) } });
        setParams({ masks: [mask({ panels: ["core.basic", "acme.gain-panel"], bag: { "acme.gain.amount": 1 } })] });
        draw();
        const sw = screen.getByRole("switch", { name: "Gain" });
        expect(sw.dataset.kit).toBe("panel-switch");
        expect(sw.getAttribute("aria-checked")).toBe("false");
        expect(sw.closest("[data-kit=section]")?.parentElement?.dataset.kit).toBe("card");
        expect(sw.nextElementSibling).toBe(button("Remove Gain"));
        expect(screen.queryByText("gain 1")).toBeNull();
        fireEvent.click(sw);
        expect(asked).toEqual([true]);
        act(() => rig.setPanelSwitches({ "acme.gain-panel": { enabled: true, onEnabledChange: () => {} } }));
        expect(screen.getByText("gain 1")).toBeTruthy();
        expect(screen.getAllByRole("switch")).toHaveLength(1);
      });

      it("can't be added on a photo with older processing, and says why", () => {
        setParams({ processVersion: 2 });
        draw();
        expect(button("+ Gain")).toHaveProperty("disabled", true);
        expect(button("+ Gain").getAttribute("title")).toBe(
          "Gain in a mask needs the current processing: use Update processing on this photo first",
        );
        expect(button("+ Tone Curve")).toHaveProperty("disabled", false);
      });

      it("names core's Update processing action as core labels it", () => {
        deactivate();
        rig = fakeApi({ updateProcessingLabel: "Bring up to date" });
        activate(rig.api);
        rig.setMaskPanels([BASIC, GAIN]);
        setParams({ processVersion: 2, masks: [mask({ panels: ["acme.gain-panel"] })] });
        setMaskTool({ selectedMaskId: "m1", maskTab: "adjust" });
        draw();
        expect(screen.getByText(/needs Bring up to date/)).toBeTruthy();
        expect(screen.queryByText(/Update processing/)).toBeNull();
      });

      it("shows one a photo with older processing already has as not applied, and removable", () => {
        setParams({ processVersion: 2, masks: [mask({ panels: ["acme.gain-panel"], bag: { "acme.gain.amount": 2 } })] });
        draw();
        expect(screen.queryByText("gain 2")).toBeNull();
        expect(screen.getByText(/needs Update processing/)).toBeTruthy();
        fireEvent.click(screen.getByTitle("Remove Gain (resets its values)"));
        expect(masks()[0].panels).toEqual([]);
        expect(masks()[0].bag).toBeUndefined();
      });
    });
  });
});

describe("the canvas tool", () => {
  const canvas = () => document.querySelector("[data-mask-canvas]") as HTMLElement;
  const draw = () => render(<MaskCanvas rect={RECT} />);
  const down = (x: number, y: number, init: object = {}) =>
    fireEvent.pointerDown(canvas(), { pointerId: 1, button: 0, clientX: x, clientY: y, ...init });
  const move = (x: number, y: number, init: object = {}) =>
    fireEvent.pointerMove(canvas(), { pointerId: 1, clientX: x, clientY: y, ...init });
  const up = () => fireEvent.pointerUp(canvas(), { pointerId: 1 });

  beforeEach(() => act(() => setMaskTool({ activeTool: "mask" })));

  it("draws a radial out from its corner into a new mask, as one step", () => {
    draw();
    down(400, 400);
    move(600, 500);
    up();
    expect(masks()).toHaveLength(1);
    const [made] = masks();
    expect(made).toMatchObject({ name: "Radial", panels: DEFAULT_MASK_PANELS, opacity: 100 });
    expect(made.components[0].radial).toMatchObject({ feather: 0.5, angle: 0 });
    const r = made.components[0].radial!;
    expect([r.cx, r.cy, r.rx, r.ry].map((v) => Number(v.toFixed(6)))).toEqual([0.5, 0.45, 0.1, 0.05]);
    expect(maskTool()).toMatchObject({ selectedMaskId: made.id, selectedComponentId: made.components[0].id, maskAddTarget: "current" });
    expect(labels()).toEqual(["Mask"]);
  });

  it("draws a circle about its centre with Shift and Alt", () => {
    draw();
    down(500, 500, { altKey: true });
    move(600, 550, { altKey: true, shiftKey: true });
    up();
    const r = masks()[0].components[0].radial!;
    expect([r.cx, r.cy]).toEqual([0.5, 0.5]);
    expect(r.rx).toBeCloseTo(0.1);
    expect(r.ry).toBeCloseTo(0.1);
  });

  it("drops a bare click's stray component and its new mask, deselecting, with no step", () => {
    draw();
    down(400, 400);
    up();
    expect(masks()).toEqual([]);
    expect(maskTool()).toMatchObject({ selectedMaskId: null, selectedComponentId: null });
    expect(labels()).toEqual([]);
  });

  it("draws a linear gradient, snapped to 45° with Shift, into the selected mask", () => {
    setParams({ masks: [mask()] });
    setMaskTool({ maskToolType: "linear", maskAddTarget: "current", selectedMaskId: "m1", selectedComponentId: null });
    draw();
    down(100, 100);
    move(300, 290, { shiftKey: true });
    up();
    expect(masks()).toHaveLength(1);
    const added = masks()[0].components[1];
    expect(added.kind).toBe("linear");
    expect(added.linear!.x0).toBeCloseTo(0.1);
    expect(added.linear!.x1 - added.linear!.x0).toBeCloseTo(added.linear!.y1 - added.linear!.y0);
    expect(maskTool().selectedComponentId).toBe(added.id);
  });

  // #345: the painted area showed only once the photo was drawn again, slow on
  // a small GPU, and not at all on the Adjust tab or with clipping shown.
  it("tints the brush's painted area on the canvas as it is painted, on either tab", () => {
    setMaskTool({ maskToolType: "brush", brushSize: 0.04 });
    draw();
    down(300, 500);
    move(400, 500);
    expect(rig.brushTints().map((t) => t.dabs.map((d) => d.x))).toEqual([[0.3, 0.4]]);
    up();
    expect(rig.brushTints().map((t) => t.dabs.length)).toEqual([2]);
    act(() => setMaskTool({ maskTab: "adjust" }));
    down(500, 500);
    move(600, 500);
    expect(rig.brushTints().map((t) => t.dabs.length)).toEqual([4]);
  });

  // #450: the tint stayed over the photo while its adjustments were set.
  it("tints nothing on the Adjust tab between strokes, with the brush still armed", () => {
    setMaskTool({ maskToolType: "brush", brushSize: 0.04 });
    draw();
    down(300, 500);
    up();
    act(() => setMaskTool({ maskTab: "adjust" }));
    expect(rig.brushTints()).toEqual([]);
    expect(rig.coverage.filter((c) => c !== null)).toEqual([]);
    expect(maskTool().activeTool).toBe("mask");
    down(500, 500);
    expect(rig.brushTints()).toHaveLength(1);
    up();
    expect(rig.brushTints()).toEqual([]);
  });

  it("leaves core's tint off the mask while its brush draws it, and puts it back once the brush is put down", () => {
    setMaskTool({ maskToolType: "brush", brushSize: 0.04 });
    draw();
    down(300, 500);
    move(400, 500);
    up();
    const id = masks()[0].id;
    expect(rig.coverage.filter((c) => c !== null)).toEqual([]);
    act(() => setMaskTool({ maskToolType: "radial" }));
    expect(rig.brushTints()).toEqual([]);
    expect(rig.coverage.at(-1)).toBe(id);
  });

  it("draws no tint of its own for a brush that takes away from the mask", () => {
    setParams({ masks: [mask()] });
    setMaskTool({ maskToolType: "brush", maskCompMode: "subtract", maskAddTarget: "current", selectedMaskId: "m1", selectedComponentId: null });
    draw();
    down(300, 500);
    move(400, 500);
    up();
    expect(rig.brushTints()).toEqual([]);
    expect(rig.coverage.at(-1)).toBe("m1");
  });

  it("paints a brush stroke into a new brush mask, with the brush's settings", () => {
    setMaskTool({ maskToolType: "brush", brushSize: 0.04, brushFeather: 0.3, brushOpacity: 0.8, brushFlow: 0.6 });
    draw();
    down(300, 500);
    move(305, 500);
    move(400, 500);
    up();
    const brush = masks()[0].components[0];
    expect(masks()[0].name).toBe("Brush");
    expect(brush.brush?.feather).toBe(0.3);
    expect(brush.brush?.dabs.map((d) => d.x)).toEqual([0.3, 0.4]);
    expect(brush.brush?.dabs[0]).toEqual({ x: 0.3, y: 0.5, radius: 0.04, erase: false, feather: 0.3, opacity: 0.8, flow: 0.6, strokeStart: true });
    expect(labels()).toEqual(["Mask"]);
  });

  it("paints as the pen is pressed, laying each dab core gives it, and a Shift line at the brush's settings", () => {
    setMaskTool({ maskToolType: "brush", brushSize: 0.04, brushFeather: 1, brushOpacity: 0.8, brushFlow: 1 });
    draw();
    down(300, 500, { pointerType: "pen", pressure: 0.5 });
    move(400, 500, { pointerType: "pen", pressure: 1 });
    up();
    const dabs = () => masks()[0].components[0].brush!.dabs;
    expect(dabs().map((d) => [d.x, d.radius, d.opacity])).toEqual([
      [0.3, 0.02, 0.4],
      [0.35, 0.03, 0.8],
      [0.4, 0.04, 0.8],
    ]);
    expect(dabs().map((d) => d.strokeStart === true)).toEqual([true, false, false]);
    down(420, 500, { pointerType: "pen", pressure: 0.1, shiftKey: true });
    up();
    expect(dabs().length).toBeGreaterThan(3);
    expect(dabs().slice(3).every((d) => d.radius === 0.04 && d.opacity === 0.8)).toBe(true);
  });

  it("extends the selected brush with the next stroke, erasing under Alt", () => {
    setMaskTool({ maskToolType: "brush" });
    draw();
    down(300, 500);
    up();
    down(600, 500, { altKey: true });
    up();
    expect(masks()).toHaveLength(1);
    expect(masks()[0].components).toHaveLength(1);
    expect(masks()[0].components[0].brush?.dabs.map((d) => d.erase)).toEqual([false, true]);
  });

  it("starts a separate brush once the component is deselected", () => {
    setMaskTool({ maskToolType: "brush" });
    draw();
    down(300, 500);
    up();
    act(() => setMaskTool({ selectedComponentId: null }));
    down(600, 500);
    up();
    expect(masks()).toHaveLength(1);
    expect(masks()[0].components).toHaveLength(2);
  });

  it("paints a straight line of dabs from the last brush point with Shift", () => {
    setMaskTool({ maskToolType: "brush", brushSize: 0.08 });
    draw();
    down(100, 500);
    up();
    down(300, 500, { shiftKey: true });
    up();
    const dabs = masks()[0].components[0].brush!.dabs;
    expect(dabs).toHaveLength(1 + 10);
    expect(dabs[1].strokeStart).toBe(true);
    expect(dabs[2].strokeStart).toBeUndefined();
    expect(dabs[10].x).toBeCloseTo(0.3);
  });

  describe("edge aware", () => {
    const settle = () => act(async () => {});

    it("paints today's dabs, with no frame taken, while it is off", async () => {
      setMaskTool({ maskToolType: "brush", brushSize: 0.04 });
      draw();
      down(300, 500);
      move(400, 500);
      up();
      await settle();
      expect(rig.maskFrames).toEqual([]);
      expect(rig.edgeStencils).toEqual([]);
      expect(masks()[0].components[0].brush?.dabs.every((d) => !("edge" in d))).toBe(true);
    });

    it("gives each dab its stencil, judged on the mask frame at the brush's sensitivity, and commits the stroke once", async () => {
      setMaskTool({ maskToolType: "brush", brushSize: 0.04, brushEdge: true, brushEdgeSensitivity: 0.7 });
      draw();
      await settle();
      down(300, 500);
      move(400, 500);
      up();
      await settle();
      const dabs = masks()[0].components[0].brush!.dabs;
      expect(dabs.map((d) => [d.x, d.edge])).toEqual([
        [0.3, "stencil"],
        [0.4, "stencil"],
      ]);
      expect(rig.edgeStencils.map((a) => [a.dab, a.sensitivity])).toEqual([
        [{ x: 0.3, y: 0.5, radius: 0.04 }, 0.7],
        [{ x: 0.4, y: 0.5, radius: 0.04 }, 0.7],
      ]);
      expect(rig.maskFrames).toHaveLength(1);
      expect(rig.maskFrames[0].point).toBe("mask");
      expect(rig.edgeStencils.every((a) => a.frame === rig.maskFrames[0])).toBe(true);
      expect(labels()).toEqual(["Mask"]);
    });

    it("leaves a dab whose whole disc matches without a stencil", async () => {
      rig.setEdgeAnswer(undefined);
      setMaskTool({ maskToolType: "brush", brushEdge: true });
      draw();
      down(300, 500);
      up();
      await settle();
      expect(Object.keys(masks()[0].components[0].brush!.dabs[0])).not.toContain("edge");
    });

    it("lays the stroke, Shift line and all, once the frame is ready, then commits it", async () => {
      setMaskTool({ maskToolType: "brush", brushSize: 0.08, brushEdge: true });
      draw();
      down(100, 500);
      up();
      await settle();
      rig.setMaskInputKey("input-2");
      rig.holdFrames();
      down(300, 500, { shiftKey: true });
      up();
      await settle();
      expect(masks()[0].components[0].brush!.dabs).toHaveLength(1);
      expect(labels()).toEqual(["Mask"]);
      rig.releaseFrames();
      await settle();
      const dabs = masks()[0].components[0].brush!.dabs;
      expect(dabs).toHaveLength(1 + 10);
      expect(dabs.every((d) => d.edge === "stencil")).toBe(true);
      expect(dabs[1].strokeStart).toBe(true);
      expect(labels()).toEqual(["Mask", "Mask"]);
    });

    it("takes the frame once while the photo's mask input holds, and again when it changes", async () => {
      setMaskTool({ maskToolType: "brush", brushEdge: true });
      draw();
      await settle();
      for (const x of [300, 600]) {
        down(x, 500);
        up();
        await settle();
      }
      expect(rig.maskFrames).toHaveLength(1);
      rig.setMaskInputKey("input-2");
      down(500, 300);
      up();
      await settle();
      expect(rig.maskFrames.map((f) => f.inputKey)).toEqual(["input-1", "input-2"]);
      expect(rig.edgeStencils.at(-1)?.frame).toBe(rig.maskFrames[1]);
    });

    it("takes the frame as the brush is armed edge aware, before the first stroke", async () => {
      setMaskTool({ maskToolType: "brush", brushEdge: true });
      draw();
      await settle();
      expect(rig.maskFrames).toHaveLength(1);
    });
  });

  it("moves, sizes and turns the selected radial by its handles", () => {
    setParams({ masks: [mask()] });
    setMaskTool({ selectedMaskId: "m1", selectedComponentId: "c1" });
    draw();
    down(700, 500); // east handle
    move(800, 500);
    up();
    let r = masks()[0].components[0].radial!;
    expect(r.rx).toBeCloseTo(0.25);
    expect(r.cx).toBeCloseTo(0.55);
    down(550, 500); // centre
    move(500, 400);
    up();
    r = masks()[0].components[0].radial!;
    expect([r.cx, r.cy]).toEqual([0.5, 0.4]);
    down(500, 400 - 260); // rotate handle, above the top edge
    move(700, 400, { shiftKey: true });
    up();
    expect(masks()[0].components[0].radial!.angle).toBeCloseTo(Math.PI / 2);
    expect(labels()).toEqual(["Mask", "Mask", "Mask"]);
  });

  it("shows a plain cursor, not core's zoom, and takes no press while it holds the canvas with no tool on", () => {
    act(() => setMaskTool({ activeTool: "none" }));
    const captured: number[] = [];
    const capture = HTMLElement.prototype.setPointerCapture;
    HTMLElement.prototype.setPointerCapture = (id: number) => void captured.push(id);
    try {
      draw();
      expect(canvas().style.cursor).toBe("default");
      down(400, 400);
      expect(captured).toEqual([]);
    } finally {
      HTMLElement.prototype.setPointerCapture = capture;
    }
  });

  it("draws nothing while the tool isn't armed", () => {
    act(() => setMaskTool({ activeTool: "none" }));
    draw();
    down(400, 400);
    move(600, 500);
    up();
    expect(masks()).toEqual([]);
  });

  describe("shortcuts", () => {
    it("sizes only the armed brush with the official brush's size keys", () => {
      setMaskTool({ maskToolType: "radial" });
      expect(MASK_TOOL.wants?.("brush.larger")).toBe(false);
      expect(MASK_TOOL.onAction?.("brush.larger")).toBe(false);
      setMaskTool({ maskToolType: "brush", brushSize: 0.08 });
      expect(MASK_TOOL.wants?.("brush.larger")).toBe(true);
      expect(maskTool().brushSize).toBe(0.08);
      expect(MASK_TOOL.onAction?.("brush.larger")).toBe(true);
      expect(maskTool().brushSize).toBe(0.09);
      expect(rig.brushSteps.at(-1)).toEqual({ action: "brush.larger", brush: { size: 0.08, feather: 0.5, opacity: 1, flow: 1 } });
    });

    it("steps feather, opacity and flow as the official brush answers", () => {
      setMaskTool({ maskToolType: "brush", brushFeather: 0.5, brushOpacity: 0.6, brushFlow: 0.3 });
      expect(MASK_TOOL.onAction?.("brush.featherUp")).toBe(true);
      expect(MASK_TOOL.onAction?.("brush.opacityDown")).toBe(true);
      expect(MASK_TOOL.onAction?.("brush.flowUp")).toBe(true);
      expect(maskTool()).toMatchObject({ brushFeather: 0.55, brushOpacity: 0.5, brushFlow: 0.4 });
      expect(rig.brushSteps.map((s) => s.action)).toEqual(["brush.featherUp", "brush.opacityDown", "brush.flowUp"]);
    });

    it("leaves an action the official brush doesn't step to core", () => {
      setMaskTool({ maskToolType: "brush" });
      expect(MASK_TOOL.wants?.("develop.zoomIn")).toBe(false);
      expect(MASK_TOOL.onAction?.("develop.zoomIn")).toBe(false);
    });

    it("deletes the selected component with Delete, the mask with its last, as one step", () => {
      setParams({ masks: [mask({ components: [comp(), comp({ id: "c2" })] })] });
      setMaskTool({ selectedMaskId: "m1", selectedComponentId: "c2" });
      expect(MASK_TOOL.wants?.("mask.delete")).toBe(true);
      expect(masks()[0].components).toHaveLength(2);
      expect(MASK_TOOL.onAction?.("mask.delete")).toBe(true);
      expect(masks()[0].components.map((c) => c.id)).toEqual(["c1"]);
      setMaskTool({ selectedComponentId: "c1" });
      MASK_TOOL.onAction?.("mask.delete");
      expect(masks()).toEqual([]);
      expect(maskTool().selectedMaskId).toBeNull();
      expect(labels()).toEqual(["Delete Component", "Delete Component"]);
    });

    it("takes Delete while the tool is on with nothing selected, removing nothing, so it never reaches the photo", () => {
      setParams({ masks: [mask()] });
      setMaskTool({ selectedMaskId: null, selectedComponentId: null });
      expect(MASK_TOOL.wants?.("mask.delete")).toBe(true);
      expect(MASK_TOOL.onAction?.("mask.delete")).toBe(true);
      expect(masks()).toHaveLength(1);
      expect(labels()).toEqual([]);
    });

    it("says in the README that Delete works with a mask selected, tool or not, and offers no setting for it", () => {
      const readme = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "README.md"), "utf8").replace(/\s+/g, " ");
      expect(readme).toContain("Delete removes the selected component");
      expect(readme).toContain("with or without a tool on");
      expect(readme).not.toMatch(/Delete removes the selected component with no tool on\*\*/);
      const deleting = readme.slice(readme.indexOf("Develop's brush shortcuts"), readme.indexOf("from the catalogue as usual"));
      expect(deleting).toContain("Delete removes the selected component");
      expect(deleting).not.toContain("Preferences");
    });

    it("leaves every other action to core", () => {
      setMaskTool({ maskToolType: "brush" });
      expect(MASK_TOOL.wants?.("develop.toggleClipping")).toBe(false);
      expect(MASK_TOOL.onAction?.("develop.toggleClipping")).toBe(false);
    });
  });

  it("leaves the tool and drops the selection and hover on Escape", () => {
    setParams({ masks: [mask()] });
    setMaskTool({ selectedMaskId: "m1", selectedComponentId: "c1", hoveredMaskId: "m1" });
    MASK_TOOL.onEscape?.();
    expect(maskTool()).toMatchObject({ activeTool: "none", selectedMaskId: null, selectedComponentId: null, hoveredMaskId: null });
    expect(rig.held()).toBeNull();
  });
});
