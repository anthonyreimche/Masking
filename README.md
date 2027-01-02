# Masking for Safelight

The Develop **Masking** panel: local adjustments, confined to the parts of
the photo you choose with brush, linear, radial, path, luminance range and
colour range masks.

- **+ Create Mask** starts a mask. **Radial** and **Linear** are drawn by
  dragging on the photo; **Brush** is painted; **Path** is an outline you
  click point by point. **Luminance Range** and
  **Colour Range** are made at once, from the photo's tones or colours.

![A linear mask drawn over dark rocks brightens only them, leaving the sunrise behind as it was.](media/clip-rocks.webp)

- Extensions can add kinds of their own, listed after these. Some, such as
  **Fuzzy Select**, take points: pick it, then click the photo to place
  them. Others, such as **AI Select**, need no click and are made at once,
  like the range kinds. A photo holds up to four of them, and they need the
  second processing or later.
  An extension's kind that isn't installed shows as "(not installed)" and
  covers nothing until it is back.
- Drag a radial from corner to corner, or from its centre with Alt; Shift
  keeps it a circle. Shift snaps a linear gradient to 0, 45 or 90°.
- A selected radial has handles: the centre moves it, the side handles size
  it (Alt about its centre, Shift keeping its shape), and the top handle
  turns it (Shift in 15° steps). A linear gradient's ends drag.
- A path covers what its outline encloses. Click the photo to place its
  points, then click the first point to close it. Drag a point to move it,
  Alt-click it to delete it, and click the closed outline to add a point
  there; clicking elsewhere starts another path in the same mask. Its
  **Feather** softens the edge on both sides of the outline. Set its chip to
  subtract to cut an area out of the rest of the mask, such as what a
  selection caught by mistake. A photo's paths hold up to 128 points, and
  they need the second processing or later. Needs Safelight 3.2.12.
- While painting, **Size**, **Feather**, **Opacity** and **Flow** set the
  brush, and the brush shows at the middle of the photo while you drag them.
  **Erase**, or holding Alt, takes coverage away; Shift+click paints a
  straight line from the last brush point. What you paint is tinted red as
  you paint it; on the **Adjust** tab the tint goes when the stroke ends, so
  you can see your adjustments with the brush still on.
- To see a brush mask as an outline instead of the red tint, set **Show brush
  masks as** to **Outline** in Preferences ▸ Extensions ▸ Masking. The outline
  follows the brush as you paint and stays on either tab while the mask is
  selected or hovered. A mask that holds other kinds besides brushes keeps the
  tint.
- **Edge aware**, beside **Erase**, makes the brush paint only where the
  colour and brightness match those under its centre, so it stops at edges
  such as a bird's feathers against the sky. **Sensitivity** sets how slight
  a change stops it. Each dab is judged as you paint it, so later edits don't
  move the mask. Needs Safelight 3.2.12.
- With a pen on a tablet or a touch screen, pressing lightly paints more
  faintly, and pressing fully paints at the brush's **Opacity**. In
  Preferences ▸ Interface, pressure can change the brush's flow and size too,
  or be turned off. A Shift+click line keeps the brush's settings. Needs
  Safelight 3.4.0.
- In a corner filled by Fill Edges, a brush stroke carries on where you
  painted it, as gradients, radials and paths do. A mask from another
  extension, such as Fuzzy Select, covers a filled part as it covers the part
  of the photo it was copied from. Needs Safelight 3.4.0.
- Develop's brush shortcuts set the brush while it is on: `[` and `]` its
  size, or Shift and the scroll wheel over the photo, Shift+`[` and
  Shift+`]` its feather, `,` and `.` its opacity, and Shift+`,` and
  Shift+`.` its flow (by default). While a mask is selected, with or
  without a tool on, Delete removes the selected component, and the mask
  with its last one, and with no component selected it does nothing, so it
  never removes the photo. With no mask selected, Delete removes the photo
  from the catalogue as usual.
- The list shows each mask: hovering it shows its coverage over the photo,
  the eye hides it, ⊘ inverts it, × deletes it, a double-click or F2 renames
  it and a click selects it. Selecting another mask puts the brush down; click
  a brush in its **Coverage** tab to paint on it. A click in the gaps between
  rows or the panel's empty space deselects it.
- A selected mask's **Coverage** tab lists its components. The chip in front
  of each cycles how it combines: added, subtracted or intersected. **+ Add
  Component** adds another; a range added to a mask confines it. The
  selected component's settings show below: a radial's or path's feather, a range's
  low and high ends and falloff, a colour range's hue and saturation range,
  and **Pick** to take its colour from the photo. With Keyboard canvas
  editing on, radials and linear gradients can be placed by number.
- The **Adjust** tab sets the mask's opacity and holds the panels that
  adjust inside it. **Adjust:** adds one, × removes it, and **Reset** sets
  them all back. A panel with its own on/off switch has it beside the ×,
  turning the effect on or off in that mask alone. A panel from an
  extension adjusts inside a mask only on photos at the current processing;
  on others it says to use **Update processing** first.
- **Done** or Escape turns the tool off.

Right-click the panel's header and choose **Reset to defaults** to remove
every mask as one step.

Until Safelight 3.2.0 this panel was built in. It keeps the built-in panel's
id (`core.masks`), so layouts saved before then keep it where it was. While
Masking is off or uninstalled, photos show without their masks, and Develop
says so for photos that had them.

## Languages

From 3.3.0, on Safelight 3.2.11 or newer, the panel follows Safelight's language: English, French, German, Simplified Chinese and Traditional Chinese. A new mask is named in that language. The translations are in `locales/`, keyed by the English text. Undo's step names stay in English, because they are saved with the edit. The panels a mask holds and the kinds other extensions add are named by those extensions.

## Development

```bash
npm install
npm run typecheck
npm run build    # dist/index.js, the file Safelight loads
npm test         # vitest; the bundle checks read dist/, so build first
npm run check    # all three, in that order
```
