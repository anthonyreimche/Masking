// Safelight — founded and principally authored by Anthony Reimche.
// Copyright (C) 2026 Anthony Reimche. Licensed under the GNU GPL v3 with an
// attribution-preservation term (GPL v3 §7b) — see LICENSE. This notice must
// be preserved in derived versions.

// Masking in the interface's language (Safelight 3.2.11, #326). Its text is
// keyed by the English: the panel reads it through api.i18n, and what it
// registers (the panel's title) Safelight translates under the same keys.
// Every locale file translates every key the extension shows. The titles of
// the sub-panels a mask carries come translated from their own extensions, as
// do the labels of component kinds other extensions register.

import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { activate, deactivate } from "../src/index";
import { React } from "../src/rt";
import type { DevelopParams, Mask, MaskComponent, MaskPanelEntry, RegisteredMaskComponentKind } from "../src/safelight";
import { DEFAULT_MASK_PANELS, MAX_MASKS, MAX_PATH_POINTS, defaultColorRange, defaultLumRange, defaultMaskAdjustments } from "../src/masks";
import { MasksPanel } from "../src/MasksPanel";
import { MAX_EXTENSION_MASK_COMPONENTS, type MaskTool, setMaskTool } from "../src/state";
import manifest from "../safelight.json";
import { fakeApi, PARAMS, type Rig } from "./support/fake-api";

const LOCALES = join(dirname(fileURLToPath(import.meta.url)), "..", "locales");
const locale = (code: string): Record<string, string> =>
  JSON.parse(readFileSync(join(LOCALES, `${code}.json`), "utf8"));
const placeholders = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

const FUZZY: RegisteredMaskComponentKind = {
  type: "fuzzy-select.fuzzy",
  owner: "fuzzy-select",
  name: "fuzzy",
  label: "Fuzzy Select",
  generation: 0,
  create: () => ({ seeds: [] }),
  onPoint: (values) => values,
  coverage: async () => null,
};

const radial = (id: string, over: Partial<MaskComponent> = {}): MaskComponent => ({
  id,
  kind: "radial",
  mode: "add",
  invert: false,
  radial: { cx: 0.5, cy: 0.5, rx: 0.2, ry: 0.2, feather: 0.5, angle: 0 },
  ...over,
});

const EVERY_KIND: MaskComponent[] = [
  radial("c-radial"),
  { id: "c-linear", kind: "linear", mode: "subtract", invert: false, linear: { x0: 0, y0: 0, x1: 1, y1: 1 } },
  { id: "c-brush", kind: "brush", mode: "intersect", invert: false, brush: { dabs: [], feather: 0.5 } },
  { id: "c-lum", kind: "lumRange", mode: "add", invert: false, lumRange: defaultLumRange() },
  { id: "c-colour", kind: "colorRange", mode: "add", invert: false, colorRange: defaultColorRange() },
  { id: "c-fuzzy", kind: "extension", mode: "add", invert: false, extension: { type: FUZZY.type, values: { seeds: [] } } },
  { id: "c-gone", kind: "extension", mode: "add", invert: false, extension: { type: "gone.kind", values: {} } },
  { id: "c-path", kind: "path", mode: "subtract", invert: false, path: { points: [{ x: 0.1, y: 0.1 }, { x: 0.9, y: 0.1 }, { x: 0.5, y: 0.9 }], feather: 0.1, closed: true } },
];

const PATH = EVERY_KIND[EVERY_KIND.length - 1];

const mask = (id: string, components: MaskComponent[], over: Partial<Mask> = {}): Mask => ({
  id,
  name: id,
  visible: true,
  invert: false,
  opacity: 100,
  adj: defaultMaskAdjustments(),
  panels: [...DEFAULT_MASK_PANELS],
  components,
  ...over,
});

const entry = (id: string, extensionParams: boolean): MaskPanelEntry => ({
  id,
  title: id,
  owns: [],
  component: () => null,
  extensionParams,
});

interface State {
  params?: Partial<DevelopParams>;
  tool?: Partial<MaskTool>;
  keyboard?: boolean;
  panels?: MaskPanelEntry[];
  /** A button to press once drawn, by its accessible name. */
  press?: string;
}

let rig: Rig | null = null;

afterEach(() => {
  if (rig) deactivate();
  rig = null;
  cleanup();
});

/** Draws the panel in `state` on a fresh rig and returns that rig. */
function draw(state: State, options: Parameters<typeof fakeApi>[0] = {}): Rig {
  if (rig) deactivate();
  cleanup();
  rig = fakeApi(options);
  rig.setKinds([FUZZY]);
  activate(rig.api);
  rig.setKeyboardEditing(state.keyboard ?? false);
  rig.setMaskPanels(state.panels ?? []);
  rig.develop.setState({ params: { ...PARAMS, ...state.params } });
  if (state.tool) setMaskTool(state.tool);
  render(<MasksPanel />);
  if (state.press) fireEvent.click(screen.getByRole("button", { name: state.press }));
  return rig;
}

const STATES: State[] = [
  { press: "+ Create Mask ▾" },
  { params: { processVersion: 1 }, press: "+ Create Mask ▾" },
  {
    params: { masks: [mask("m1", Array.from({ length: MAX_EXTENSION_MASK_COMPONENTS }, (_, i) => ({ ...EVERY_KIND[5], id: `x${i}` })))] },
    press: "+ Create Mask ▾",
  },
  { params: { masks: Array.from({ length: MAX_MASKS }, (_, i) => mask(`m${i}`, [radial(`c${i}`)])) } },
  ...["brush", "radial", "linear", "path", "colorRange", FUZZY.type, "gone.kind"].flatMap((maskToolType) =>
    (["add", "subtract"] as const).map((maskCompMode): State => ({ tool: { activeTool: "mask", maskToolType, maskCompMode } })),
  ),
  ...[EVERY_KIND, [{ ...PATH, path: { points: Array.from({ length: MAX_PATH_POINTS }, () => ({ x: 0, y: 0 })), feather: 0, closed: false } }]].map(
    (components): State => ({
      params: { masks: [mask("m1", components)] },
      tool: { activeTool: "mask", maskToolType: "path", selectedMaskId: "m1", selectedComponentId: "c-path" },
    }),
  ),
  ...EVERY_KIND.map((c): State => ({
    params: { masks: [mask("m1", EVERY_KIND)] },
    tool: { selectedMaskId: "m1", selectedComponentId: c.id, maskTab: "coverage" },
    keyboard: true,
    press: "+ Add Component ▾",
  })),
  {
    params: { processVersion: 2, masks: [mask("m1", [radial("c1")], { panels: ["acme.on", "acme.older", "acme.gone"] })] },
    tool: { selectedMaskId: "m1", maskTab: "adjust" },
    panels: [entry("acme.on", false), entry("acme.older", true), entry("acme.more", false), entry("acme.more-older", true)],
  },
];

/** Every key Masking shows: what it registers, and what its panel asks for in
 *  every state it has. */
function shownKeys(): Set<string> {
  const keys = new Set<string>([manifest.name]);
  for (const state of STATES) {
    const each = draw(state);
    for (const p of each.panels) keys.add(p.title);
    for (const s of each.settingsSections) {
      if (s.title) keys.add(s.title);
      for (const f of s.fields) {
        keys.add(f.label);
        if (f.hint) keys.add(f.hint);
        if (f.type === "select") for (const o of f.options) keys.add(o.label);
      }
    }
    for (const k of each.asked) keys.add(k);
  }
  return keys;
}

describe("Masking in other languages", () => {
  it("declares the languages it ships, and needs the Safelight that reads them", () => {
    const files = readdirSync(LOCALES).map((f) => f.replace(/\.json$/, "")).sort();
    expect([...manifest.languages.available].sort()).toEqual(files);
    const [major, minor, patch] = manifest.minAppVersion.split(".").map(Number);
    expect(major * 1e6 + minor * 1e3 + patch).toBeGreaterThanOrEqual(3_002_011);
  });

  it("translates every key it shows, in every language, with the same placeholders", () => {
    const keys = [...shownKeys()].sort();
    for (const code of manifest.languages.available) {
      const table = locale(code);
      expect(keys.filter((k) => !(k in table)), `${code} is missing`).toEqual([]);
      expect(Object.keys(table).filter((k) => !keys.includes(k)), `${code} has unused`).toEqual([]);
      for (const k of keys) expect(placeholders(table[k]), `${code} ${k}`).toEqual(placeholders(k));
    }
  });

  it("draws the mask editor in the language in use, and keeps Undo's step names in English", () => {
    const fr = locale("fr");
    const r = draw(
      { params: { masks: [mask("m1", [radial("c1")])] }, tool: { selectedMaskId: "m1", selectedComponentId: "c1", maskTab: "coverage" } },
      { language: "fr", messages: fr },
    );
    expect(screen.getByRole("button", { name: `+ ${fr["Create Mask"]} ▾` })).toBeTruthy();
    expect(screen.getByRole("button", { name: fr.Coverage })).toBeTruthy();
    expect(screen.getByRole("button", { name: fr.Adjust })).toBeTruthy();
    expect(screen.getByTitle(fr["Add (union) — click to cycle"])).toBeTruthy();
    expect(screen.getByText(fr.Radial)).toBeTruthy();
    expect(r.sliders(document.body).map((s) => s.label)).toEqual([fr.Feather]);
    fireEvent.click(screen.getByRole("button", { name: fr["Invert this component"] }));
    expect(r.calls).toContainEqual({ commitEdit: "Component Invert" });
  });

  it("names a new mask in the language in use", () => {
    const de = locale("de");
    const r = draw({ press: `+ ${de["Create Mask"]} ▾` }, { language: "de", messages: de });
    act(() => fireEvent.click(screen.getByRole("menuitem", { name: de["Luminance Range"] })));
    expect(r.develop.getState().params.masks.map((m) => m.name)).toEqual([de.Luminance]);
    expect(r.calls).toContainEqual({ commitEdit: "New Mask" });
  });
});
