// Safelight — founded and principally authored by Anthony Reimche.
// Copyright (C) 2026 Anthony Reimche. Licensed under the GNU GPL v3 with an
// attribution-preservation term (GPL v3 §7b) — see LICENSE. This notice must
// be preserved in derived versions.

// The mask tool on the canvas: the canvas tool this extension holds while a
// mask tool is armed. A drag draws a radial or linear component, or paints a
// brush one; clicks place a path's points; the selected component's handles
// move, size and turn it; with the colour range eyedropper on, a click picks
// the range's target colour.
// Components live in source UV and are drawn through the photo's transform
// onto the region the canvas shows.

import type { ComponentType, PointerEvent as ReactPointerEvent } from "react";
import { React, api } from "./rt";
import type { ActionClaim, BrushDab, CanvasTool, CropRect, Mask, MaskComponent, OverlayRect, RadialMaskGeo, RegisteredMaskComponentKind } from "./safelight";
import { DEFAULT_MASK_PANELS, defaultColorRange, defaultMaskAdjustments } from "./masks";
import { PATH_FEATHER, closesAt, edgeAt, movePoint, pointAt, roomForPathPoint, withPointAt, withoutPoint } from "./path";
import { buildForwardTransform, buildInverseTransform, mat3Apply, type Mat3 } from "./transform";
import {
  addBrushDab,
  addComponent,
  addExtensionComponent,
  addMask,
  BRUSH_KEYS,
  findComponent,
  genId,
  leaveMaskTool,
  maskTool,
  removeComponent,
  setMaskTool,
  updateComponent,
  useBrushMaskLook,
  useExtensionKinds,
  useMaskTool,
  type MaskTool,
} from "./state";
import { isBrushMask, liveBrush } from "./viz";
import { EdgeStroke, dropEdgeFrame, edgeFrame } from "./edge";

type Rect = OverlayRect;

function projectToScreen(rect: Rect, crop: CropRect, forward: Mat3, sx: number, sy: number) {
  const t = mat3Apply(forward, sx, sy);
  const ox = (t.x - crop.x) / crop.width;
  const oy = (t.y - crop.y) / crop.height;
  return { x: rect.x + ox * rect.w, y: rect.y + oy * rect.h };
}

const HIT = 13; // px handle hit radius (generous grips)
const ROT_OFFSET = 0.06; // rotate-handle gap beyond the ellipse top (q-units)
const SNAP = Math.PI / 12; // 15° rotation snap

type HandleId =
  | "radial-move"
  | "radial-e"
  | "radial-w"
  | "radial-n"
  | "radial-s"
  | "radial-rotate"
  | "linear-p0"
  | "linear-p1";

type DragKind = "create-radial" | "create-linear" | "brush" | "extension" | "path-point" | HandleId;

interface DragState {
  kind: DragKind;
  maskId: string;
  compId: string;
  downSrc: { x: number; y: number };
  /** The last dab a brush stroke laid. */
  lastDab?: BrushDab;
  fromCenter?: boolean;
  /** The path point a "path-point" drag moves. */
  point?: number;
  /** The history step a click ends with. */
  commitLabel?: string;
  /** An edge-aware brush stroke's dabs, laid as their stencils come. */
  edge?: EdgeStroke;
}

// The view's mapping from source UV to the canvas. Screen-proportional ("q")
// space scales x by the aspect so rotation is rigid: the radial ellipse, its
// handles and the rotation maths use it.
function maskView(rect: Rect, crop: CropRect, forward: Mat3, imageAspect: number) {
  const toScreen = (sx: number, sy: number) => projectToScreen(rect, crop, forward, sx, sy);
  const uvFromQ = (qx: number, qy: number, cx: number, cy: number) => ({ x: cx + qx / imageAspect, y: cy + qy });
  const radialHandle = (r: RadialMaskGeo, which: "center" | "e" | "w" | "n" | "s" | "rotate") => {
    if (which === "center") return toScreen(r.cx, r.cy);
    const ca = Math.cos(r.angle);
    const sa = Math.sin(r.angle);
    let qx = 0;
    let qy = 0;
    if (which === "e") qx = r.rx * imageAspect;
    else if (which === "w") qx = -r.rx * imageAspect;
    else if (which === "n") qy = -r.ry;
    else if (which === "s") qy = r.ry;
    else qy = -(r.ry + ROT_OFFSET); // rotate
    const uv = uvFromQ(ca * qx - sa * qy, sa * qx + ca * qy, r.cx, r.cy);
    return toScreen(uv.x, uv.y);
  };
  const rotatedEllipsePoints = (r: RadialMaskGeo) => {
    const ca = Math.cos(r.angle);
    const sa = Math.sin(r.angle);
    const pts: { x: number; y: number }[] = [];
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      const qx = r.rx * imageAspect * Math.cos(a);
      const qy = r.ry * Math.sin(a);
      const uv = uvFromQ(ca * qx - sa * qy, sa * qx + ca * qy, r.cx, r.cy);
      pts.push(toScreen(uv.x, uv.y));
    }
    return pts;
  };
  return { toScreen, radialHandle, rotatedEllipsePoints };
}

// Where the pointer is over the canvas (layout px), and whether Alt is held.
// Only the cursor rings read it, so a hover move redraws them and nothing else.
interface PointerState {
  at: { x: number; y: number; alt: boolean } | null;
}

function pointerStore() {
  let state: PointerState = { at: null };
  const listeners = new Set<() => void>();
  return {
    get: () => state,
    set(next: PointerState) {
      state = next;
      for (const listener of listeners) listener();
    },
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
  };
}

type PointerStore = ReturnType<typeof pointerStore>;

// Snap an endpoint so the line from `anchor` lies on a 0/45/90° axis (in
// screen-proportional space).
function snapLinear(anchor: { x: number; y: number }, p: { x: number; y: number }, aspect: number) {
  const qx = (p.x - anchor.x) * aspect;
  const qy = p.y - anchor.y;
  const len = Math.hypot(qx, qy);
  if (len < 1e-6) return p;
  const ang = Math.round(Math.atan2(qy, qx) / (Math.PI / 4)) * (Math.PI / 4);
  return { x: anchor.x + (Math.cos(ang) * len) / aspect, y: anchor.y + Math.sin(ang) * len };
}

/** Lays a brush dab into its stroke's component, through its stencil when the
 *  stroke is edge aware. */
/** A dab of the brush at `p`, as the pen is pressed in `e`; without `e`, or
 *  for a mouse, at the brush's settings. */
function brushDab(t: MaskTool, p: { x: number; y: number }, erase: boolean, e?: ReactPointerEvent): BrushDab {
  const set = { size: t.brushSize, opacity: t.brushOpacity, flow: t.brushFlow };
  const { size, opacity, flow } = e ? api.develop.brush.withPressure(set, e) : set;
  return { x: p.x, y: p.y, radius: size, erase: erase || t.brushErase, feather: t.brushFeather, opacity, flow };
}

function paintDab(drag: DragState, dab: BrushDab): void {
  if (drag.edge) drag.edge.add(dab);
  else addBrushDab(drag.maskId, drag.compId, dab);
}

/** The tool held while a mask tool is armed. */
export function MaskCanvas({ rect: given }: { rect: Rect }) {
  const useDevelopStore = api.stores.useDevelopStore;
  const masks = useDevelopStore((s) => s.params.masks);
  const straighten = useDevelopStore((s) => s.params.straighten);
  const transform = useDevelopStore((s) => s.params.transform);
  const editCrop = useDevelopStore((s) => s.params.crop);
  const { region, imageAspect, rect: bufferRect } = api.develop.useDevelopOverlay();
  const tool = useMaskTool();
  const kinds = useExtensionKinds();
  const { activeTool, maskToolType, selectedMaskId, selectedComponentId, maskColorPicking } = tool;
  const [pointer] = React.useState(pointerStore);
  const [hovered, setHovered] = React.useState<HandleId | null>(null);
  const [hoveredPoint, setHoveredPoint] = React.useState<number | null>(null);
  const dragRef = React.useRef<DragState | null>(null);
  const [painting, setPainting] = React.useState(false);
  const look = useBrushMaskLook();
  // Last brush point, kept across strokes for Shift+click straight lines.
  const lastBrushPt = React.useRef<{ x: number; y: number } | null>(null);
  const photoId = useDevelopStore((s) => s.photoId);
  const brushEdgeArmed = activeTool === "mask" && maskToolType === "brush" && tool.brushEdge;

  // The frame an edge-aware stroke is judged on, taken as the brush is armed
  // so the first stroke needn't wait for it.
  React.useEffect(() => {
    if (brushEdgeArmed) void edgeFrame();
    else if (!tool.brushEdge) dropEdgeFrame();
  }, [brushEdgeArmed, tool.brushEdge, photoId]);

  // The canvas hands over a new rect on each of its renders; the outlines
  // keep theirs while its numbers stay.
  const rect = React.useMemo(() => given, [given.x, given.y, given.w, given.h]);
  const crop = region ?? editCrop;
  const forward = React.useMemo(
    () => buildForwardTransform(straighten, transform, imageAspect),
    [straighten, transform, imageAspect],
  );
  const inv = React.useMemo(
    () => buildInverseTransform(straighten, transform, imageAspect),
    [straighten, transform, imageAspect],
  );
  const view = maskView(rect, crop, forward, imageAspect);
  const { toScreen, radialHandle } = view;
  const toSource = (px: number, py: number) => {
    const ox = (px - rect.x) / rect.w;
    const oy = (py - rect.y) / rect.h;
    return mat3Apply(inv, crop.x + ox * crop.width, crop.y + oy * crop.height);
  };
  const frameXY = (e: ReactPointerEvent) => api.develop.framePoint(e.currentTarget, e.clientX, e.clientY);
  const store = useDevelopStore.getState;

  const selectedMask = masks.find((m) => m.id === selectedMaskId) ?? null;
  const selectedComp = selectedMask?.components.find((c) => c.id === selectedComponentId) ?? null;
  const selectedPath = selectedComp?.kind === "path" ? (selectedComp.path ?? null) : null;
  const pathOnScreen = (): { x: number; y: number }[] => selectedPath?.points.map((p) => toScreen(p.x, p.y)) ?? [];

  function hitSelectedComponent(px: number, py: number): HandleId | null {
    const c = selectedComp;
    if (!c) return null;
    if (c.kind === "radial" && c.radial) {
      const rot = radialHandle(c.radial, "rotate");
      if (Math.hypot(px - rot.x, py - rot.y) <= HIT) return "radial-rotate";
      for (const [w, k] of [["e", "radial-e"], ["w", "radial-w"], ["n", "radial-n"], ["s", "radial-s"]] as const) {
        const h = radialHandle(c.radial, w);
        if (Math.hypot(px - h.x, py - h.y) <= HIT) return k;
      }
      const ctr = radialHandle(c.radial, "center");
      if (Math.hypot(px - ctr.x, py - ctr.y) <= HIT) return "radial-move";
    } else if (c.kind === "linear" && c.linear) {
      const p0 = toScreen(c.linear.x0, c.linear.y0);
      const p1 = toScreen(c.linear.x1, c.linear.y1);
      if (Math.hypot(px - p0.x, py - p0.y) <= HIT) return "linear-p0";
      if (Math.hypot(px - p1.x, py - p1.y) <= HIT) return "linear-p1";
    }
    return null;
  }

  function newMaskWith(comp: MaskComponent): string {
    const id = genId("mask");
    const mask: Mask = {
      id,
      name: api.i18n.t(comp.kind[0].toUpperCase() + comp.kind.slice(1)),
      visible: true,
      invert: false,
      opacity: 100,
      adj: defaultMaskAdjustments(),
      panels: [...DEFAULT_MASK_PANELS],
      components: [comp],
    };
    addMask(mask);
    return id;
  }

  // Where a new component lands: a fresh mask, or the selected one.
  function resolveTarget(t: MaskTool): "new" | string {
    if (t.maskAddTarget === "new") return "new";
    if (t.selectedMaskId && masks.some((m) => m.id === t.selectedMaskId)) return t.selectedMaskId;
    return "new";
  }

  // Frame px -> a point across the live frame buffer, which the overlay's
  // `rect` places; a click on the surround beyond it picks nothing. The colour
  // comes back after the user may have opened another photo or edited the
  // component.
  async function pickColour(maskId: string, compId: string, px: number, py: number) {
    if (!bufferRect) return;
    const u = (px - bufferRect.x) / bufferRect.w;
    const v = (py - bufferRect.y) / bufferRect.h;
    if (u < 0 || u > 1 || v < 0 || v > 1) return;
    const photoId = store().photoId;
    const rgb = await api.develop.probeMaskColour(u, v);
    const comp = store().photoId === photoId ? findComponent(maskId, compId) : undefined;
    if (!rgb || !comp) return;
    updateComponent(maskId, compId, {
      colorRange: { ...(comp.colorRange ?? defaultColorRange()), r: rgb[0], g: rgb[1], b: rgb[2] },
    });
    void store().commitEdit("Colour Range Pick");
  }

  // A press for a path: on the selected path's point it moves the point,
  // deletes it with Alt, or closes the outline at its first; on a closed
  // outline it adds a point there; with Path armed it places the open
  // outline's next point, or starts a path. A point placed is dragged until
  // release. False when the press is no path's.
  function pressPath(e: ReactPointerEvent, t: MaskTool, px: number, py: number, down: { x: number; y: number }): boolean {
    const room = roomForPathPoint(masks);
    if (selectedMask && selectedComp && selectedPath) {
      const at = { kind: "path-point" as const, maskId: selectedMask.id, compId: selectedComp.id, downSrc: down };
      const screen = pathOnScreen();
      const hit = pointAt(screen, px, py, HIT);
      if (hit >= 0 && e.altKey) {
        if (selectedPath.points.length > 1) updateComponent(at.maskId, at.compId, { path: withoutPoint(selectedPath, hit) });
        else removeComponent(at.maskId, at.compId);
        void store().commitEdit("Delete Path Point");
        return true;
      }
      if (hit >= 0 && closesAt(selectedPath, hit)) {
        updateComponent(at.maskId, at.compId, { path: { ...selectedPath, closed: true } });
        void store().commitEdit("Close Path");
        return true;
      }
      if (hit >= 0) {
        dragRef.current = { ...at, point: hit, commitLabel: "Move Path Point" };
        return true;
      }
      const edge = selectedPath.closed ? edgeAt(screen, px, py, HIT) : -1;
      if (edge >= 0 || (!selectedPath.closed && maskToolType === "path")) {
        if (!room) return true;
        const index = edge >= 0 ? edge : selectedPath.points.length;
        updateComponent(at.maskId, at.compId, { path: withPointAt(selectedPath, index, down) });
        dragRef.current = { ...at, point: index, commitLabel: "Add Path Point" };
        return true;
      }
    }
    if (maskToolType !== "path") return false;
    if (!room) return true;
    const comp: MaskComponent = {
      id: genId("comp"),
      kind: "path",
      mode: t.maskCompMode,
      invert: false,
      path: { points: [down], feather: PATH_FEATHER, closed: false },
    };
    const target = resolveTarget(t);
    let maskId = target;
    if (target === "new") maskId = newMaskWith(comp);
    else addComponent(target, comp);
    setMaskTool({ maskAddTarget: "current" });
    dragRef.current = { kind: "path-point", maskId, compId: comp.id, downSrc: down, point: 0, commitLabel: "Add Path Point" };
    return true;
  }

  // A click with an extension's kind armed: its point goes to the selected
  // component of that kind, or starts a component (in a new mask, or the
  // selected one). A click off the photo, or a kind not registered, does nothing.
  function placePoint(kind: RegisteredMaskComponentKind, down: { x: number; y: number }, e: ReactPointerEvent, t: MaskTool) {
    if (down.x < 0 || down.x > 1 || down.y < 0 || down.y > 1) return;
    const point = { u: down.x, v: down.y, alt: e.altKey, shift: e.shiftKey };
    const commitLabel = kind.commitLabel ?? kind.label;
    const target = resolveTarget(t);
    const extending = target !== "new" && selectedMask?.id === target && selectedComp?.extension?.type === kind.type;
    if (extending && selectedMask && selectedComp?.extension) {
      const values = kind.onPoint?.(selectedComp.extension.values, point);
      if (!values) return;
      updateComponent(selectedMask.id, selectedComp.id, { extension: { type: kind.type, values } });
      dragRef.current = { kind: "extension", maskId: selectedMask.id, compId: selectedComp.id, downSrc: down, commitLabel };
      return;
    }
    const values = kind.onPoint?.(kind.create(), point) ?? kind.create();
    const added = addExtensionComponent(target, { type: kind.type, values }, kind.label, target === "new" ? "add" : t.maskCompMode);
    if (!added) return;
    setMaskTool({ maskAddTarget: "current" });
    dragRef.current = { kind: "extension", maskId: added.maskId, compId: added.compId, downSrc: down, commitLabel };
  }

  const onPointerDown = (e: ReactPointerEvent) => {
    const t = maskTool();
    if (e.button !== 0 || t.activeTool !== "mask") return;
    const { x: px, y: py } = frameXY(e);
    e.currentTarget.setPointerCapture(e.pointerId);
    const down = toSource(px, py);

    // Colour-range eyedropper: probe the scene-linear colour under the cursor
    // into the selected colour-range component, then stop picking and let go
    // of the canvas, which Pick held with nothing to draw.
    if (t.maskColorPicking && selectedMask && selectedComp?.kind === "colorRange") {
      setMaskTool({ maskColorPicking: false, activeTool: "none" });
      void pickColour(selectedMask.id, selectedComp.id, px, py);
      return;
    }

    if (pressPath(e, t, px, py, down)) return;

    // Editing an existing component's handle wins.
    const handle = hitSelectedComponent(px, py);
    if (handle && selectedMask && selectedComp) {
      dragRef.current = { kind: handle, maskId: selectedMask.id, compId: selectedComp.id, downSrc: down };
      return;
    }

    // An extension's kind takes a click rather than a drag.
    if (maskToolType !== "brush" && maskToolType !== "radial" && maskToolType !== "linear") {
      const kind = kinds.find((k) => k.type === maskToolType);
      if (kind) placePoint(kind, down, e, t);
      return;
    }

    // Otherwise create a new component of the armed tool type.
    const mode = t.maskCompMode;
    if (maskToolType === "brush") {
      const target = resolveTarget(t);
      let maskId: string;
      let compId: string;
      // Extend the *selected* brush component (same mode) so further strokes
      // build on the brush you're working on. Picking Brush from "+ Add
      // Component" deselects first, so painting then starts a separate brush
      // component — this is what lets a mask hold more than one brush.
      const mask = target === "new" ? null : masks.find((m) => m.id === target);
      const sel = mask?.components.find((c) => c.id === t.selectedComponentId) ?? null;
      const existing = sel && sel.kind === "brush" && sel.mode === mode ? sel : null;
      if (existing && mask) {
        maskId = mask.id;
        compId = existing.id;
        setMaskTool({ selectedMaskId: maskId, selectedComponentId: compId });
      } else {
        compId = genId("comp");
        const comp: MaskComponent = { id: compId, kind: "brush", mode, invert: false, brush: { dabs: [], feather: t.brushFeather } };
        if (target === "new") maskId = newMaskWith(comp);
        else {
          maskId = target;
          addComponent(maskId, comp);
        }
        setMaskTool({ maskAddTarget: "current" });
      }
      // A Shift+click's press is only a tap, so its line keeps the brush's settings.
      const from = e.shiftKey ? lastBrushPt.current : null;
      const dab = brushDab(t, down, e.altKey, from ? undefined : e);
      const drag: DragState = { kind: "brush", maskId, compId, downSrc: down, lastDab: dab };
      if (t.brushEdge) drag.edge = new EdgeStroke((d) => addBrushDab(maskId, compId, d), t.brushEdgeSensitivity);
      // Shift+click: straight line of dabs from the previous brush point.
      if (from) {
        const dist = Math.hypot((down.x - from.x) * imageAspect, down.y - from.y);
        const steps = Math.max(1, Math.ceil(dist / (t.brushSize * 0.25)));
        for (let i = 1; i <= steps; i++) {
          const f = i / steps;
          paintDab(drag, {
            ...dab,
            x: from.x + (down.x - from.x) * f,
            y: from.y + (down.y - from.y) * f,
            strokeStart: i === 1 || undefined,
          });
        }
      } else {
        paintDab(drag, { ...dab, strokeStart: true });
      }
      lastBrushPt.current = down;
      dragRef.current = drag;
      setPainting(true);
      return;
    }

    // Radial / linear: create a zero-size component and drag it out.
    const target = resolveTarget(t);
    const compId = genId("comp");
    const comp: MaskComponent =
      maskToolType === "radial"
        ? { id: compId, kind: "radial", mode, invert: false, radial: { cx: down.x, cy: down.y, rx: 0.001, ry: 0.001, feather: 0.5, angle: 0 } }
        : { id: compId, kind: "linear", mode, invert: false, linear: { x0: down.x, y0: down.y, x1: down.x, y1: down.y } };
    let maskId: string;
    if (target === "new") maskId = newMaskWith(comp);
    else {
      maskId = target;
      addComponent(maskId, comp);
    }
    setMaskTool({ maskAddTarget: "current" });
    dragRef.current = {
      kind: maskToolType === "radial" ? "create-radial" : "create-linear",
      maskId,
      compId,
      downSrc: down,
      fromCenter: e.altKey,
    };
  };

  const onPointerMove = (e: ReactPointerEvent) => {
    const { x: px, y: py } = frameXY(e);
    pointer.set({ at: { x: px, y: py, alt: e.altKey } });
    const d = dragRef.current;
    if (!d) {
      // Hover feedback on the selected component's handles.
      if (activeTool === "mask") {
        setHovered(hitSelectedComponent(px, py));
        const point = pointAt(pathOnScreen(), px, py, HIT);
        setHoveredPoint(point >= 0 ? point : null);
      }
      return;
    }
    const cur = toSource(px, py);
    const shift = e.shiftKey;
    const c = findComponent(d.maskId, d.compId);
    switch (d.kind) {
      case "create-radial": {
        let cx: number, cy: number, rx: number, ry: number;
        if (d.fromCenter) {
          cx = d.downSrc.x;
          cy = d.downSrc.y;
          rx = Math.max(0.001, Math.abs(cur.x - d.downSrc.x));
          ry = Math.max(0.001, Math.abs(cur.y - d.downSrc.y));
        } else {
          cx = (d.downSrc.x + cur.x) / 2;
          cy = (d.downSrc.y + cur.y) / 2;
          rx = Math.max(0.001, Math.abs(cur.x - d.downSrc.x) / 2);
          ry = Math.max(0.001, Math.abs(cur.y - d.downSrc.y) / 2);
        }
        if (shift) {
          // Constrain to a circle (equal radii in screen-proportional space).
          const r = Math.max(rx * imageAspect, ry);
          rx = r / imageAspect;
          ry = r;
        }
        updateComponent(d.maskId, d.compId, { radial: { cx, cy, rx, ry, feather: 0.5, angle: 0 } });
        break;
      }
      case "create-linear": {
        const end = shift ? snapLinear(d.downSrc, cur, imageAspect) : cur;
        updateComponent(d.maskId, d.compId, { linear: { x0: d.downSrc.x, y0: d.downSrc.y, x1: end.x, y1: end.y } });
        break;
      }
      case "radial-move": {
        if (c?.radial) updateComponent(d.maskId, d.compId, { radial: { ...c.radial, cx: cur.x, cy: cur.y } });
        break;
      }
      case "radial-e":
      case "radial-w":
      case "radial-n":
      case "radial-s": {
        if (!c?.radial) break;
        const rr = c.radial;
        const qx = (cur.x - rr.cx) * imageAspect;
        const qy = cur.y - rr.cy;
        const ca = Math.cos(-rr.angle);
        const sa = Math.sin(-rr.angle);
        const lx = ca * qx - sa * qy; // local x (aspect-scaled), along rx axis
        const ly = sa * qx + ca * qy; // local y, along ry axis
        const ra = rr.angle;
        const horiz = d.kind === "radial-e" || d.kind === "radial-w";
        // The dragged edge's new local position along its axis, plus the
        // current radius (in the same local q-space) for that axis.
        const local = horiz ? lx : ly;
        const oldR = horiz ? rr.rx * imageAspect : rr.ry;
        const sign = d.kind === "radial-e" || d.kind === "radial-s" ? 1 : -1;
        let newR: number;
        let cx = rr.cx;
        let cy = rr.cy;
        if (e.altKey) {
          // Resize symmetrically about the centre.
          newR = Math.abs(local);
        } else {
          // Anchor the opposite edge; the centre slides along the axis.
          const anchor = -sign * oldR;
          newR = Math.abs(local - anchor) / 2;
          const cLocal = (local + anchor) / 2;
          // Rotate the local offset (along this axis) back into source-UV.
          const oqx = horiz ? Math.cos(ra) * cLocal : -Math.sin(ra) * cLocal;
          const oqy = horiz ? Math.sin(ra) * cLocal : Math.cos(ra) * cLocal;
          cx = rr.cx + oqx / imageAspect;
          cy = rr.cy + oqy;
        }
        let rx = rr.rx;
        let ry = rr.ry;
        if (horiz) rx = Math.max(0.002, newR / imageAspect);
        else ry = Math.max(0.002, newR);
        if (shift) {
          // Preserve aspect ratio: scale the other axis by the same factor.
          if (horiz && rr.rx > 1e-4) ry = Math.max(0.002, rr.ry * (rx / rr.rx));
          else if (!horiz && rr.ry > 1e-4) rx = Math.max(0.002, rr.rx * (ry / rr.ry));
        }
        updateComponent(d.maskId, d.compId, { radial: { ...rr, rx, ry, cx, cy } });
        break;
      }
      case "radial-rotate": {
        if (!c?.radial) break;
        const qx = (cur.x - c.radial.cx) * imageAspect;
        const qy = cur.y - c.radial.cy;
        let angle = Math.atan2(qy, qx) + Math.PI / 2;
        if (shift) angle = Math.round(angle / SNAP) * SNAP;
        updateComponent(d.maskId, d.compId, { radial: { ...c.radial, angle } });
        break;
      }
      case "linear-p0": {
        if (!c?.linear) break;
        const p = shift ? snapLinear({ x: c.linear.x1, y: c.linear.y1 }, cur, imageAspect) : cur;
        updateComponent(d.maskId, d.compId, { linear: { ...c.linear, x0: p.x, y0: p.y } });
        break;
      }
      case "linear-p1": {
        if (!c?.linear) break;
        const p = shift ? snapLinear({ x: c.linear.x0, y: c.linear.y0 }, cur, imageAspect) : cur;
        updateComponent(d.maskId, d.compId, { linear: { ...c.linear, x1: p.x, y1: p.y } });
        break;
      }
      case "path-point": {
        if (c?.path && d.point !== undefined) updateComponent(d.maskId, d.compId, { path: movePoint(c.path, d.point, cur) });
        break;
      }
      case "brush": {
        if (!d.lastDab) break;
        for (const dab of api.develop.brush.strokeDabs(e, d.lastDab, brushDab(maskTool(), cur, e.altKey, e), imageAspect)) {
          paintDab(d, dab);
          d.lastDab = dab;
          lastBrushPt.current = dab;
        }
        break;
      }
    }
  };

  const onPointerUp = () => {
    const d = dragRef.current;
    dragRef.current = null;
    setPainting(false);
    if (!d) return;
    // A bare click (no real drag) on empty canvas: drop the stray zero-size
    // component and deselect, so clicking away dismisses the mask and its
    // coverage.
    const c = findComponent(d.maskId, d.compId);
    const stray =
      (d.kind === "create-radial" && c?.radial && (c.radial.rx < 0.01 || c.radial.ry < 0.01)) ||
      (d.kind === "create-linear" && c?.linear && Math.hypot(c.linear.x1 - c.linear.x0, c.linear.y1 - c.linear.y0) < 0.01);
    if (stray) {
      removeComponent(d.maskId, d.compId);
      setMaskTool({ selectedMaskId: null, selectedComponentId: null });
      return;
    }
    const commit = () => void store().commitEdit(d.commitLabel ?? "Mask");
    if (d.edge) d.edge.end(commit);
    else commit();
  };

  const Outlines = memoOutlines();
  // The Adjust tab keeps the photo clear of the tint but for the stroke being
  // painted; a brush mask shown as an outline has BrushOutline follow it.
  const outlined = look === "outline" && selectedMask !== null && isBrushMask(selectedMask);
  const live = !outlined && (painting || tool.maskTab === "coverage") ? liveBrush(masks, tool) : null;
  const { BrushMaskTint } = api.develop;

  return (
    <div
      data-mask-canvas=""
      style={{
        position: "absolute",
        inset: 0,
        // Held with no tool on, a click does nothing, so no zoom magnifier.
        cursor: api.cursors.resolve(activeTool !== "mask" ? "default" : maskColorPicking ? "pick" : "crosshair"),
        touchAction: "none",
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerLeave={() => pointer.set({ at: null })}
    >
      {/* The brush's painted area, as each dab lands. */}
      {live && <BrushMaskTint dabs={live.dabs} />}
      <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}>
        {/* Mask components — only while the mask tool is armed. */}
        {activeTool === "mask" && (
          <Outlines
            masks={masks}
            selectedMaskId={selectedMaskId}
            selectedComponentId={selectedComponentId}
            hovered={hovered}
            rect={rect}
            crop={crop}
            forward={forward}
            imageAspect={imageAspect}
            kinds={kinds}
            hoveredPoint={hoveredPoint}
          />
        )}
      </svg>
      <ToolCursors pointer={pointer} pathEnd={activeTool === "mask" && selectedPath && !selectedPath.closed ? pathOnScreen().at(-1) : undefined} />
    </div>
  );
}

interface MaskOutlinesProps {
  masks: Mask[];
  selectedMaskId: string | null;
  selectedComponentId: string | null;
  hovered: HandleId | null;
  rect: Rect;
  crop: CropRect;
  forward: Mat3;
  imageAspect: number;
  kinds: readonly RegisteredMaskComponentKind[];
  /** The selected path's point under the pointer. */
  hoveredPoint: number | null;
}

function MaskOutlines({ masks, selectedMaskId, selectedComponentId, hovered, rect, crop, forward, imageAspect, kinds, hoveredPoint }: MaskOutlinesProps) {
  const { toScreen, radialHandle, rotatedEllipsePoints } = maskView(rect, crop, forward, imageAspect);
  const { HandleDot, HandleLine, HandleShape } = api.develop;
  return (
    <>
      {masks.flatMap((m) =>
        m.components.map((c) => {
          const selComp = c.id === selectedComponentId && m.id === selectedMaskId;
          const sub = c.mode === "subtract";
          const key = m.id + ":" + c.id;
          if (c.kind === "radial" && c.radial) {
            const radial = c.radial;
            const ctr = radialHandle(radial, "center");
            const rot = radialHandle(radial, "rotate");
            const hot = (h: HandleId) => hovered === h && selComp;
            const sizeHandles = [["radial-e", "e"], ["radial-w", "w"], ["radial-n", "n"], ["radial-s", "s"]] as const;
            return (
              <g key={key}>
                <HandleShape points={rotatedEllipsePoints(radial)} closed dashed={sub} selected={selComp} />
                {selComp && <HandleLine from={ctr} to={rot} />}
                {selComp && <HandleDot at={ctr} hot={hot("radial-move")} selected />}
                {selComp &&
                  sizeHandles.map(([id, w]) => <HandleDot key={id} at={radialHandle(radial, w)} hot={hot(id)} selected />)}
                {selComp && <HandleDot at={rot} hot={hot("radial-rotate")} selected />}
              </g>
            );
          }
          if (c.kind === "linear" && c.linear) {
            const p0 = toScreen(c.linear.x0, c.linear.y0);
            const p1 = toScreen(c.linear.x1, c.linear.y1);
            const dx = p1.x - p0.x;
            const dy = p1.y - p0.y;
            const len = Math.hypot(dx, dy) || 1;
            const nx = (-dy / len) * 400;
            const ny = (dx / len) * 400;
            return (
              <g key={key}>
                <HandleLine from={p0} to={p1} dashed={sub} selected={selComp} />
                <HandleLine from={{ x: p0.x - nx, y: p0.y - ny }} to={{ x: p0.x + nx, y: p0.y + ny }} dashed selected={selComp} />
                <HandleLine from={{ x: p1.x - nx, y: p1.y - ny }} to={{ x: p1.x + nx, y: p1.y + ny }} dashed={sub} selected={selComp} />
                {selComp && <HandleDot at={p0} hot={hovered === "linear-p0"} selected />}
                {selComp && <HandleDot at={p1} hot={hovered === "linear-p1"} selected />}
              </g>
            );
          }
          if (c.kind === "path" && c.path) {
            const points = c.path.points.map((p) => toScreen(p.x, p.y));
            return (
              <g key={key}>
                <HandleShape points={points} closed={c.path.closed} dashed={sub} selected={selComp} />
                {selComp && points.map((p, i) => <HandleDot key={i} data-path-point="" at={p} hot={hoveredPoint === i} selected />)}
              </g>
            );
          }
          if (c.kind === "extension" && c.extension && selComp) {
            const { type, values } = c.extension;
            const markers = kinds.find((k) => k.type === type)?.markers?.(values) ?? [];
            return (
              <g key={key}>
                {markers.map((p, i) => {
                  const at = toScreen(p.u, p.v);
                  return (
                    <HandleDot
                      key={i}
                      data-marker=""
                      at={{ x: Number(at.x.toFixed(1)), y: Number(at.y.toFixed(1)) }}
                      glyph={p.subtract ? "remove" : undefined}
                      selected
                    />
                  );
                })}
              </g>
            );
          }
          return null;
        }),
      )}
    </>
  );
}

let MemoOutlines: ComponentType<MaskOutlinesProps> | null = null;

// Memoised: a redraw of the canvas that changes nothing it shows (the brush
// settings, the list's hover) leaves the outlines alone. Made on first use,
// with the React the host injects.
const memoOutlines = () => (MemoOutlines ??= React.memo(MaskOutlines));

// Re-renders on every pointer move, so it holds only what follows the pointer:
// the brush's ring, or the line from an open path's last point (`pathEnd`) to
// where the next would go.
function ToolCursors({ pointer, pathEnd }: { pointer: PointerStore; pathEnd?: { x: number; y: number } }) {
  const { at } = React.useSyncExternalStore(pointer.subscribe, pointer.get);
  const { activeTool, maskToolType, brushErase, maskCompMode, brushSize, brushFeather, brushPreview } = useMaskTool();
  if (pathEnd && at) {
    const { HandleLine } = api.develop;
    return (
      <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}>
        <HandleLine data-path-next="" from={pathEnd} to={{ x: at.x, y: at.y }} dashed />
      </svg>
    );
  }
  if (activeTool !== "mask" || maskToolType !== "brush") return null;
  const { BrushCursor } = api.develop;
  return (
    <>
      {at && (
        <BrushCursor
          at={{ x: at.x, y: at.y }}
          size={brushSize}
          feather={brushFeather}
          erase={at.alt || brushErase || maskCompMode === "subtract"}
        />
      )}
      {/* The reference while a brush slider is dragged. */}
      {brushPreview && <BrushCursor at="centre" size={brushSize} feather={brushFeather} />}
    </>
  );
}

// Whether the tool takes `action` now; with `run`, take it. The brush keys
// set the brush only while a tool is on, and size only the armed brush.
// Delete removes the selected component, and the mask with its last one; an
// armed tool, or a selected mask, takes it with no component selected too, so
// it never reaches core's photo removal.
function takeAction(action: string, run: boolean): boolean {
  const t = maskTool();
  const armed = t.activeTool === "mask";
  if (action === "mask.delete") {
    if (!t.selectedMaskId || !t.selectedComponentId) return armed || !!t.selectedMaskId;
    if (run) {
      removeComponent(t.selectedMaskId, t.selectedComponentId);
      void api.stores.useDevelopStore.getState().commitEdit("Delete Component");
    }
    return true;
  }
  const step = api.develop.brush.step(action, {
    size: t.brushSize,
    feather: t.brushFeather,
    opacity: t.brushOpacity,
    flow: t.brushFlow,
  });
  if (!step || !armed) return false;
  if (step.key === "size" && t.maskToolType !== "brush") return false;
  if (run) {
    const patch: Partial<MaskTool> = {};
    patch[BRUSH_KEYS[step.key]] = step.value;
    setMaskTool(patch);
  }
  return true;
}

/** Delete for the selected component with no tool on, through core's action
 *  claim, so the canvas stays free to pan and zoom: it wants Delete while a
 *  mask is selected, and the brush keys only while a brush is armed, when the
 *  held tool takes them first. */
export const MASK_CLAIM: ActionClaim = {
  wants: (action) => takeAction(action, false),
  onAction: (action) => takeAction(action, true),
};

/** The tool held while a mask tool is armed. Develop's brush shortcuts set the
 *  brush, Delete removes the selected component, and Escape leaves the tool
 *  and drops the selection. */
export const MASK_TOOL: CanvasTool = {
  overlay: MaskCanvas,
  zoomable: true,
  onEscape: leaveMaskTool,
  onAction: (action) => takeAction(action, true),
  wants: (action) => takeAction(action, false),
};
