// Safelight — founded and principally authored by Anthony Reimche.
// Copyright (C) 2026 Anthony Reimche. Licensed under the GNU GPL v3 with an
// attribution-preservation term (GPL v3 §7b) — see LICENSE. This notice must
// be preserved in derived versions.

// A path component's outline: its points in source UV, the edits the canvas
// makes to them, and finding the point or edge under the pointer in screen px.

import type { Mask, PathMaskGeo } from "./safelight";
import { MAX_PATH_POINTS } from "./masks";

type Point = { x: number; y: number };

/** Core's default feather for a path (normalize). */
export const PATH_FEATHER = 0.1;

/** The points a photo's paths hold, which the program draws up to MAX_PATH_POINTS. */
export const pathPointCount = (masks: readonly Mask[]): number =>
  masks.reduce((n, m) => n + m.components.reduce((k, c) => k + (c.kind === "path" ? (c.path?.points.length ?? 0) : 0), 0), 0);

export const roomForPathPoint = (masks: readonly Mask[]): boolean => pathPointCount(masks) < MAX_PATH_POINTS;

/** Whether a click on point `index` would close the outline: its first, once
 *  there are three. */
export const closesAt = (path: PathMaskGeo, index: number): boolean => !path.closed && index === 0 && path.points.length >= 3;

export const withPointAt = (path: PathMaskGeo, index: number, p: Point): PathMaskGeo => ({
  ...path,
  points: [...path.points.slice(0, index), p, ...path.points.slice(index)],
});

export const movePoint = (path: PathMaskGeo, index: number, p: Point): PathMaskGeo => ({
  ...path,
  points: path.points.map((q, i) => (i === index ? p : q)),
});

/** Without point `index`; an outline left with fewer than three opens again,
 *  so the next click carries on drawing it. */
export function withoutPoint(path: PathMaskGeo, index: number): PathMaskGeo {
  const points = path.points.filter((_, i) => i !== index);
  return { ...path, points, closed: path.closed && points.length >= 3 };
}

/** The point of `points` nearest (x, y) within `reach`, or -1. */
export function pointAt(points: readonly Point[], x: number, y: number, reach: number): number {
  let best = -1;
  let bestDistance = reach;
  points.forEach((p, i) => {
    const d = Math.hypot(p.x - x, p.y - y);
    if (d <= bestDistance) {
      best = i;
      bestDistance = d;
    }
  });
  return best;
}

/** The edge of the closed outline through `points` nearest (x, y) within
 *  `reach`, by the index of the point it ends at, or -1. */
export function edgeAt(points: readonly Point[], x: number, y: number, reach: number): number {
  let best = -1;
  let bestDistance = reach;
  points.forEach((end, i) => {
    const start = points[(i + points.length - 1) % points.length];
    const ex = end.x - start.x;
    const ey = end.y - start.y;
    const t = Math.max(0, Math.min(1, ((x - start.x) * ex + (y - start.y) * ey) / Math.max(ex * ex + ey * ey, 1e-12)));
    const d = Math.hypot(start.x + ex * t - x, start.y + ey * t - y);
    if (d <= bestDistance) {
      best = i;
      bestDistance = d;
    }
  });
  return best;
}
