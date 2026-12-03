// Safelight — founded and principally authored by Anthony Reimche.
// Copyright (C) 2026 Anthony Reimche. Licensed under the GNU GPL v3 with an
// attribution-preservation term (GPL v3 §7b) — see LICENSE. This notice must
// be preserved in derived versions.

// Registers the Develop "Masking" panel, its canvas tool and the stage that
// declares the masks. It was core's built-in `core.masks` until Safelight
// 3.2.0 and keeps that panel id, so saved layouts keep it where it was.

import { MASK_TOOL } from "./MaskCanvas";
import { MasksPanel } from "./MasksPanel";
import { api, initRuntime } from "./rt";
import type { SafelightAPI } from "./safelight";
import { DELETE_WITHOUT_TOOL, MASK_SETTINGS } from "./settings";
import { type MaskTool, holdsCanvas, maskTool, resetMaskTool, setHoldsCanvas, setMaskTool, subscribeMaskTool } from "./state";
import { type Line, masksStage } from "./stages";
import { masksCss } from "./styles";
import { coverageMaskId, liveBrush } from "./viz";

export const PANEL_ID = "core.masks";
export const STYLESHEET_ID = "safelight.masks.styles";

/** The release line: this release's major version (vite.config.ts). */
export const LINE = __SAFELIGHT_LINE__ as Line;

let stop: (() => void)[] = [];

const onlyHoverChanged = (was: MaskTool, now: MaskTool): boolean =>
  was.hoveredMaskId !== now.hoveredMaskId &&
  (Object.keys(now) as (keyof MaskTool)[]).every((k) => k === "hoveredMaskId" || was[k] === now[k]);

export function activate(host: SafelightAPI): void {
  initRuntime(host);
  resetMaskTool();
  host.registerStylesheet({ id: STYLESHEET_ID, css: masksCss(host.ui.tokens) });
  host.registerProcessingStage(masksStage(LINE));
  host.registerSettings(MASK_SETTINGS);
  host.registerPanel({
    id: PANEL_ID,
    title: "Masking",
    component: MasksPanel,
    defaultDock: { module: "develop", direction: "left", order: 0, width: 240, height: 240 },
    modules: ["develop"],
    onReset: () => {
      setMaskTool({ selectedMaskId: null, selectedComponentId: null, hoveredMaskId: null });
      void host.stores.useDevelopStore.getState().resetParams(["masks"], "Reset Masking");
    },
  });
  for (const s of stop) s();
  const develop = host.stores.useDevelopStore;
  // An armed mask tool holds the canvas, and so does a selected mask when
  // Delete is set to work with no tool on (core gives Delete to the held tool).
  // The mask, not just its component: a Delete leaves the mask selected with
  // none, and letting go then would hand the next Delete to photo removal.
  // A hover alone never takes the canvas back from a tool that took it.
  let seen = maskTool();
  const followTool = () => {
    const t = maskTool();
    const hoverOnly = onlyHoverChanged(seen, t);
    seen = t;
    const next = t.activeTool === "mask" || (!!t.selectedMaskId && host.settings.get(DELETE_WITHOUT_TOOL, false));
    if (next === holdsCanvas() || (next && hoverOnly)) return;
    setHoldsCanvas(next);
    host.develop.setCanvasTool(next ? MASK_TOOL : null);
    // The stage is dormant until a photo has a mask: build it in now.
    if (next) host.develop.prewarmStages?.();
  };
  // Core tints the coverage of the mask the panel points at: hovered in the
  // list, or selected while its editor is on Coverage, bar one the canvas
  // tints itself while its brush paints it.
  let shown: string | null = null;
  const followCoverage = () => {
    const t = maskTool();
    const { masks } = develop.getState().params;
    const live = liveBrush(masks, t)?.maskId ?? null;
    const id = coverageMaskId(masks, t.hoveredMaskId, t.selectedMaskId, t.maskTab, live);
    if (id === shown) return;
    shown = id;
    host.develop.showMaskCoverage(id);
  };
  stop = [
    subscribeMaskTool(followTool),
    host.settings.onChange((key) => {
      if (key === DELETE_WITHOUT_TOOL) followTool();
    }),
    subscribeMaskTool(followCoverage),
    develop.subscribe(followCoverage),
    // Another photo: its masks aren't the ones selected, and the tool is left.
    develop.subscribe((s, prev) => {
      if (s.photoId === prev.photoId) return;
      setMaskTool({
        activeTool: "none",
        selectedMaskId: null,
        selectedComponentId: null,
        hoveredMaskId: null,
        maskColorPicking: false,
      });
    }),
  ];
}

export function deactivate(): void {
  for (const s of stop) s();
  stop = [];
  resetMaskTool();
  api.develop.setCanvasTool(null);
  api.develop.showMaskCoverage(null);
}
