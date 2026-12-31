// Safelight — founded and principally authored by Anthony Reimche.
// Copyright (C) 2026 Anthony Reimche. Licensed under the GNU GPL v3 with an
// attribution-preservation term (GPL v3 §7b) — see LICENSE. This notice must
// be preserved in derived versions.

// Registers the Develop "Masking" panel, its canvas tool and the stage that
// declares the masks. It was core's built-in `core.masks` until Safelight
// 3.2.0 and keeps that panel id, so saved layouts keep it where it was.

import { BRUSH_OUTLINE_SLOT, BrushOutline } from "./BrushOutline";
import { dropEdgeFrame } from "./edge";
import { MASK_CLAIM, MASK_TOOL } from "./MaskCanvas";
import { MasksPanel } from "./MasksPanel";
import { api, initRuntime } from "./rt";
import type { SafelightAPI } from "./safelight";
import {
  type MaskTool,
  brushMaskLook,
  holdsCanvas,
  maskTool,
  onBrushMaskLook,
  registerPreferences,
  resetMaskTool,
  setHoldsCanvas,
  setMaskTool,
  subscribeMaskTool,
} from "./state";
import { type Line, masksStage } from "./stages";
import { masksCss } from "./styles";
import { coverageMaskId, isBrushMask, liveBrush } from "./viz";

export const PANEL_ID = "core.masks";
export const STYLESHEET_ID = "safelight.masks.styles";

/** The release line: this release's major version (vite.config.ts). */
export const LINE = __SAFELIGHT_LINE__ as Line;

/** Whether brushes can be read past the photo's edge (masksStage), from
 *  Safelight 3.4.0. Nothing names a shader's functions, so this looks for a
 *  call that came with it. */
const readsPastEdge = (host: SafelightAPI): boolean => "registerLibraryGrouping" in host;

let stop: (() => void)[] = [];

const onlyHoverChanged = (was: MaskTool, now: MaskTool): boolean =>
  was.hoveredMaskId !== now.hoveredMaskId &&
  (Object.keys(now) as (keyof MaskTool)[]).every((k) => k === "hoveredMaskId" || was[k] === now[k]);

export function activate(host: SafelightAPI): void {
  initRuntime(host);
  resetMaskTool();
  registerPreferences();
  host.registerStylesheet({ id: STYLESHEET_ID, css: masksCss(host.ui.tokens) });
  host.registerProcessingStage(masksStage(LINE, readsPastEdge(host)));
  host.registerSlot({ id: BRUSH_OUTLINE_SLOT, slot: "develop-canvas-overlay", component: BrushOutline });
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
  // An armed mask tool holds the canvas. With no tool on, Delete reaches the
  // selected mask's component through core's action claim, which leaves the
  // canvas to pan and zoom. A hover alone never takes the canvas back from a
  // tool that took it.
  host.develop.setActionClaim(MASK_CLAIM);
  let seen = maskTool();
  const followTool = () => {
    const t = maskTool();
    const hoverOnly = onlyHoverChanged(seen, t);
    seen = t;
    const next = t.activeTool === "mask";
    if (next === holdsCanvas() || (next && hoverOnly)) return;
    setHoldsCanvas(next);
    host.develop.setCanvasTool(next ? MASK_TOOL : null);
    // The stage is dormant until a photo has a mask: build it in now.
    if (next) host.develop.prewarmStages?.();
  };
  // Core tints the coverage of the mask the panel points at: hovered in the
  // list, or selected while its editor is on Coverage, bar one the canvas
  // tints itself while its brush paints it, and a brush mask that shows as an
  // outline.
  let shown: string | null = null;
  const followCoverage = () => {
    const t = maskTool();
    const { masks } = develop.getState().params;
    const live = liveBrush(masks, t)?.maskId ?? null;
    const pointed = coverageMaskId(masks, t.hoveredMaskId, t.selectedMaskId, t.maskTab, live);
    const outlined = brushMaskLook() === "outline" && masks.some((m) => m.id === pointed && isBrushMask(m));
    const id = outlined ? null : pointed;
    if (id === shown) return;
    shown = id;
    host.develop.showMaskCoverage(id);
  };
  stop = [
    subscribeMaskTool(followTool),
    subscribeMaskTool(followCoverage),
    develop.subscribe(followCoverage),
    onBrushMaskLook(followCoverage),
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
  dropEdgeFrame();
  api.develop.setCanvasTool(null);
  api.develop.showMaskCoverage(null);
}
