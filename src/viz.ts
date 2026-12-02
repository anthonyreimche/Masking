// Safelight — founded and principally authored by Anthony Reimche.
// Copyright (C) 2026 Anthony Reimche. Licensed under the GNU GPL v3 with an
// attribution-preservation term (GPL v3 §7b) — see LICENSE. This notice must
// be preserved in derived versions.

import type { BrushDab, Mask } from "./safelight";
import type { MaskTool } from "./state";

/** The mask whose coverage core should tint over the image, or null for none.
 *  Hover wins over selection; the selected mask shows only while its editor is
 *  on the Coverage tab (the Adjust tab deliberately hides the tint). Both ids
 *  are resolved against the current mask list: a stale id — deleted under the
 *  pointer, or orphaned by undo — falls through instead of blanking the
 *  coverage for a live selection. */
export function coverageMaskId(
  masks: readonly { id: string }[],
  hoveredMaskId: string | null,
  selectedMaskId: string | null,
  maskTab: "coverage" | "adjust",
  liveMaskId: string | null = null,
): string | null {
  if (hoveredMaskId && masks.some((m) => m.id === hoveredMaskId)) return hoveredMaskId;
  if (liveMaskId && selectedMaskId === liveMaskId) return null;
  if (selectedMaskId && maskTab === "coverage" && masks.some((m) => m.id === selectedMaskId)) return selectedMaskId;
  return null;
}

/** The brush the held mask brush is painting, whose dabs the canvas tints as
 *  they land (api.develop.BrushMaskTint) rather than waiting for the photo to
 *  be drawn again, on either tab; null when there is none, or its dabs alone
 *  wouldn't show the mask (it takes away from it, or either is inverted), so
 *  core's tint shows it. Core's tint of the mask is left off meanwhile
 *  (coverageMaskId's `liveMaskId`), or the two would add up. */
export function liveBrush(
  masks: readonly Mask[],
  t: Pick<MaskTool, "activeTool" | "maskToolType" | "selectedMaskId" | "selectedComponentId">,
): { maskId: string; dabs: readonly BrushDab[] } | null {
  if (t.activeTool !== "mask" || t.maskToolType !== "brush") return null;
  const mask = masks.find((m) => m.id === t.selectedMaskId);
  const comp = mask?.components.find((c) => c.id === t.selectedComponentId);
  if (!mask || !comp?.brush || comp.mode !== "add" || comp.invert || mask.invert) return null;
  return { maskId: mask.id, dabs: comp.brush.dabs };
}
