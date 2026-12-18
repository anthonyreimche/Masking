// Safelight — founded and principally authored by Anthony Reimche.
// Copyright (C) 2026 Anthony Reimche. Licensed under the GNU GPL v3 with an
// attribution-preservation term (GPL v3 §7b) — see LICENSE. This notice must
// be preserved in derived versions.

// The edge-aware brush: each dab of a stroke takes core's stencil
// (api.develop.brush.edgeStencil), judged on the photo's mask frame as it is
// painted. The frame is taken once and kept while the colour the masks
// compare holds (api.develop.maskInputKey), so a stroke only waits for it
// after an edit ahead of the masks.

import { api } from "./rt";
import type { BrushDab, FloatFrame } from "./safelight";

/** The frame's long edge: the coverage bake holds 768 texels across the
 *  photo, so a finer frame adds nothing a stencil keeps. */
const FRAME_EDGE = 1024;

let held: { photoId: string; frame: FloatFrame } | null = null;
let capturing: { photoId: string; key: string | null; promise: Promise<FloatFrame | null> } | null = null;

async function inputKey(): Promise<string | null> {
  try {
    return await api.develop.maskInputKey();
  } catch {
    return null;
  }
}

/** The open photo's mask frame as the masks now see it, or null without one
 *  (no photo, or no float frame on this graphics card). */
export async function edgeFrame(): Promise<FloatFrame | null> {
  const { photoId, params } = api.stores.useDevelopStore.getState();
  if (!photoId) return null;
  const key = await inputKey();
  if (held?.photoId === photoId && held.frame.inputKey === key && held.frame.finalSource !== false) return held.frame;
  if (capturing?.photoId === photoId && capturing.key === key) return capturing.promise;
  const promise: Promise<FloatFrame | null> = api.develop
    .captureFloatFrame(params, { point: "mask", maxEdge: FRAME_EDGE })
    .catch(() => null)
    .then((frame) => {
      if (capturing?.promise !== promise) return frame;
      capturing = null;
      if (frame) held = { photoId, frame };
      return frame;
    });
  capturing = { photoId, key, promise };
  return promise;
}

/** Lets the frame go, for the brush put down or turned plain. */
export function dropEdgeFrame(): void {
  held = null;
  capturing = null;
}

/** One stroke's dabs on their way into the edit: each with its stencil, those
 *  painted before the frame is ready waiting for it in order, and the
 *  stroke's end after them. */
export class EdgeStroke {
  private frame: FloatFrame | null = null;
  private waiting: BrushDab[] | null = [];
  private finish: (() => void) | null = null;
  private readonly lay: (dab: BrushDab) => void;
  private readonly sensitivity: number;

  constructor(lay: (dab: BrushDab) => void, sensitivity: number) {
    this.lay = lay;
    this.sensitivity = sensitivity;
    void edgeFrame().then((frame) => {
      this.frame = frame;
      const waiting = this.waiting ?? [];
      this.waiting = null;
      for (const dab of waiting) this.place(dab);
      this.finish?.();
    });
  }

  add(dab: BrushDab): void {
    if (this.waiting) this.waiting.push(dab);
    else this.place(dab);
  }

  /** Runs `finish` once every dab is laid. */
  end(finish: () => void): void {
    if (this.waiting) this.finish = finish;
    else finish();
  }

  private place(dab: BrushDab): void {
    const edge = this.frame ? api.develop.brush.edgeStencil(this.frame, dab, this.sensitivity) : undefined;
    this.lay(edge ? { ...dab, edge } : dab);
  }
}
