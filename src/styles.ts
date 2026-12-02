// Safelight — founded and principally authored by Anthony Reimche.
// Copyright (C) 2026 Anthony Reimche. Licensed under the GNU GPL v3 with an
// attribution-preservation term (GPL v3 §7b) — see LICENSE. This notice must
// be preserved in derived versions.

// The look core gave the Masking panel with Tailwind utilities, as plain CSS
// (the app's Tailwind build never scans an extension). `:where()` drops every
// rule to zero specificity, so a stylesheet that restyles the panel or its
// buttons wins over them. The `html.sl-larger-text` rules repeat core's
// Accessibility rule for small text.

import type { UITokens } from "./safelight";

const P = "safelight-masks";

export const cls = {
  panel: `${P}-panel`,
  head: `${P}-head`,
  hint: `${P}-hint`,
  list: `${P}-list`,
  row: `${P}-row`,
  on: `${P}-on`,
  kinds: `${P}-kinds`,
  glyph: `${P}-glyph`,
  name: `${P}-name`,
  invert: `${P}-invert`,
  remove: `${P}-remove`,
  editor: `${P}-editor`,
  section: `${P}-section`,
  mode: `${P}-mode`,
  add: `${P}-add`,
  subtract: `${P}-subtract`,
  intersect: `${P}-intersect`,
  icon: `${P}-icon`,
  note: `${P}-note`,
  noteText: `${P}-note-text`,
  dim: `${P}-dim`,
  panels: `${P}-panels`,
  controls: `${P}-controls`,
  ranges: `${P}-ranges`,
  fields: `${P}-fields`,
  swatch: `${P}-swatch`,
} as const;

const tint = (color: string, percent: number) => `color-mix(in srgb, ${color} ${percent}%, transparent)`;

export function masksCss(t: UITokens): string {
  return `
:where(.${cls.panel} > :not(:last-child)) { margin-block: 0 0.5rem; }
:where(.${cls.head}) { display: flex; align-items: center; justify-content: space-between; }
:where(.${cls.hint}) { font-size: 10px; color: ${t.textMuted}; }
:where(.${cls.list} > :not(:last-child)) { margin-block: 0 0.125rem; }
:where(.${cls.row}) { display: flex; cursor: pointer; align-items: center; gap: 0.375rem; border-radius: 0.25rem; padding: 0.25rem 0.375rem; font-size: 11px; color: ${t.textSecondary}; }
:where(.${cls.row}:hover) { background-color: ${t.surface2}; }
:where(.${cls.row}.${cls.on}) { background-color: ${t.rowSelected}; color: ${t.textPrimary}; }
:where(.${cls.kinds}) { display: inline-flex; flex-shrink: 0; gap: 0.25em; color: ${t.textMuted}; }
:where(.${cls.glyph}) { display: inline-block; width: 1.2em; text-align: center; }
:where(.${cls.name}) { flex: 1 1 0%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
:where(.${cls.invert}) { border-radius: 0.25rem; padding: 0 0.25rem; color: ${t.textMuted}; }
:where(.${cls.invert}:hover) { color: ${t.textPrimary}; }
:where(.${cls.invert}.${cls.on}) { color: ${t.accent}; }
:where(.${cls.remove}) { border-radius: 0.25rem; padding: 0 0.25rem; color: ${t.textMuted}; }
:where(.${cls.remove}:hover) { color: ${t.labelRed}; }
:where(.${cls.editor}) { border-top: 1px solid ${t.borderSubtle}; padding-top: 0.5rem; }
:where(.${cls.editor} > :not(:last-child)) { margin-block: 0 0.5rem; }
:where(.${cls.section} > :not(:last-child)) { margin-block: 0 0.375rem; }
:where(.${cls.mode}) { width: 1rem; flex-shrink: 0; border-radius: 0.25rem; text-align: center; font-weight: 700; }
:where(.${cls.mode}.${cls.add}) { color: ${t.accent}; }
:where(.${cls.mode}.${cls.subtract}) { color: ${t.labelYellow}; }
:where(.${cls.mode}.${cls.intersect}) { color: ${t.labelBlue}; }
:where(.${cls.icon}) { width: 0.75rem; flex-shrink: 0; text-align: center; color: ${t.textMuted}; }
:where(.${cls.note}) { display: flex; align-items: center; justify-content: space-between; }
:where(.${cls.noteText}) { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 10px; color: ${t.textMuted}; }
:where(.${cls.dim}) { opacity: 0.7; }
:where(.${cls.panels}) { display: flex; flex-wrap: wrap; align-items: center; gap: 0.25rem; }
:where(.${cls.controls}) { border-radius: 0.25rem; background-color: ${tint(t.surface2, 40)}; padding: 0.375rem; }
:where(.${cls.ranges}) { border-radius: 0.25rem; background-color: ${tint(t.surface2, 40)}; padding: 0.375rem; }
:where(.${cls.fields}) { display: flex; flex-wrap: wrap; column-gap: 0.5rem; row-gap: 0.25rem; }
:where(.${cls.swatch}) { height: 0.625rem; width: 0.625rem; border-radius: 0.125rem; }
html.sl-larger-text .${cls.hint}, html.sl-larger-text .${cls.noteText} { font-size: 12px !important; }
html.sl-larger-text .${cls.row} { font-size: 13px !important; line-height: 1.45 !important; }
`;
}
