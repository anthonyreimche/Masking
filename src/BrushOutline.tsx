// Safelight — founded and principally authored by Anthony Reimche.
// Copyright (C) 2026 Anthony Reimche. Licensed under the GNU GPL v3 with an
// attribution-preservation term (GPL v3 §7b) — see LICENSE. This notice must
// be preserved in derived versions.

// Outlines around what a brush mask's brushes painted, in place of the red
// tint when Preferences says so: core's own tint of the dabs, so feather,
// flow, erase and edge-aware dabs count as they do there, drawn through a
// filter that keeps only its edge. On a click-through layer over the photo, so
// it stays with no tool on and while the mask is adjusted.

import { React, api } from "./rt";
import { useBrushMaskLook, useMaskTool } from "./state";
import { outlinedBrushes } from "./viz";

export const BRUSH_OUTLINE_SLOT = "safelight.masks.brush-outline";

// The coverage the outline is drawn at: 1/16, near the outer edge of a
// feathered or faint stroke. The slope makes a hard edge of it.
const EDGE_SLOPE = 64;
const EDGE_INTERCEPT = -EDGE_SLOPE / 16;
// core's handles draw a line at this strength until it is selected.
const LINE_REST = 0.85;

/** Core's handle line around the filtered shape: a pixel in the theme's text
 *  colour on a halo of its base surface, a pixel wider either side. */
function EdgeFilter({ id, selected }: { id: string; selected: boolean }) {
  const { textPrimary, surface0 } = api.ui.tokens;
  return (
    <filter id={id} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
      <feComponentTransfer in="SourceAlpha" result="area">
        <feFuncA type="linear" slope={EDGE_SLOPE} intercept={EDGE_INTERCEPT} />
      </feComponentTransfer>
      <feMorphology in="area" operator="dilate" radius="1" result="line-outer" />
      <feMorphology in="area" operator="dilate" radius="2" result="halo-outer" />
      <feMorphology in="area" operator="erode" radius="1" result="halo-inner" />
      <feComposite in="halo-outer" in2="halo-inner" operator="out" result="halo-shape" />
      <feComposite in="line-outer" in2="area" operator="out" result="line-shape" />
      <feFlood style={{ floodColor: surface0 }} />
      <feComposite in2="halo-shape" operator="in" result="halo" />
      <feFlood style={{ floodColor: textPrimary, floodOpacity: selected ? 1 : LINE_REST }} />
      <feComposite in2="line-shape" operator="in" result="line" />
      <feMerge>
        <feMergeNode in="halo" />
        <feMergeNode in="line" />
      </feMerge>
    </filter>
  );
}

export function BrushOutline() {
  const { rect } = api.develop.useDevelopOverlay();
  const masks = api.stores.useDevelopStore((s) => s.params.masks);
  const tool = useMaskTool();
  const look = useBrushMaskLook();
  if (look !== "outline" || !rect) return null;
  const { BrushMaskTint } = api.develop;
  return (
    <>
      {outlinedBrushes(masks, tool).map(({ id, dabs, selected }) => {
        const filter = `${BRUSH_OUTLINE_SLOT}.${id}`;
        return (
          <div
            key={id}
            data-brush-outline={id}
            // Clipped to the photo, whose edge is no edge of the painted area.
            style={{ position: "absolute", left: rect.x, top: rect.y, width: rect.w, height: rect.h, overflow: "hidden", pointerEvents: "none" }}
          >
            <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden>
              <EdgeFilter id={filter} selected={selected} />
            </svg>
            {/* The tint places dabs from the canvas's own corner. */}
            <div style={{ position: "absolute", left: -rect.x, top: -rect.y, width: rect.x + rect.w, height: rect.y + rect.h, filter: `url("#${filter}")` }}>
              <BrushMaskTint dabs={dabs} opacity={1} />
            </div>
          </div>
        );
      })}
    </>
  );
}
