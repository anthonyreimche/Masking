// Safelight — founded and principally authored by Anthony Reimche.
// Copyright (C) 2026 Anthony Reimche. Licensed under the GNU GPL v3 with an
// attribution-preservation term (GPL v3 §7b) — see LICENSE. This notice must
// be preserved in derived versions.

// The Develop "Masking" panel: making masks, the photo's masks as layer rows,
// and the selected mask's editor — its components on the Coverage tab, its
// amount and adjustment sub-panels on the Adjust tab. Until Safelight 3.2.0
// it was core's built-in.

import type { MouseEvent as ReactMouseEvent } from "react";
import { React, api } from "./rt";
import type { ComponentType, ErrorInfo, ReactNode } from "react";
import type {
  ContextMenuEntry,
  Mask,
  MaskComponent,
  MaskComponentControlsProps,
  MaskComponentMode,
  MaskPanelEntry,
  MaskType,
  RegisteredMaskComponentKind,
  SafelightAPI,
} from "./safelight";
import { MAX_MASKS, MAX_PATH_POINTS, defaultMaskAdjustments } from "./masks";
import { roomForPathPoint } from "./path";
import {
  addExtensionComponent,
  addRangeComponent,
  canvasTaken,
  countExtensionComponents,
  cycleComponentMode,
  leaveMaskTool,
  madeFromMenu,
  MAX_EXTENSION_MASK_COMPONENTS,
  removeComponent,
  removeMask,
  renameMask,
  setMaskTool,
  updateComponent,
  updateExtensionValues,
  useExtensionKinds,
  useExtensionsSettled,
  useMaskTool,
} from "./state";
import { cls } from "./styles";

// Tools that create a component on the canvas: by dragging, or a path by clicks.
const GEO_TOOLS: { type: MaskType; label: string }[] = [
  { type: "radial", label: "Radial" },
  { type: "linear", label: "Linear" },
  { type: "brush", label: "Brush" },
  { type: "path", label: "Path" },
];
// Parametric ranges: created instantly (no canvas drag).
const RANGE_TOOLS: { kind: "lumRange" | "colorRange"; label: string }[] = [
  { kind: "lumRange", label: "Luminance Range" },
  { kind: "colorRange", label: "Colour Range" },
];

const KIND_ICON: Record<MaskType | "lumRange" | "colorRange", string> = {
  radial: "◯",
  linear: "▤",
  brush: "✎",
  path: "⬠",
  lumRange: "◐",
  colorRange: "⬤",
};
const KIND_LABEL: Record<MaskType | "lumRange" | "colorRange", string> = {
  radial: "Radial",
  linear: "Linear",
  brush: "Brush",
  path: "Path",
  lumRange: "Luminance",
  colorRange: "Colour",
};
// An extension kind that brings no icon of its own.
const EXTENSION_ICON = "✧";
const NOT_INSTALLED = "(not installed)";

type Kinds = readonly RegisteredMaskComponentKind[];
type Translate = ReturnType<SafelightAPI["i18n"]["useT"]>;

/** What a component is told apart by: a drawn kind's name, an extension's type. */
const kindKey = (c: MaskComponent): string => (c.kind === "extension" ? (c.extension?.type ?? c.kind) : c.kind);

const isBuiltIn = (key: string): key is keyof typeof KIND_ICON => key in KIND_ICON;
const registered = (kinds: Kinds, type: string) => kinds.find((k) => k.type === type);

const kindIcon = (key: string, kinds: Kinds): string =>
  isBuiltIn(key) ? KIND_ICON[key] : (registered(kinds, key)?.icon ?? EXTENSION_ICON);
// A kind still missing before extensions have started is named by its type's
// last segment. A registered kind's label is its extension's own text.
const kindLabel = (key: string, kinds: Kinds, settled: boolean, t: Translate): string =>
  isBuiltIn(key) ? t(KIND_LABEL[key]) : (registered(kinds, key)?.label ?? (settled ? t(NOT_INSTALLED) : key.slice(key.lastIndexOf(".") + 1)));

// Mode chip glyph + colour. add = union, subtract = carve, intersect = confine.
const MODE_GLYPH: Record<MaskComponentMode, string> = {
  add: "+",
  subtract: "−",
  intersect: "∩",
};
const MODE_CLASS: Record<MaskComponentMode, string> = {
  add: cls.add,
  subtract: cls.subtract,
  intersect: cls.intersect,
};
const MODE_TITLE: Record<MaskComponentMode, string> = {
  add: "Add (union) — click to cycle",
  subtract: "Subtract (carve) — click to cycle",
  intersect: "Intersect (confine) — click to cycle",
};

// The Done tooltip while a radial or linear is armed, one whole message each.
const DRAG_HOW: Record<"add" | "subtract", Partial<Record<string, string>>> = {
  add: { radial: "Drag on the photo to add a radial", linear: "Drag on the photo to add a linear" },
  subtract: { radial: "Drag on the photo to subtract a radial", linear: "Drag on the photo to subtract a linear" },
};
const DRAG_ANY: Record<"add" | "subtract", string> = {
  add: "Drag on the photo to add",
  subtract: "Drag on the photo to subtract",
};

const on = (yes: boolean) => (yes ? ` ${cls.on}` : "");

const MASK_TABS = [
  { value: "coverage", label: "Coverage" },
  { value: "adjust", label: "Adjust" },
];

// One active sub-panel card: header (title, then the panel's own on/off switch,
// scoped to this mask, and remove) around the panel's per-mask component,
// which talks to the mask through the surrounding scope. The switch and the
// body it governs are core's, so they look and work as in the dock.
function MaskSubPanel({ def, onRemove }: { def: MaskPanelEntry; onRemove: () => void }) {
  const { PanelSwitchBody, PanelSwitchButton } = api.components;
  const { Button, Card, Row, Section } = api.ui;
  const Body = def.component;
  const panelSwitch = api.develop.usePanelSwitch(def.id);
  const t = api.i18n.useT();
  return (
    <Card>
      <Section
        title={def.title}
        right={
          <Row gap={4}>
            <PanelSwitchButton panelSwitch={panelSwitch} title={def.title} />
            <Button
              variant="ghost"
              size="sm"
              onClick={onRemove}
              title={t("Remove {name} (resets its values)", { name: def.title })}
              aria-label={t("Remove {name}", { name: def.title })}
            >
              ×
            </Button>
          </Row>
        }
      >
        <PanelSwitchBody panelSwitch={panelSwitch}>
          <Body />
        </PanelSwitchBody>
      </Section>
    </Card>
  );
}

export function MasksPanel() {
  const { Panel, Slider, MaskScope, ContextMenu } = api.components;
  const { Button, Card, List, ListRow, SegmentedControl, Section } = api.ui;
  const updateProcessing = api.develop.labels.updateProcessing;
  const { BrushControls } = api.develop;
  const useDevelopStore = api.stores.useDevelopStore;
  const masks = useDevelopStore((s) => s.params.masks);
  const commitEdit = useDevelopStore((s) => s.commitEdit);
  const updateMask = useDevelopStore((s) => s.updateMask);
  const updateMaskAdj = useDevelopStore((s) => s.updateMaskAdj);
  const seedMaskPanelValues = useDevelopStore((s) => s.seedMaskPanelValues);
  const clearMaskPanelValues = useDevelopStore((s) => s.clearMaskPanelValues);
  // An extension's values run its stage inside the mask only at the current
  // processing; a photo with older processing renders as it always has.
  const olderProcessing = api.develop.useOlderProcessing();
  // Extension components draw from a raster the frozen first processing never reads.
  const firstProcessing = useDevelopStore((s) => (s.params.processVersion ?? 1) < 2);
  const kinds = useExtensionKinds();
  const settled = useExtensionsSettled();
  const panelDefs = api.develop.useMaskPanels();
  const held = api.develop.useCanvasToolHeld();
  const tool = useMaskTool();
  const { activeTool, maskToolType, maskCompMode, selectedMaskId, selectedComponentId, maskTab: tab } = tool;
  const t = api.i18n.useT();

  const masking = activeTool === "mask";
  // Another tool took the canvas: the mask tool is left, and leaving it
  // mustn't take the canvas back, so the hold is dropped only after.
  React.useEffect(() => {
    if (held) return;
    if (masking) setMaskTool({ activeTool: "none" });
    canvasTaken();
  }, [masking, held]);

  // addMask no-ops at the cap, so the "Create Mask" entry point is disabled
  // there — otherwise a range mask would push an empty "New Mask" history entry.
  const atMaskCap = masks.length >= MAX_MASKS;
  const selected = masks.find((m) => m.id === selectedMaskId) ?? null;
  const selectedComp = selected?.components.find((c) => c.id === selectedComponentId) ?? null;

  const [menu, setMenu] = React.useState<{ pick: (kind: string) => void; x: number; y: number } | null>(null);

  // Arm a geometric tool to extend the selected mask (or start fresh if none).
  const armTool = (t: string, mode: MaskComponentMode) =>
    setMaskTool({ maskToolType: t, maskCompMode: mode, maskAddTarget: selected ? "current" : "new", activeTool: "mask", maskColorPicking: false });

  // Start a brand-new mask with a geometric tool (drag on canvas to draw).
  const newMaskTool = (t: string) =>
    setMaskTool({ selectedMaskId: null, maskToolType: t, maskCompMode: "add", maskAddTarget: "new", activeTool: "mask", maskColorPicking: false });

  // A range component has nothing to draw, so the tool armed before it is let
  // go: a later drag would otherwise add to it or start another mask.
  const releaseTool = () => setMaskTool({ activeTool: "none", maskColorPicking: false });

  // An extension kind with nothing to place (no onPoint) is made at once, as a
  // range component is; nothing is made at the cap.
  const makeExtension = (kind: RegisteredMaskComponentKind, target: "new" | string, label: string) => {
    releaseTool();
    if (addExtensionComponent(target, { type: kind.type, values: kind.create() }, kind.label, "add")) void commitEdit(label);
  };

  // "Create Mask" menu: a fresh mask of any kind.
  const createMask = (kind: string) => {
    setMaskTool({ maskTab: "coverage" });
    const extension = registered(kinds, kind);
    if (kind === "lumRange" || kind === "colorRange") {
      setMaskTool({ selectedMaskId: null });
      releaseTool();
      addRangeComponent(kind);
      void commitEdit("New Mask");
    } else if (extension && madeFromMenu(extension)) {
      setMaskTool({ selectedMaskId: null });
      makeExtension(extension, "new", "New Mask");
    } else {
      newMaskTool(kind);
    }
  };

  // "+ Add Component" menu: append a component to the selected mask.
  const addToSelected = (kind: string) => {
    const extension = registered(kinds, kind);
    if (kind === "lumRange" || kind === "colorRange") {
      releaseTool();
      addRangeComponent(kind);
      void commitEdit("Add Component");
    } else if (extension && madeFromMenu(extension)) {
      makeExtension(extension, selected?.id ?? "new", "Add Component");
    } else {
      // Deselect first so the next stroke starts a fresh component instead of
      // extending the selected one — this is how a mask gets multiple brushes.
      // Draw in "add" mode; the per-row mode chip flips it to subtract/intersect.
      setMaskTool({ selectedComponentId: null });
      armTool(kind, "add");
    }
  };

  // Either menu opens just under the button that opened it.
  const openMenu = (pick: (kind: string) => void) => (e: ReactMouseEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setMenu({ pick, x: r.left, y: r.bottom });
  };

  // Why a path, or the extension kinds, can't be picked now, if they can't:
  // the first processing's program draws neither.
  const needsCurrent = firstProcessing
    ? t("Needs the current processing: use {label} on this photo first", { label: updateProcessing })
    : undefined;
  const extensionHold =
    needsCurrent ??
    (countExtensionComponents(masks) >= MAX_EXTENSION_MASK_COMPONENTS
      ? t("A photo holds at most {max} of these", { max: MAX_EXTENSION_MASK_COMPONENTS })
      : undefined);
  // The extension kind the click tool is armed with, while it is.
  const armedKind = masking ? registered(kinds, maskToolType) : undefined;
  const drawMode = maskCompMode === "subtract" ? "subtract" : "add";
  const toolHow =
    maskToolType === "brush"
      ? t(drawMode === "subtract" ? "Paint to subtract" : "Paint to add")
      : maskToolType === "path"
        ? pathHow(selectedComp, roomForPathPoint(masks), t)
        : maskToolType === "colorRange"
          ? t("Click the photo to pick the target colour")
          : armedKind
            ? t("Click the photo to place a point")
            : t(DRAG_HOW[drawMode][maskToolType] ?? DRAG_ANY[drawMode]);

  const notApplied = (def: MaskPanelEntry): boolean => olderProcessing && def.extensionParams;
  const activeDefs = selected ? panelDefs.filter((d) => selected.panels.includes(d.id)) : [];
  // Ids with no panel that can be added to a mask (the owning extension is
  // disabled or gone). Kept in the list — with values preserved — so they
  // survive a round-trip; shown as removable placeholders.
  const orphanedIds = selected ? selected.panels.filter((id) => !panelDefs.some((d) => d.id === id)) : [];

  const resetAdj = () => {
    if (!selected) return;
    // Blanket-reset the core adjustments (covers legacy stragglers whose
    // sub-panel was removed), then re-seed each active sub-panel's defaults.
    // Orphaned sub-panels keep their values: their owner isn't here to ask.
    updateMaskAdj(selected.id, defaultMaskAdjustments());
    for (const def of activeDefs) seedMaskPanelValues(selected.id, def.owns);
    void commitEdit("Mask Reset", { detail: "All settings" });
  };
  const addPanel = (def: MaskPanelEntry) => {
    if (!selected) return;
    seedMaskPanelValues(selected.id, def.owns);
    updateMask(selected.id, { panels: [...selected.panels, def.id] });
    void commitEdit("Add Mask Panel");
  };
  const removePanel = (id: string) => {
    if (!selected) return;
    const def = panelDefs.find((d) => d.id === id);
    if (def) clearMaskPanelValues(selected.id, def.owns);
    updateMask(selected.id, { panels: selected.panels.filter((p) => p !== id) });
    void commitEdit("Remove Mask Panel");
  };

  const availablePanels = selected ? panelDefs.filter((d) => !selected.panels.includes(d.id)) : [];

  const editComp = (m: Mask, c: MaskComponent) => {
    setMaskTool({ selectedMaskId: m.id, selectedComponentId: c.id });
    const extension = c.extension ? registered(kinds, c.extension.type) : undefined;
    const armed =
      c.kind === "radial" || c.kind === "linear" || c.kind === "brush" || c.kind === "path"
        ? c.kind
        : extension && !madeFromMenu(extension)
          ? extension.type
          : null;
    if (armed) {
      setMaskTool({
        maskToolType: armed,
        maskCompMode: c.mode === "subtract" ? "subtract" : "add",
        maskAddTarget: "current",
        activeTool: "mask",
      });
    }
  };

  // Distinct component kinds in a mask, for the list-row icon summary.
  const kindSummary = (m: Mask): string[] => {
    const seen: string[] = [];
    for (const c of m.components) if (!seen.includes(kindKey(c))) seen.push(kindKey(c));
    return seen;
  };

  // Clicking empty panel space or a gap between mask rows (not a row or button)
  // deselects the current mask, collapsing its editor.
  const deselect = () => setMaskTool({ selectedMaskId: null, selectedComponentId: null, hoveredMaskId: null });
  const deselectOnBackground = (e: ReactMouseEvent) => {
    if (e.target === e.currentTarget) deselect();
  };

  return (
    <Panel id="Masking" title={t("Masking")} defaultOpen>
      <div className={cls.panel} onClick={deselectOnBackground}>
        <Button
          full
          onClick={openMenu(createMask)}
          disabled={atMaskCap}
          title={atMaskCap ? t("Mask limit reached ({max})", { max: MAX_MASKS }) : undefined}
        >
          {`+ ${t("Create Mask")} ▾`}
        </Button>
        {menu && <ContextMenu x={menu.x} y={menu.y} items={kindItems(menu.pick, kinds, { path: needsCurrent, extensions: extensionHold }, t)} onClose={() => setMenu(null)} />}

        <div className={cls.head}>
          <span className={cls.hint}>{armedKind ? armedKind.label : t("{count}/{max} masks", { count: masks.length, max: MAX_MASKS })}</span>
          {masking && (
            <Button size="sm" onClick={leaveMaskTool} title={toolHow}>
              {t("Done")}
            </Button>
          )}
        </div>

        {/* Brush settings — available while the brush tool is armed, including
            before the first stroke of a new brush mask. */}
        {masking && maskToolType === "brush" && (
          <BrushControls
            settings={{ size: tool.brushSize, feather: tool.brushFeather, opacity: tool.brushOpacity, flow: tool.brushFlow }}
            onChange={(b) => setMaskTool({ brushSize: b.size, brushFeather: b.feather, brushOpacity: b.opacity, brushFlow: b.flow })}
            onPreview={(on) => setMaskTool({ brushPreview: on })}
            erase={tool.brushErase}
            onEraseChange={(v) => setMaskTool({ brushErase: v })}
            edge={{ on: tool.brushEdge, sensitivity: tool.brushEdgeSensitivity }}
            onEdgeChange={(edge) => setMaskTool({ brushEdge: edge.on, brushEdgeSensitivity: edge.sensitivity })}
          />
        )}

        {masks.length > 0 && (
          <List ariaLabel={t("Masks")} onBackgroundClick={deselect}>
            {masks.map((m) => {
              const visible = m.visible !== false;
              return (
                <ListRow
                  key={m.id}
                  label={m.name}
                  leading={
                    <span className={cls.kinds}>
                      {kindSummary(m).map((k) => (
                        <span key={k} className={cls.glyph}>
                          {kindIcon(k, kinds)}
                        </span>
                      ))}
                    </span>
                  }
                  detail={`(${m.components.length})`}
                  selected={m.id === selectedMaskId}
                  dimmed={!visible}
                  visible={visible}
                  onToggleVisible={() => {
                    updateMask(m.id, { visible: !visible });
                    void commitEdit("Mask Visibility");
                  }}
                  onClick={() =>
                    setMaskTool({ selectedMaskId: m.id, selectedComponentId: m.components[0]?.id ?? null, maskTab: "coverage" })
                  }
                  onMouseEnter={() => setMaskTool({ hoveredMaskId: m.id })}
                  onMouseLeave={() => setMaskTool({ hoveredMaskId: null })}
                  onRename={(name) => {
                    renameMask(m.id, name);
                    void commitEdit("Rename Mask");
                  }}
                  actions={[
                    {
                      label: t("Invert whole mask"),
                      icon: "⊘",
                      pressed: m.invert === true,
                      onClick: () => {
                        updateMask(m.id, { invert: !m.invert });
                        void commitEdit("Mask Invert");
                      },
                    },
                  ]}
                  onRemove={() => {
                    removeMask(m.id);
                    void commitEdit("Delete Mask");
                  }}
                  removeLabel={t("Delete {name}", { name: m.name })}
                />
              );
            })}
          </List>
        )}

        {selected && (
          <div className={cls.editor}>
            <SegmentedControl
              size="sm"
              value={tab}
              onChange={(t) => setMaskTool({ maskTab: t === "adjust" ? "adjust" : "coverage" })}
              options={MASK_TABS.map((o) => ({ ...o, label: t(o.label) }))}
            />

            {tab === "coverage" ? (
              <div className={cls.section}>
                <div className={cls.list}>
                  {selected.components.map((c) => (
                    <div key={c.id} onClick={() => editComp(selected, c)} className={cls.row + on(c.id === selectedComponentId)}>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={(e) => {
                          e.stopPropagation();
                          cycleComponentMode(selected.id, c.id);
                          void commitEdit("Component Mode");
                        }}
                        title={t(MODE_TITLE[c.mode])}
                        className={`${cls.mode} ${MODE_CLASS[c.mode]}`}
                      >
                        {MODE_GLYPH[c.mode]}
                      </Button>
                      <span className={cls.icon}>{kindIcon(kindKey(c), kinds)}</span>
                      <span className={cls.name} title={c.kind === "extension" && !registered(kinds, kindKey(c)) ? kindKey(c) : undefined}>
                        {kindLabel(kindKey(c), kinds, settled, t)}
                      </span>
                      <Button
                        variant="ghost"
                        size="icon"
                        active={c.invert}
                        onClick={(e) => {
                          e.stopPropagation();
                          updateComponent(selected.id, c.id, { invert: !c.invert });
                          void commitEdit("Component Invert");
                        }}
                        title={t("Invert this component")}
                        aria-label={t("Invert this component")}
                      >
                        ⊘
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeComponent(selected.id, c.id);
                          void commitEdit("Delete Component");
                        }}
                        title={t("Delete component")}
                        aria-label={t("Delete component")}
                        className={cls.remove}
                      >
                        ×
                      </Button>
                    </div>
                  ))}
                </div>

                <Button size="sm" full onClick={openMenu(addToSelected)}>
                  {`+ ${t("Add Component")} ▾`}
                </Button>

                {selectedComp && <ComponentControls key={selectedComp.id} maskId={selected.id} comp={selectedComp} />}
              </div>
            ) : (
              <div className={cls.section}>
                <Section
                  title={t("Amount")}
                  right={
                    <Button variant="ghost" size="sm" onClick={resetAdj} title={t("Reset this mask's adjustments")}>
                      {t("Reset")}
                    </Button>
                  }
                >
                  <Slider
                    label={t("Opacity")}
                    value={selected.opacity}
                    min={0}
                    max={100}
                    step={1}
                    defaultValue={100}
                    onChange={(v) => updateMask(selected.id, { opacity: v })}
                    onCommit={() => void commitEdit("Mask Amount")}
                  />
                </Section>

                {/* Keyed by mask: a sub-panel's own state (a field mid-edit, a
                    listener it attached) belongs to the mask it mounted for. */}
                <MaskScope key={selected.id} maskId={selected.id}>
                  {activeDefs
                    .filter((def) => !notApplied(def))
                    .map((def) => (
                      <MaskSubPanel key={def.id} def={def} onRemove={() => removePanel(def.id)} />
                    ))}
                </MaskScope>

                {activeDefs.filter(notApplied).map((def) => (
                  <Card key={def.id}>
                    <div className={cls.note}>
                      <span className={cls.noteText}>
                        {def.title} <span className={cls.dim}>{t("(needs {label})", { label: updateProcessing })}</span>
                      </span>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removePanel(def.id)}
                        title={t("Remove {name} (resets its values)", { name: def.title })}
                        aria-label={t("Remove {name}", { name: def.title })}
                        className={cls.remove}
                      >
                        ×
                      </Button>
                    </div>
                  </Card>
                ))}

                {orphanedIds.map((id) => (
                  <Card key={id}>
                    <div className={cls.note}>
                      <span className={cls.noteText}>
                        {id} <span className={cls.dim}>{t(NOT_INSTALLED)}</span>
                      </span>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removePanel(id)}
                        title={t("Remove {name}", { name: id })}
                        aria-label={t("Remove {name}", { name: id })}
                        className={cls.remove}
                      >
                        ×
                      </Button>
                    </div>
                  </Card>
                ))}

                {availablePanels.length > 0 && (
                  <div className={cls.panels}>
                    <span className={cls.hint}>{t("Adjust:")}</span>
                    {availablePanels.map((d) => (
                      <Button
                        key={d.id}
                        size="sm"
                        onClick={() => addPanel(d)}
                        disabled={notApplied(d)}
                        title={
                          notApplied(d)
                            ? t("{name} in a mask needs the current processing: use {label} on this photo first", {
                                name: d.title,
                                label: updateProcessing,
                              })
                            : undefined
                        }
                      >
                        + {d.title}
                      </Button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </Panel>
  );
}

// What the Done button says while Path is armed: how to draw the outline,
// how to change a closed one, or that the photo has no room for more points.
function pathHow(selected: MaskComponent | null, room: boolean, t: Translate): string {
  if (!room) return t("A photo holds at most {max} path points", { max: MAX_PATH_POINTS });
  return selected?.kind === "path" && selected.path?.closed
    ? t("Drag a point to move it, Alt-click to delete it, click the outline to add one")
    : t("Click the photo to place points, then the first point to close");
}

// Every component kind: the drawn ones, the parametric ranges, then the kinds
// extensions registered. A path, or an extension's kind, is held back with
// its `hold` as the reason when one can't be made.
function kindItems(
  onPick: (kind: string) => void,
  kinds: Kinds,
  hold: { path?: string; extensions?: string },
  t: Translate,
): ContextMenuEntry[] {
  return [
    ...GEO_TOOLS.map((g) => ({
      label: t(g.label),
      icon: KIND_ICON[g.type],
      onClick: () => onPick(g.type),
      ...(g.type === "path" && hold.path ? { disabled: true, title: hold.path } : {}),
    })),
    "separator",
    ...RANGE_TOOLS.map((r) => ({ label: t(r.label), icon: KIND_ICON[r.kind], onClick: () => onPick(r.kind) })),
    ...(kinds.length === 0
      ? []
      : [
          "separator" as const,
          ...kinds.map((k) => ({
            label: k.label,
            icon: k.icon ?? EXTENSION_ICON,
            onClick: () => onPick(k.type),
            disabled: hold.extensions !== undefined,
            title: hold.extensions,
          })),
        ]),
  ];
}

// A kind's own controls are another extension's code: one that throws leaves
// the panel as it was, logged once.
interface ControlsBoundaryProps {
  label: string;
  children: ReactNode;
}

let ControlsBoundary: ComponentType<ControlsBoundaryProps> | null = null;

// Made on first use, with the React the host injects.
function controlsBoundary(): ComponentType<ControlsBoundaryProps> {
  if (ControlsBoundary) return ControlsBoundary;
  class Boundary extends React.Component<ControlsBoundaryProps, { failed: boolean }> {
    state = { failed: false };
    static getDerivedStateFromError() {
      return { failed: true };
    }
    componentDidCatch(error: Error, _info: ErrorInfo) {
      console.error(`Masking: the ${this.props.label} controls failed`, error);
    }
    render() {
      return this.state.failed ? null : this.props.children;
    }
  }
  ControlsBoundary = Boundary;
  return Boundary;
}

function ExtensionControls({ maskId, comp, kind }: { maskId: string; comp: MaskComponent; kind: RegisteredMaskComponentKind }) {
  const commitEdit = api.stores.useDevelopStore((s) => s.commitEdit);
  const Controls: ComponentType<MaskComponentControlsProps> | undefined = kind.Controls;
  if (!Controls || !comp.extension) return null;
  const Boundary = controlsBoundary();
  const { Stack } = api.ui;
  return (
    <div className={cls.controls}>
      <Stack gap={4}>
        <Boundary label={kind.label}>
          <Controls
            values={comp.extension.values}
            setValues={(patch) => updateExtensionValues(maskId, comp.id, patch)}
            commit={(label) => void commitEdit(label)}
          />
        </Boundary>
      </Stack>
    </div>
  );
}

// A compact numeric geometry field (UV stored 0..1, edited as a percentage):
// the non-drag, keyboard path for radial and linear masks (WCAG 2.1.1 /
// 2.5.7), shown with Keyboard canvas editing on.
const uvToPct = (v: number) => Math.round(v * 100);

interface GeoFieldProps {
  label: string;
  title: string;
  value: number;
  onChange: (v: number) => void;
  onCommit: () => void;
}

function GeoField({ label, title, value, onChange, onCommit }: GeoFieldProps) {
  const { Field, NumberInput } = api.ui;
  return (
    <Field label={label}>
      <NumberInput value={value} onChange={onChange} onBlur={onCommit} title={title} aria-label={title} />
    </Field>
  );
}

// Geometry / range controls for the selected component.
function ComponentControls({ maskId, comp }: { maskId: string; comp: MaskComponent }) {
  const { Slider, PickerIcon } = api.components;
  const { Button, Row, Section, Stack } = api.ui;
  const commitEdit = api.stores.useDevelopStore((s) => s.commitEdit);
  const { maskColorPicking } = useMaskTool();
  const kinds = useExtensionKinds();
  // Numeric geometry fields are the keyboard/non-drag path — gated like the tone
  // curve's number row, so they only show with "Keyboard canvas editing" on.
  const kbd = api.accessibility.useKeyboardCanvasEditing();
  const commitGeo = () => void commitEdit("Mask Geometry");
  const t = api.i18n.useT();

  if (comp.kind === "extension" && comp.extension) {
    const kind = registered(kinds, comp.extension.type);
    return kind ? <ExtensionControls maskId={maskId} comp={comp} kind={kind} /> : null;
  }

  if (comp.kind === "radial" && comp.radial) {
    const r = comp.radial;
    const setR = (patch: Partial<typeof r>) => updateComponent(maskId, comp.id, { radial: { ...r, ...patch } });
    return (
      <div className={cls.controls}>
        <Stack gap={8}>
          {kbd && (
            <Section title={t("Geometry")}>
              <div className={cls.fields}>
                <GeoField label="X" title={t("Centre X (%)")} value={uvToPct(r.cx)} onChange={(v) => setR({ cx: v / 100 })} onCommit={commitGeo} />
                <GeoField label="Y" title={t("Centre Y (%)")} value={uvToPct(r.cy)} onChange={(v) => setR({ cy: v / 100 })} onCommit={commitGeo} />
                <GeoField label="W" title={t("Radius X (%)")} value={uvToPct(r.rx)} onChange={(v) => setR({ rx: Math.max(0, v / 100) })} onCommit={commitGeo} />
                <GeoField label="H" title={t("Radius Y (%)")} value={uvToPct(r.ry)} onChange={(v) => setR({ ry: Math.max(0, v / 100) })} onCommit={commitGeo} />
                <GeoField label="∠" title={t("Angle (degrees)")} value={Math.round((r.angle * 180) / Math.PI)} onChange={(v) => setR({ angle: (v * Math.PI) / 180 })} onCommit={commitGeo} />
              </div>
            </Section>
          )}
          <Stack gap={2}>
            <Slider
              label={t("Feather")}
              value={Math.round(r.feather * 100)}
              min={0}
              max={100}
              step={1}
              defaultValue={50}
              onChange={(v) => setR({ feather: v / 100 })}
              onCommit={() => void commitEdit("Mask Feather")}
            />
          </Stack>
        </Stack>
      </div>
    );
  }

  if (comp.kind === "path" && comp.path) {
    const path = comp.path;
    return (
      <div className={cls.controls}>
        <Stack gap={2}>
          <Slider
            label={t("Feather")}
            value={Math.round(path.feather * 100)}
            min={0}
            max={100}
            step={1}
            defaultValue={10}
            onChange={(v) => updateComponent(maskId, comp.id, { path: { ...path, feather: v / 100 } })}
            onCommit={() => void commitEdit("Mask Feather")}
          />
        </Stack>
      </div>
    );
  }

  if (comp.kind === "linear" && comp.linear) {
    // Linear masks have only the numeric geometry here, so the whole section is
    // the keyboard/non-drag path — hidden unless "Keyboard canvas editing" is on.
    if (!kbd) return null;
    const g = comp.linear;
    const setG = (patch: Partial<typeof g>) => updateComponent(maskId, comp.id, { linear: { ...g, ...patch } });
    return (
      <div className={cls.controls}>
        <Section title={t("Geometry")}>
          <div className={cls.fields}>
            <GeoField label="X1" title={t("Start X (%)")} value={uvToPct(g.x0)} onChange={(v) => setG({ x0: v / 100 })} onCommit={commitGeo} />
            <GeoField label="Y1" title={t("Start Y (%)")} value={uvToPct(g.y0)} onChange={(v) => setG({ y0: v / 100 })} onCommit={commitGeo} />
            <GeoField label="X2" title={t("End X (%)")} value={uvToPct(g.x1)} onChange={(v) => setG({ x1: v / 100 })} onCommit={commitGeo} />
            <GeoField label="Y2" title={t("End Y (%)")} value={uvToPct(g.y1)} onChange={(v) => setG({ y1: v / 100 })} onCommit={commitGeo} />
          </div>
        </Section>
      </div>
    );
  }

  if (comp.kind === "lumRange" && comp.lumRange) {
    const g = comp.lumRange;
    const set = (patch: Partial<typeof g>) => updateComponent(maskId, comp.id, { lumRange: { ...g, ...patch } });
    const commit = () => void commitEdit("Lum Range");
    return (
      <div className={cls.ranges}>
        <Section title={t("Luminance range")}>
          <Stack gap={2}>
            <Slider label={t("Low")} value={uvToPct(g.lo)} min={0} max={100} step={1} defaultValue={0} onChange={(v) => set({ lo: Math.min(v / 100, g.hi) })} onCommit={commit} />
            <Slider label={t("High")} value={uvToPct(g.hi)} min={0} max={100} step={1} defaultValue={100} onChange={(v) => set({ hi: Math.max(v / 100, g.lo) })} onCommit={commit} />
            <Slider label={t("Low Falloff")} value={uvToPct(g.loFeather)} min={0} max={100} step={1} defaultValue={10} onChange={(v) => set({ loFeather: v / 100 })} onCommit={commit} />
            <Slider label={t("High Falloff")} value={uvToPct(g.hiFeather)} min={0} max={100} step={1} defaultValue={10} onChange={(v) => set({ hiFeather: v / 100 })} onCommit={commit} />
          </Stack>
        </Section>
      </div>
    );
  }

  if (comp.kind === "colorRange" && comp.colorRange) {
    const g = comp.colorRange;
    const set = (patch: Partial<typeof g>) => updateComponent(maskId, comp.id, { colorRange: { ...g, ...patch } });
    const commit = () => void commitEdit("Colour Range");
    // Approximate display swatch from the stored linear target.
    const lin2srgb = (v: number) => Math.round((v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055) * 255);
    const swatch = `rgb(${lin2srgb(g.r)}, ${lin2srgb(g.g)}, ${lin2srgb(g.b)})`;
    return (
      <div className={cls.ranges}>
        <Section
          title={t("Colour range")}
          right={
            <Button
              size="sm"
              active={maskColorPicking}
              aria-pressed={maskColorPicking}
              onClick={() =>
                setMaskTool(
                  maskColorPicking
                    ? { activeTool: "none", maskColorPicking: false }
                    : { activeTool: "mask", maskToolType: "colorRange", maskColorPicking: true },
                )
              }
              title={t("Pick a target colour from the image")}
            >
              <Row gap={4} align="center">
                <PickerIcon size={12} />
                <span className={cls.swatch} style={{ backgroundColor: swatch }} />
                {t("Pick")}
              </Row>
            </Button>
          }
        >
          <Stack gap={2}>
            <Slider label={t("Hue Range")} value={uvToPct(g.hueRange)} min={0} max={100} step={1} defaultValue={15} onChange={(v) => set({ hueRange: v / 100 })} onCommit={commit} />
            <Slider label={t("Sat Range")} value={uvToPct(g.satRange)} min={0} max={100} step={1} defaultValue={30} onChange={(v) => set({ satRange: v / 100 })} onCommit={commit} />
            <Slider label={t("Smoothness")} value={uvToPct(g.smoothness)} min={0} max={100} step={1} defaultValue={25} onChange={(v) => set({ smoothness: v / 100 })} onCommit={commit} />
          </Stack>
        </Section>
      </div>
    );
  }

  return null;
}
