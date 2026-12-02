// Safelight — founded and principally authored by Anthony Reimche.
// Copyright (C) 2026 Anthony Reimche. Licensed under the GNU GPL v3 with an
// attribution-preservation term (GPL v3 §7b) — see LICENSE. This notice must
// be preserved in derived versions.


// Masking's section in Preferences.

import type { SettingsContribution } from "./safelight";

/** Delete removes the selected component with no mask tool on. To reach it,
 *  the canvas is held while a mask is selected, and a held canvas tool keeps
 *  core's plain drag from panning and plain click from zooming, so it is the
 *  person's choice. */
export const DELETE_WITHOUT_TOOL = "deleteWithoutTool";

export const MASK_SETTINGS: SettingsContribution = {
  title: "Masking",
  keywords: ["delete", "component", "mask"],
  fields: [
    {
      key: DELETE_WITHOUT_TOOL,
      label: "Delete removes the selected component with no tool on",
      hint: "While a mask is selected, a plain drag on the photo no longer pans it and a click no longer zooms; Ctrl+drag still pans.",
      type: "boolean",
      default: false,
    },
  ],
};
