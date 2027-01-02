// A stand-in Safelight API over real React and zustand. The develop store holds
// the crop, straighten, transform, masks and process version the way core's
// does, patches and seeds masks as core's mask actions do, and records every
// write; the canvas tool is kept as core would keep it, one owner at a time.
// Core's Panel draws its children, MaskScope hands its mask id to what it
// draws, and core's Slider is a stub that keeps the props it was last
// rendered with, so a test can drive it the way the real one would. The mask
// colour probe answers with a colour the test sets, at once or when released.
// The official brush hands out the defaults the test asks for, steps without
// holding to a range (core's own tests cover that) and records what it was
// asked; its ring is a stub that keeps the props of each one drawn. Extension
// mask component kinds are held in a list the test sets; maskRasterChannels
// places extension components in order, four to a photo as core does. Core's
// list row names its eye and ✕ as ListRow does and opens a name field on a
// double-click.

import * as React from "react";
import { create } from "zustand";
import type {
  ActionClaim,
  AppStore,
  BrushControlsProps,
  BrushCursorProps,
  BrushMaskTintProps,
  BrushDab,
  BrushEdge,
  BrushSettings,
  CanvasTool,
  ContextMenuItem,
  ContextMenuProps,
  DevelopOverlayState,
  DevelopParams,
  DevelopState,
  EdgeFrame,
  FloatFrame,
  HSLAdjustments,
  HandleDotProps,
  HandleLineProps,
  HandleShapeProps,
  ListProps,
  ListRowProps,
  Mask,
  MaskAdjustments,
  MaskPanelEntry,
  PanelContribution,
  PanelProps,
  PanelSwitchProps,
  ProcessingStageContribution,
  RegisteredMaskComponentKind,
  SettingsContribution,
  SlotContribution,
  SafelightAPI,
  SliderProps,
  StageDeriveContext,
  StylesheetContribution,
  ToneCurves,
  UITokens,
} from "../../src/safelight";
import { DEFAULT_CROP, DEFAULT_TRANSFORM } from "../../src/defaults";
import { HSL_CHANNELS, defaultMaskAdjustments } from "../../src/masks";

export type DevelopCall =
  | { setParam: keyof DevelopParams; value: unknown }
  | { commitEdit: string }
  | { resetParams: (keyof DevelopParams)[]; label: string };

export type Rgb = readonly [number, number, number];

type FakeTokens = Pick<
  UITokens,
  | "accent"
  | "surface0"
  | "surface2"
  | "surface3"
  | "borderSubtle"
  | "textPrimary"
  | "textSecondary"
  | "textMuted"
  | "sliderFill"
  | "labelRed"
  | "labelYellow"
  | "labelBlue"
  | "rowSelected"
>;

export const TOKENS: FakeTokens = {
  accent: "var(--color-accent)",
  surface0: "var(--color-surface-0)",
  surface2: "var(--color-surface-2)",
  surface3: "var(--color-surface-3)",
  borderSubtle: "var(--color-border-subtle)",
  textPrimary: "var(--color-text-primary)",
  textSecondary: "var(--color-text-secondary)",
  textMuted: "var(--color-text-muted)",
  sliderFill: "var(--color-slider-fill)",
  labelRed: "var(--color-label-red)",
  labelYellow: "var(--color-label-yellow)",
  labelBlue: "var(--color-label-blue)",
  rowSelected: "var(--sl-row-selected)",
};

/** The process version the fake core calls current. */
export const CURRENT_PROCESS_VERSION = 3;

/** Core's name for the step Update processing adds, as api.develop.labels gives it. */
export const UPDATE_PROCESSING = "Update processing";

// Masking reads only these of core's params, so the rest stay out of the fake.
export const PARAMS = {
  crop: { ...DEFAULT_CROP },
  straighten: 0,
  transform: { ...DEFAULT_TRANSFORM },
  masks: [],
  processVersion: 3,
} as unknown as DevelopParams;

/** What a stage's derive is handed beside the params: settings at their fallbacks. */
export const DERIVE_CTX: StageDeriveContext = { settings: (_key, fallback) => fallback };

/** A menu item as core's ContextMenu takes it since 3.2.8; the published
 *  ContextMenuItem leaves out its icon and tooltip. */
export type MenuItem = ContextMenuItem & { icon?: React.ReactNode; title?: string };
export type MenuEntry = MenuItem | "separator";
type SeenMenu = Omit<ContextMenuProps, "items"> & { items: MenuEntry[] };

export function defaultHSL(): HSLAdjustments {
  const zero = () => Object.fromEntries(HSL_CHANNELS.map((ch) => [ch, 0])) as HSLAdjustments["hue"];
  return { hue: zero(), saturation: zero(), luminance: zero() };
}

export function defaultToneCurves(): ToneCurves {
  const line = () => [{ x: 0, y: 0 }, { x: 1, y: 1 }];
  return { rgb: line(), red: line(), green: line(), blue: line() };
}

/** The official brush's defaults as core hands them out. */
export const BRUSH_DEFAULTS: Readonly<BrushSettings> = Object.freeze({ size: 0.08, feather: 0.5, opacity: 1, flow: 1 });

const BRUSH_STEPS: Record<string, { key: keyof BrushSettings; by: number }> = {
  "brush.smaller": { key: "size", by: -0.01 },
  "brush.larger": { key: "size", by: 0.01 },
  "brush.featherDown": { key: "feather", by: -0.05 },
  "brush.featherUp": { key: "feather", by: 0.05 },
  "brush.opacityDown": { key: "opacity", by: -0.1 },
  "brush.opacityUp": { key: "opacity", by: 0.1 },
  "brush.flowDown": { key: "flow", by: -0.1 },
  "brush.flowUp": { key: "flow", by: 0.1 },
};

type PointerPress = Pick<PointerEvent, "pointerType" | "pressure">;

/** A stand-in for core's: a pen's pressure scales every setting the tool hands over. */
function withPressure<S extends Partial<BrushSettings>>(settings: S, e: PointerPress): S {
  if (e.pointerType !== "pen") return settings;
  return Object.fromEntries(Object.entries(settings).map(([key, v]) => [key, (v as number) * e.pressure])) as S;
}

/** A stand-in for core's: a mouse's dab once it is a quarter radius away; for
 *  a pen, one halfway and one at the end, or the end alone when it only
 *  presses harder. */
function strokeDabs<D extends BrushDab>(e: PointerPress, last: BrushDab, dab: D, aspect: number, spacing = 0.25): D[] {
  const away = Math.hypot((dab.x - last.x) * aspect, dab.y - last.y) >= dab.radius * spacing;
  if (e.pointerType !== "pen") return away ? [dab] : [];
  const half = { ...dab, x: (last.x + dab.x) / 2, y: (last.y + dab.y) / 2, radius: (last.radius + dab.radius) / 2 };
  return away ? [half, dab] : dab.radius > last.radius ? [dab] : [];
}

export interface BrushStepAsked {
  action: string;
  brush: Partial<BrushSettings>;
}

/** A stencil the official edge-aware brush was asked for. */
export interface EdgeStencilAsked {
  frame: EdgeFrame;
  dab: Pick<BrushDab, "x" | "y" | "radius">;
  sensitivity: number;
}

const ADJ_KEYS = new Set(Object.keys(defaultMaskAdjustments()));

/** The mask id a MaskScope hands to what it draws. */
export const ScopedMask = React.createContext<string | null>(null);

export type FakeDevelopState = Pick<
  DevelopState,
  | "params"
  | "photoId"
  | "bypassedPanels"
  | "setParam"
  | "commitEdit"
  | "resetParams"
  | "updateMask"
  | "updateMaskAdj"
  | "seedMaskPanelValues"
  | "clearMaskPanelValues"
>;

export type FakeOverlay = Pick<DevelopOverlayState, "rect" | "region" | "imageAspect">;

type Develop = SafelightAPI["develop"];

/** The members of SafelightAPI this fake implements, typed against the real thing. */
type FakeMembers = Pick<
  SafelightAPI,
  "version" | "extensionId" | "react" | "registerPanel" | "registerProcessingStage" | "registerStylesheet" | "registerSlot" | "registerSettings" | "settings" | "i18n"
> & {
  components: Pick<SafelightAPI["components"], "Panel" | "Slider" | "MaskScope" | "ContextMenu" | "PickerIcon" | "PanelSwitchButton" | "PanelSwitchBody">;
  stores: { useDevelopStore: AppStore<FakeDevelopState> };
  develop: Pick<
    Develop,
    | "setCanvasTool"
    | "setActionClaim"
    | "useCanvasToolHeld"
    | "probeMaskColour"
    | "showMaskCoverage"
    | "useMaskPanels"
    | "usePanelSwitch"
    | "useOlderProcessing"
    | "BrushCursor"
    | "HandleDot"
    | "HandleLine"
    | "HandleShape"
    | "BrushMaskTint"
    | "BrushControls"
    | "framePoint"
    | "labels"
    | "captureFloatFrame"
    | "maskInputKey"
  > &
    Partial<Pick<Develop, "useMaskComponentKinds" | "maskRasterChannels" | "prewarmStages">> & {
      useDevelopOverlay: () => FakeOverlay;
      brush: Pick<Develop["brush"], "defaults" | "actions" | "step" | "edgeDefaults" | "edgeStencil" | "withPressure" | "strokeDabs">;
    };
  extensions?: Pick<SafelightAPI["extensions"], "useSettled">;
  accessibility: Pick<SafelightAPI["accessibility"], "useKeyboardCanvasEditing">;
  cursors: Pick<SafelightAPI["cursors"], "resolve">;
  ui: Pick<
    SafelightAPI["ui"],
    "Button" | "SegmentedControl" | "TextInput" | "NumberInput" | "Toggle" | "Field" | "Section" | "Card" | "Stack" | "Row" | "List" | "ListRow"
  > & { tokens: FakeTokens };
};

export interface Rig {
  api: SafelightAPI;
  develop: AppStore<FakeDevelopState>;
  overlay: AppStore<FakeOverlay>;
  calls: DevelopCall[];
  panels: PanelContribution[];
  stages: ProcessingStageContribution[];
  stylesheets: StylesheetContribution[];
  slots: SlotContribution[];
  settingsSections: SettingsContribution[];
  /** A setting changes, as Preferences would change it. */
  setSetting(key: string, value: unknown): void;
  /** Each mask core was asked to tint, in order. */
  coverage: (string | null)[];
  /** Each point the colour probe was asked for. */
  probes: { u: number; v: number }[];
  /** How many times the extension hinted its stages are about to be needed. */
  prewarms(): number;
  /** The canvas tool this extension holds, or null. */
  held(): CanvasTool | null;
  /** Another extension takes the canvas. */
  takeCanvas(): void;
  /** The action claim this extension set, or null. */
  claim(): ActionClaim | null;
  setMaskPanels(entries: MaskPanelEntry[]): void;
  /** What core's usePanelSwitch gives for each panel with its own switch. */
  setPanelSwitches(switches: Record<string, PanelSwitchProps>): void;
  setKeyboardEditing(on: boolean): void;
  /** What the probe answers with. */
  setProbeColour(rgb: Rgb | null): void;
  /** Hold the probe's answers until release(). */
  holdProbes(): void;
  release(): void;
  /** The latest props of each slider drawn in `root`, in document order. */
  sliders(root: ParentNode): SliderProps[];
  /** Each brush step the extension asked core for. */
  brushSteps: BrushStepAsked[];
  /** The props of each official brush ring drawn now that draws something. */
  brushCursors(): BrushCursorProps[];
  /** The props of each official brush tint drawn now. */
  brushTints(): BrushMaskTintProps[];
  /** How many times the official brush controls were drawn. */
  brushControlsDrawn(): number;
  /** Each stencil the official edge-aware brush was asked for. */
  edgeStencils: EdgeStencilAsked[];
  /** What edgeStencil answers with: a stencil, or undefined for a disc that matches throughout. */
  setEdgeAnswer(edge: string | undefined): void;
  /** Each mask frame captured, with the mask input key it was made from. */
  maskFrames: FloatFrame[];
  /** The photo's mask input key, as maskInputKey answers it. */
  setMaskInputKey(key: string): void;
  /** Hold the mask frames being captured until releaseFrames(). */
  holdFrames(): void;
  releaseFrames(): void;
  /** Interface scale as framePoint applies it. */
  setFrameZoom(zoom: number): void;
  /** The props of the core menu open now, or null. */
  menu(): SeenMenu | null;
  /** The mask component kinds extensions have registered, as the hook gives them. */
  setKinds(kinds: readonly RegisteredMaskComponentKind[]): void;
  /** Whether the installed extensions have finished starting (true to begin with). */
  setSettled(on: boolean): void;
  /** Every key the extension asked api.i18n for, in any language. */
  asked: Set<string>;
}

/** Fills `{name}` placeholders the way core does; plural forms aren't needed here. */
const fill = (text: string, values?: Readonly<Record<string, string | number>>): string =>
  text.replace(/\{(\w+)\}/g, (token, name: string) => (values?.[name] === undefined ? token : String(values[name])));

function List({ children, ariaLabel, onBackgroundClick }: ListProps) {
  return React.createElement(
    "ol",
    {
      "data-kit": "list",
      "aria-label": ariaLabel,
      onClick: (e: React.MouseEvent<HTMLOListElement>) => {
        if (e.target === e.currentTarget) onBackgroundClick?.();
      },
    },
    children,
  );
}

function RenameField({ initial, onDone }: { initial: string; onDone: (name: string | null) => void }) {
  const [name, setName] = React.useState(initial);
  const done = React.useRef(false);
  const finish = (next: string | null) => {
    if (done.current) return;
    done.current = true;
    onDone(next);
  };
  return React.createElement("input", {
    autoFocus: true,
    value: name,
    "aria-label": "Name",
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setName(e.target.value),
    onBlur: () => finish(name),
    onKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter") finish(name);
      if (e.key === "Escape") finish(null);
    },
  });
}

function ListRow({
  label,
  detail,
  leading,
  selected,
  current,
  dimmed,
  visible = true,
  onToggleVisible,
  onRename,
  onRenamingChange,
  actions,
  onRemove,
  removeLabel,
  onDoubleClick,
  onKeyDown,
  onMouseEnter,
  onMouseLeave,
  ...rest
}: ListRowProps) {
  const [renaming, setRenamingState] = React.useState(false);
  const setRenaming = (next: boolean) => {
    setRenamingState(next);
    onRenamingChange?.(next);
  };
  const text = typeof label === "string" ? label : "";
  const eye = `${visible ? "Hide" : "Show"} ${text}`;
  const remove = removeLabel ?? `Remove ${text}`;
  const finish = (name: string | null) => {
    const trimmed = name?.trim();
    if (trimmed && trimmed !== text) onRename?.(trimmed);
    setRenaming(false);
  };
  return React.createElement(
    "li",
    { "data-kit": "list-row", "data-dimmed": dimmed ? "" : undefined, onMouseEnter, onMouseLeave },
    onToggleVisible &&
      React.createElement("button", { type: "button", "aria-label": eye, title: eye, onClick: onToggleVisible }, visible ? "◉" : "○"),
    renaming
      ? React.createElement(RenameField, { initial: text, onDone: finish })
      : React.createElement(
          "button",
          {
            type: "button",
            "aria-current": selected || current ? "true" : undefined,
            onDoubleClick: (e: React.MouseEvent<HTMLButtonElement>) => {
              onDoubleClick?.(e);
              if (onRename && !e.defaultPrevented) setRenaming(true);
            },
            onKeyDown: (e: React.KeyboardEvent<HTMLButtonElement>) => {
              onKeyDown?.(e);
              if (onRename && e.key === "F2" && !e.defaultPrevented) {
                e.preventDefault();
                setRenaming(true);
              }
            },
            ...rest,
          },
          leading,
          React.createElement("span", null, label),
          detail != null && React.createElement("span", { "data-detail": "" }, detail),
        ),
    actions?.map((a) =>
      React.createElement(
        "button",
        {
          key: a.label,
          type: "button",
          "aria-label": a.icon != null ? a.label : undefined,
          "aria-pressed": a.pressed,
          title: a.title ?? a.label,
          disabled: a.disabled,
          onClick: a.onClick,
        },
        a.icon ?? a.label,
      ),
    ),
    onRemove && React.createElement("button", { type: "button", "aria-label": remove, title: remove, onClick: onRemove }, "×"),
  );
}

export function fakeApi({
  params = {} as Partial<DevelopParams>,
  brushDefaults = BRUSH_DEFAULTS,
  kindsApi = true,
  settledApi = true,
  prewarmApi = true,
  updateProcessingLabel = UPDATE_PROCESSING,
  language = "en",
  messages = {} as Record<string, string>,
} = {}): Rig {
  const asked = new Set<string>();
  const t = (key: string, values?: Readonly<Record<string, string | number>>): string => {
    asked.add(key);
    return fill(messages[key] ?? key, values);
  };
  const calls: DevelopCall[] = [];
  const panels: PanelContribution[] = [];
  const stages: ProcessingStageContribution[] = [];
  const stylesheets: StylesheetContribution[] = [];
  const slots: SlotContribution[] = [];
  const settingsSections: SettingsContribution[] = [];
  const settingValues = new Map<string, unknown>();
  const settingListeners = new Set<(key: string, value: unknown) => void>();
  const setSetting = (key: string, value: unknown) => {
    settingValues.set(key, value);
    for (const cb of settingListeners) cb(key, value);
  };
  const coverage: (string | null)[] = [];
  const probes: { u: number; v: number }[] = [];
  let claim: ActionClaim | null = null;
  const canvas = create<{ held: { owner: "self" | "other"; tool: CanvasTool } | null }>(() => ({ held: null }));
  const maskPanels = create<{ entries: MaskPanelEntry[] }>(() => ({ entries: [] }));
  const panelSwitches = create<{ byPanel: Record<string, PanelSwitchProps> }>(() => ({ byPanel: {} }));
  const keyboard = create<{ on: boolean }>(() => ({ on: false }));
  const settled = create<{ on: boolean }>(() => ({ on: true }));
  const kinds = create<{ list: readonly RegisteredMaskComponentKind[] }>(() => ({ list: [] }));
  const sliderProps = new Map<number, SliderProps>();
  let nextSlider = 0;
  let probeColour: Rgb | null = [0.42, 0.18, 0.07];
  let holding = false;
  let prewarms = 0;
  let pending: (() => void)[] = [];
  const brushSteps: BrushStepAsked[] = [];
  const cursors = new Map<number, BrushCursorProps>();
  const tints = new Map<number, BrushMaskTintProps>();
  let nextCursor = 0;
  let frameZoom = 1;
  let openMenu: SeenMenu | null = null;
  const edgeStencils: EdgeStencilAsked[] = [];
  let edgeAnswer: string | undefined = "stencil";
  const maskFrames: FloatFrame[] = [];
  let maskInputKey = "input-1";
  let holdingFrames = false;
  let heldFrames: (() => void)[] = [];

  const develop = create<FakeDevelopState>()((set, get) => {
    const mapMask = (id: string, map: (m: Mask) => Mask) =>
      set((s) => ({ params: { ...s.params, masks: s.params.masks.map((m) => (m.id === id ? map(m) : m)) } }));
    const owned = (maskId: string, owns: readonly string[], seed: boolean) => {
      const adj: Partial<MaskAdjustments> = {};
      const patch: Partial<Mask> = {};
      const bag: Record<string, unknown> = {};
      for (const key of owns) {
        if (ADJ_KEYS.has(key)) adj[key as keyof MaskAdjustments] = 0;
        else if (key === "hsl") patch.hsl = seed ? defaultHSL() : undefined;
        else if (key === "toneCurve") patch.toneCurve = seed ? defaultToneCurves() : undefined;
        else bag[key] = seed ? 1 : undefined;
      }
      get().updateMaskAdj(maskId, adj);
      get().updateMask(maskId, patch);
      mapMask(maskId, (m) => {
        const next: Record<string, unknown> = { ...m.bag };
        for (const [key, value] of Object.entries(bag)) {
          if (value === undefined) delete next[key];
          else next[key] = value;
        }
        const { bag: _, ...rest } = m;
        return Object.keys(next).length > 0 ? { ...rest, bag: next } : rest;
      });
    };
    return {
      params: { ...PARAMS, ...params },
      photoId: "p",
      bypassedPanels: {},
      setParam: (key, value) => {
        calls.push({ setParam: key, value });
        set((s) => ({ params: { ...s.params, [key]: value } }));
      },
      commitEdit: async (label) => {
        calls.push({ commitEdit: label });
      },
      resetParams: async (keys, label) => {
        calls.push({ resetParams: keys, label });
        set({ params: { ...PARAMS } });
      },
      updateMask: (id, patch) =>
        mapMask(id, (m) => {
          const next: Record<string, unknown> = { ...m, ...patch };
          for (const [key, value] of Object.entries(patch)) if (value === undefined) delete next[key];
          return next as unknown as Mask;
        }),
      updateMaskAdj: (id, patch) => mapMask(id, (m) => ({ ...m, adj: { ...m.adj, ...patch } })),
      // An extension key's registered default stands as 1 here.
      seedMaskPanelValues: (maskId, owns) => owned(maskId, owns, true),
      clearMaskPanelValues: (maskId, owns) => owned(maskId, owns, false),
    };
  });
  const overlay = create<FakeOverlay>()(() => ({
    rect: { x: 0, y: 0, w: 1000, h: 1000 },
    region: null,
    imageAspect: 1,
  }));

  function Panel({ children, title }: PanelProps) {
    return React.createElement("section", { "aria-label": title }, children);
  }

  function Slider(props: SliderProps) {
    const id = React.useRef(nextSlider++).current;
    sliderProps.set(id, props);
    return React.createElement("div", { "data-slider": id }, `${props.label} ${props.value}`);
  }

  // Core's handles, drawn as plain marks that keep what they were given.
  const handleMark = (kind: string, { hot, selected, glyph, dashed, filled, ...rest }: Partial<HandleDotProps & HandleLineProps & HandleShapeProps>) => ({
    "data-handle": kind,
    "data-hot": String(hot === true),
    "data-selected": String(selected === true),
    "data-dashed": String(dashed === true),
    "data-filled": String(filled === true),
    "data-glyph": glyph ?? "",
    ...Object.fromEntries(Object.entries(rest).filter(([k]) => k.startsWith("data-"))),
  });
  const HandleDot = ({ at, ...props }: HandleDotProps) => React.createElement("circle", { cx: at.x, cy: at.y, ...handleMark("dot", props) });
  const HandleLine = ({ from, to, ...props }: HandleLineProps) =>
    React.createElement("line", { x1: from.x, y1: from.y, x2: to.x, y2: to.y, ...handleMark("line", props) });
  const HandleShape = ({ points, closed, ...props }: HandleShapeProps) =>
    React.createElement("path", {
      d: points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x} ${p.y}`).join(" ") + (closed ? " Z" : ""),
      ...handleMark("shape", props),
    });

  function BrushCursor(props: BrushCursorProps) {
    const id = React.useRef(nextCursor++).current;
    cursors.set(id, props);
    React.useEffect(() => () => void cursors.delete(id), [id]);
    return null;
  }

  function BrushMaskTint(props: BrushMaskTintProps) {
    const id = React.useRef(nextCursor++).current;
    tints.set(id, props);
    React.useEffect(() => () => void tints.delete(id), [id]);
    return null;
  }

  // Core's official brush controls: Size, Feather, Opacity and Flow as whole
  // percentages over the official ranges, the slider dragged previewing the
  // brush, and Erase when the tool erases.
  const BRUSH_ROWS = [
    { key: "size", label: "Size", min: 1, max: 50 },
    { key: "feather", label: "Feather", min: 0, max: 100 },
    { key: "opacity", label: "Opacity", min: 1, max: 100 },
    { key: "flow", label: "Flow", min: 1, max: 100 },
  ] as const;
  let brushControlsDrawn = 0;
  function BrushControls({ settings, onChange, onPreview, erase, onEraseChange, edge, onEdgeChange }: BrushControlsProps) {
    brushControlsDrawn++;
    return React.createElement(
      "div",
      { "data-brush-controls": "" },
      ...BRUSH_ROWS.map(({ key, label, min, max }) =>
        React.createElement(Slider, {
          key,
          label,
          value: Math.round(settings[key] * 100),
          min,
          max,
          step: 1,
          defaultValue: Math.round(brushDefaults[key] * 100),
          onChange: (v: number) => {
            onChange({ ...settings, [key]: v / 100 });
            onPreview?.(true);
          },
          onCommit: () => onPreview?.(false),
        }),
      ),
      erase !== undefined && onEraseChange
        ? React.createElement(
            "div",
            { title: "Hold Alt while painting to erase" },
            React.createElement(
              "button",
              { type: "button", role: "switch", "data-kit": "toggle", "aria-checked": erase, "aria-label": "Erase", onClick: () => onEraseChange(!erase) },
              "Erase",
            ),
          )
        : null,
      edge && onEdgeChange
        ? React.createElement(
            "button",
            { type: "button", role: "switch", "aria-checked": edge.on, "aria-label": "Edge aware", onClick: () => onEdgeChange({ ...edge, on: !edge.on }) },
            "Edge aware",
          )
        : null,
      edge?.on && onEdgeChange
        ? React.createElement(Slider, {
            label: "Sensitivity",
            value: Math.round(edge.sensitivity * 100),
            min: 0,
            max: 100,
            step: 1,
            defaultValue: 50,
            onChange: (v: number) => onEdgeChange({ ...edge, sensitivity: v / 100 }),
          })
        : null,
    );
  }

  const edgeDefaults: Readonly<BrushEdge> = { on: false, sensitivity: 0.5 };

  function edgeStencil(frame: EdgeFrame, dab: Pick<BrushDab, "x" | "y" | "radius">, sensitivity: number): string | undefined {
    edgeStencils.push({ frame, dab: { x: dab.x, y: dab.y, radius: dab.radius }, sensitivity });
    return edgeAnswer;
  }

  function captureFloatFrame(_params: DevelopParams, options?: { point?: string; maxEdge?: number }): Promise<FloatFrame | null> {
    const frame: FloatFrame = {
      data: new Float32Array(8),
      width: 2,
      height: 1,
      space: { encoding: "linear", primaries: "rec709" },
      point: options?.point === "mask" ? "mask" : "pre-output",
      inputKey: maskInputKey,
      finalSource: true,
    };
    maskFrames.push(frame);
    return new Promise((resolve) => {
      const answer = () => resolve(frame);
      if (holdingFrames) heldFrames.push(answer);
      else answer();
    });
  }

  function stepBrush(action: string, brush: Partial<BrushSettings>) {
    brushSteps.push({ action, brush: { ...brush } });
    const s = BRUSH_STEPS[action];
    const now = s ? brush[s.key] : undefined;
    return s && now !== undefined ? { key: s.key, value: Math.round((now + s.by) * 1000) / 1000 } : null;
  }

  function MaskScope({ maskId, children }: { maskId: string; children: React.ReactNode }) {
    return React.createElement(ScopedMask.Provider, { value: maskId }, children);
  }

  // Core's menu as far as a panel sees it: its items, a choice runs one and
  // closes the menu; Escape, scroll and an outside click call onClose.
  function ContextMenu(props: ContextMenuProps) {
    const seen: SeenMenu = { ...props, items: props.items };
    openMenu = seen;
    React.useEffect(() => () => void (openMenu = null), []);
    return React.createElement(
      "div",
      { role: "menu" },
      seen.items.map((item, i) =>
        item === "separator"
          ? React.createElement("div", { key: `sep-${i}`, role: "separator" })
          : React.createElement(
              "button",
              {
                key: item.label,
                role: "menuitem",
                disabled: item.disabled,
                title: item.title,
                onClick: () => {
                  item.onClick();
                  props.onClose();
                },
              },
              item.label,
            ),
      ),
    );
  }

  const members: FakeMembers = {
    version: 1,
    extensionId: "safelight.masks",
    react: React,
    registerPanel: (c) => void panels.push(c),
    registerProcessingStage: (c) => void stages.push(c),
    registerStylesheet: (c) => void stylesheets.push(c),
    registerSlot: (c) => void slots.push(c),
    registerSettings: (c) => void settingsSections.push(c),
    settings: {
      get: <T,>(key: string, fallback: T) => (settingValues.has(key) ? (settingValues.get(key) as T) : fallback),
      set: setSetting,
      onChange: (cb) => {
        settingListeners.add(cb);
        return () => void settingListeners.delete(cb);
      },
    },
    i18n: {
      t,
      useT: () => t,
      language: () => language,
      useLanguage: () => language,
      onChange: () => () => {},
    },
    components: {
      Panel,
      Slider,
      MaskScope,
      ContextMenu,
      PickerIcon: ({ size }) => React.createElement("svg", { "data-kit": "picker-icon", "data-size": size, "aria-hidden": true }),
      // Core's panel switch: the dock header's power button, and the body left out while it's off or held.
      PanelSwitchButton: ({ panelSwitch, title }) =>
        panelSwitch &&
        React.createElement("button", {
          type: "button",
          role: "switch",
          "data-kit": "panel-switch",
          "aria-checked": panelSwitch.enabled && panelSwitch.switchDisabled === undefined,
          "aria-label": title,
          disabled: panelSwitch.switchDisabled !== undefined,
          onClick: () => panelSwitch.onEnabledChange(!panelSwitch.enabled),
        }),
      PanelSwitchBody: ({ panelSwitch, children }) =>
        panelSwitch && (!panelSwitch.enabled || panelSwitch.switchDisabled !== undefined)
          ? null
          : React.createElement(React.Fragment, null, children),
    },
    stores: { useDevelopStore: develop },
    develop: {
      useDevelopOverlay: () => overlay(),
      setCanvasTool: (tool) => {
        if (tool) canvas.setState({ held: { owner: "self", tool } });
        else if (canvas.getState().held?.owner === "self") canvas.setState({ held: null });
      },
      setActionClaim: (c) => {
        claim = c;
      },
      useCanvasToolHeld: () => canvas((s) => s.held?.owner === "self"),
      probeMaskColour: (u, v) => {
        probes.push({ u, v });
        return new Promise((resolve) => {
          const answer = () => resolve(probeColour);
          if (holding) pending.push(answer);
          else answer();
        });
      },
      showMaskCoverage: (maskId) => void coverage.push(maskId),
      useMaskPanels: () => maskPanels((s) => s.entries),
      usePanelSwitch: (panelId) => panelSwitches((s) => s.byPanel[panelId] ?? null),
      useOlderProcessing: () => develop((s) => s.params.processVersion < CURRENT_PROCESS_VERSION),
      ...(kindsApi
        ? {
            useMaskComponentKinds: () => kinds((s) => s.list),
            maskRasterChannels: (masks: readonly Mask[]) => {
              const channels: Record<string, number> = {};
              let next = 0;
              for (const m of masks)
                for (const c of m.components) if (c.kind === "extension") channels[c.id] = next < 4 ? next++ : -1;
              return channels;
            },
          }
        : {}),
      ...(prewarmApi
        ? {
            prewarmStages: () => {
              prewarms++;
            },
          }
        : {}),
      brush: { defaults: brushDefaults, actions: Object.keys(BRUSH_STEPS), step: stepBrush, edgeDefaults, edgeStencil, withPressure, strokeDabs },
      captureFloatFrame,
      maskInputKey: async () => maskInputKey,
      BrushCursor,
      HandleDot,
      HandleLine,
      HandleShape,
      BrushMaskTint,
      BrushControls,
      framePoint: (el, clientX, clientY) => {
        const r = el.getBoundingClientRect();
        return { x: (clientX - r.left) / frameZoom, y: (clientY - r.top) / frameZoom };
      },
      labels: { updateProcessing: updateProcessingLabel },
    },
    ...(settledApi ? { extensions: { useSettled: () => settled((s) => s.on) } } : {}),
    accessibility: { useKeyboardCanvasEditing: () => keyboard((s) => s.on) },
    cursors: { resolve: (token) => (token === "crosshair" ? "crosshair" : token === "pick" ? "cell" : "default") },
    ui: {
      tokens: TOKENS,
      // Core's kit, standing in with its look as data so a test can tell it
      // from hand-rolled controls.
      Button: ({ variant = "secondary", size = "md", active, full = false, ...rest }) =>
        React.createElement("button", {
          type: "button",
          "data-kit": "button",
          "data-variant": variant,
          "data-size": size,
          "data-active": String(active ?? false),
          "data-full": String(full),
          ...(active === undefined ? {} : { "aria-pressed": active }),
          ...rest,
        }),
      SegmentedControl: ({ value, onChange, options, size = "md" }) =>
        React.createElement(
          "div",
          { role: "group", "data-kit": "segmented", "data-size": size },
          options.map((o) =>
            React.createElement(
              "button",
              { key: o.value, type: "button", title: o.title, "aria-pressed": o.value === value, onClick: () => onChange(o.value) },
              o.label,
            ),
          ),
        ),
      TextInput: ({ value, onChange, ...rest }) =>
        React.createElement("input", { "data-kit": "text-input", value, onChange: (e: React.ChangeEvent<HTMLInputElement>) => onChange(e.target.value), ...rest }),
      NumberInput: ({ value, onChange, width = "56px", style, ...rest }) =>
        React.createElement("input", {
          type: "number",
          "data-kit": "number-input",
          value,
          onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
            const n = parseFloat(e.target.value);
            if (Number.isFinite(n)) onChange(n);
          },
          style: { width, ...style },
          ...rest,
        }),
      Toggle: ({ checked, onChange, label, ariaLabel }) =>
        React.createElement(
          "button",
          {
            type: "button",
            role: "switch",
            "data-kit": "toggle",
            "aria-checked": checked,
            "aria-label": ariaLabel ?? (typeof label === "string" ? label : undefined),
            onClick: () => onChange(!checked),
          },
          label,
        ),
      Field: ({ label, children }) => React.createElement("div", { "data-kit": "field" }, label != null && React.createElement("span", null, label), children),
      Section: ({ title, right, children }) =>
        React.createElement("div", { "data-kit": "section" }, React.createElement("div", null, React.createElement("span", null, title), right), children),
      Card: ({ children, className }) => React.createElement("div", { "data-kit": "card", className }, children),
      Stack: ({ children, gap = 8, style }) => React.createElement("div", { "data-kit": "stack", "data-gap": gap, style }, children),
      Row: ({ children, gap = 8, style }) => React.createElement("div", { "data-kit": "row", "data-gap": gap, style }, children),
      List,
      ListRow,
    },
  };
  const api = members as unknown as SafelightAPI;

  return {
    api,
    develop,
    overlay,
    calls,
    panels,
    stages,
    stylesheets,
    slots,
    settingsSections,
    setSetting,
    coverage,
    probes,
    prewarms: () => prewarms,
    held: () => {
      const held = canvas.getState().held;
      return held?.owner === "self" ? held.tool : null;
    },
    takeCanvas: () => canvas.setState({ held: { owner: "other", tool: { overlay: () => null } } }),
    claim: () => claim,
    setMaskPanels: (entries) => maskPanels.setState({ entries }),
    setPanelSwitches: (byPanel) => panelSwitches.setState({ byPanel }),
    setKeyboardEditing: (on) => keyboard.setState({ on }),
    setProbeColour: (rgb) => {
      probeColour = rgb;
    },
    holdProbes: () => {
      holding = true;
    },
    release: () => {
      const answers = pending;
      pending = [];
      for (const answer of answers) answer();
    },
    sliders: (root) =>
      [...root.querySelectorAll("[data-slider]")].map((el) => {
        const props = sliderProps.get(Number(el.getAttribute("data-slider")));
        if (!props) throw new Error("a slider without props");
        return props;
      }),
    brushSteps,
    brushCursors: () => [...cursors.values()].filter((c) => c.at !== null),
    brushTints: () => [...tints.values()],
    brushControlsDrawn: () => brushControlsDrawn,
    edgeStencils,
    setEdgeAnswer: (edge) => {
      edgeAnswer = edge;
    },
    maskFrames,
    setMaskInputKey: (key) => {
      maskInputKey = key;
    },
    holdFrames: () => {
      holdingFrames = true;
    },
    releaseFrames: () => {
      holdingFrames = false;
      const answers = heldFrames;
      heldFrames = [];
      for (const answer of answers) answer();
    },
    menu: () => openMenu,
    setKinds: (list) => kinds.setState({ list }),
    setSettled: (on) => settled.setState({ on }),
    asked,
    setFrameZoom: (zoom) => {
      frameZoom = zoom;
    },
  };
}
