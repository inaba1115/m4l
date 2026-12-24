# Design Guidelines

Use these guidelines for new devices and incremental UI refactors across the
eleven m4l devices. They describe the target design. The [device manuals](docs/devices)
describe the controls musicians can use today. Update a manual when its
device changes.

## 1. Design principles

- Make the underlying model tangible. Let a musician move a pole, compare
  scale polygons or see the pitches inside a circle while listening.
- Pair fast exploration with precise edits. Keep the value, unit and result
  visible together. Distinguish a staged edit from an applied change.
- Use flat, dark surfaces with restrained accents. Reserve space for the
  instrument and its measurements. Avoid decorative gradients and shadows.
- Keep devices compact enough to use side by side. Preserve the geometry,
  channel separation and interaction that make each device recognizable.
- Preserve DSP, MIDI routing, timing and latency during visual work. Keep
  parameter IDs, names, order, banks, enum indices, ranges, defaults,
  automation mappings and saved data formats compatible with existing Sets.

Share palette, type, spacing and control definitions in build tools under
`scripts/` where practical. Check hand-edited patchers and ES5 `jsui` scripts
against the same values. Keep Node.js out of the runtime and avoid additional
runtime dependencies. See [AGENTS.md](AGENTS.md) for editing entry points.

## 2. Color palette

| Role | Color | Use |
| --- | --- | --- |
| Background | `#0E1113` | Device panel |
| Surface | `#171B1E` | Fields, menus and unpressed buttons |
| Plot background | `#090C0E` | Graphs, keyboards and spatial displays |
| Border | `#303B40` | Dividers, outlines and grid lines |
| Primary text | `#D4E0E6` | Values and titles |
| Secondary text | `#96ABB3` | Labels, axes and units |
| Muted text | `#788F96` | Hints and secondary annotations |
| Accent | `#38E0E3` | Active state, selected data and primary action |
| Highlight | `#E8F7FA` | Focus outline, current edit or held note |

Use light text on dark surfaces and dark text on filled cyan controls. Show
focus with an outline that remains visible over a selection. Dim disabled
controls and remove their active affordances. Keep their labels readable.
Retain native Live colors where overriding them would obscure state or focus.
Reserve additional hues for simultaneous data series.

## 3. Typography

Use Arial at the following sizes in presentation coordinates. Match native
Live controls as closely as their rendering permits.

| Element | Size (px) | Weight |
| --- | ---: | --- |
| Device title | 16 | Bold |
| Section heading | 10 | Bold |
| Parameter label | 10 | Regular |
| Value | 11 | Regular |
| Button | 10 | Bold |
| Axis or tick | 9–10 | Regular |
| Help text | 9 | Regular |

Use uppercase for titles, headings, parameter labels and actions. Preserve
mixed case in menu values, note names and scientific units. Reserve 8 px
for dense plot annotations only. Reduce tick density before shrinking type.

## 4. Layout and spacing

Keep the presentation height at 169 px. Choose the narrowest width that
fits the content without clipping or obscuring the primary interaction.

| Layout | Arrangement | Devices |
| --- | --- | --- |
| Controls | Title above grouped controls | Polaris Exciter, MIDI Chance, MIDI Router, Exp Dist Trigger |
| Visualization | Main display on the left, controls on the right | Polaris Modal, FFT Mirage, FFT Mirage Delay, N Circles, Scatter Brain |
| Wide display | Control strip above a full-width canvas | Fingerboard, Note Memory |

Start with 12 px outer margins and a 4 px grid. Leave 8 px between controls
and 16 px between sections. Use 22–24 px high fields and menus, 24 px high
buttons and 1 px dividers. Align labels to the left edges of their controls
and values to a common baseline. Keep related controls together and order
them consistently across devices. Allow tighter spacing inside a dense canvas
when it preserves usable targets and accurate geometry.

## 5. Controls

| Purpose | Preferred control | Examples |
| --- | --- | --- |
| Continuous adjustment | `live.dial` or `live.numbox` with a visible value | DRY / WET, OUTPUT, CHANCE |
| Precise or integer value | `live.numbox` with direct entry | Frequency, time, velocity |
| Frequently stepped choice | Enumerated `live.numbox` with vertical drag | ROOT, SCALE, note names |
| Structural choice or preset | `live.menu` | Routing MODE, TUNING PRESET |
| Latched state | Toggle with a text cue and fill change | RUN ON / RUN OFF |
| One-shot action | Momentary button with press feedback | TRIGGER, PLAY, GEN |

When a dial has a persistent value readout, disable its duplicate popup
(`valuepopup: 0`). Keep the readout visible during hover and drag. For
`live.dial` with a built-in readout, use `shownumber: 1`.

N Circles uses draggable enumerated controls for all three SCALE fields.
Keep their parameter identities and value order stable. Preserve custom
steppers where the order or precision is specific to the model.

Keep derived values such as ACTUAL delay and mean wait time visually separate
from inputs. Hide irrelevant groups or dim unavailable controls. Disable hit
testing for inactive controls and retain their values when switching modes.

| Action | Meaning |
| --- | --- |
| GEN | Apply staged generator settings and replace the layout in a supported mode |
| DEL | Remove the selected item |
| CLEAR | Empty the editable collection. Use CLR only where space is tight |
| RESET | Restore defaults for the indicated edit area, leaving unrelated controls alone |
| TRIGGER | Produce one event |
| PLAY | Audition a snapshot of the selection |
| RUN | Toggle generation. Show ON even while waiting between events |
| PANIC | Stop pending generation and release notes within the device's existing scope |

Place a labeled PANIC button at the upper right of MIDI Chance, MIDI Router,
Exp Dist Trigger and Scatter Brain. Preserve each device's note ownership and
channel cleanup rules. Exp Dist Trigger stops RUN and releases only its
generated gate. Keep PANIC separate from editing actions such as CLEAR.

## 6. Mouse and keyboard interaction

Respect Live's native gestures and text entry. Use these defaults for custom
controls where the operation applies.

| Gesture | Result |
| --- | --- |
| Click | Select, toggle or invoke the visible action |
| Shift-click | Select without toggling when both operations are available |
| Drag vertically | Increase upward and decrease downward |
| Shift-drag | Make finer adjustments |
| − / + | Move one step in the control's ordering |
| Option-click (macOS) or Alt-click (Windows) | Open a prefilled numeric editor |
| Double-click an editable number | Reset that value to its default |

Validate direct entry in the displayed unit. Keep the previous value on cancel
or invalid input. Show a hint for invalid input and respect the control's
range. Never apply a staged generator edit implicitly.

For discrete custom steppers, use **6 px per step** and **18 px with Shift**.
Accumulate motion since the previous pointer event in fractional steps.
Changing Shift affects subsequent movement only. Keep the fraction across
modifier changes. Discard outward motion at a limit so reversal responds
immediately. Wrap only cyclic choices. Rebase or end a drag when an external
update replaces its value.

Use N Circles TRANSPOSE and the Polaris Modal generator steppers as
references. Test both pressing and releasing Shift during an upward drag.
The value must never jump backward or change solely because Shift changed.
Continuous fields such as the Modal Hz and radius inspector use the same
incremental motion with their own sensitivity.

## 7. Musical notation and units

Use Live's **MIDI 60 = C3** convention and sharp names throughout. Use
`C C# D D# E F F# G G# A A# B` for pitch classes without an octave.

| MIDI | 0 | 48 | 60 | 69 | 127 |
| --- | --- | --- | --- | --- | --- |
| Display | C-2 | C2 | C3 | A3 (440 Hz) | G8 |

In Polaris Modal, use the same note labels on the piano, page selector
and SCALE root control. The default page is C2–B4 (MIDI 48–83) and the
default root is C2 (MIDI 48). Store page and root as MIDI numbers. Keep
octave formatting independent of pitch, selection and automation.

Use the [shared scale definitions](docs/devices/n-circles.md#scale-definitions)
in this order — Major, Minor (natural), Dorian, Pentatonic (major), Chromatic,
Whole, Diminished (half–whole) and Messiaen 3.

Use `440.0 Hz`, `250.0 ms`, `10.00 s`, `0.0 dB`, `50%` and `+12 st` as display
examples. Show the unit once in the field or its label. Keep ROTATE in Hz
with one decimal across its range and global RADIUS at six decimals
(`0.999500`). Use `NYQ` for Nyquist in place of `NQ`. Match precision to the
smallest useful edit. Formatting must never round the underlying value.

## 8. Visualization

Use the same geometry for rendering and hit testing. Give black keys priority
where they overlap white keys. Distinguish passive displays from editors.

- **Polaris Modal** — Draw effective conjugate poles and wet magnitude and
  wrapped phase. CIRCLE uses evenly spaced base vertices at neutral settings.
  Guides follow the transformed and folded poles. N counts base vertices.
  Light the nearest key by pitch after transformation and folding, choosing
  the higher key at a midpoint. Leave DC and off-page results unlit. Keep
  pitch continuous without a cents readout. Click an unlit key to add a pair.
  On a lit key, click to remove one pair or Shift-click to select it. Both
  target the selected pair on that key first, then the closest by pitch.
- **FFT Mirage and FFT Mirage Delay** — Keep separate scrolling left and right
  spectrograms with a common IN / WET / OUT source. Switching the display
  must leave the audio path unchanged.
- **N Circles** — Keep C at the top in FIFTHS and CHROMATIC order. Pair cyan,
  blue and violet polygons with numbered slots. Give short attacks a minimum
  visible duration and fade released pitch classes.
- **Fingerboard** — Highlight every position matching the exact MIDI pitch
  and octave. Keep string rows stable and the fretboard display-only.
- **Note Memory** — Show all 128 pitches in two rows split at MIDI 60. Lit
  keys represent remembered pitches. Clicking changes memory silently.
- **Scatter Brain** — Keep the golden-ratio field, equal axis scales, seeded
  points, selection circles and Tile grid. Distinguish filtered, eligible
  and held pitches. Preserve each held chord's geometry until release.

## 9. State and persistence

Save musical settings, including hidden mode values, tunings, scale choices,
seeds and remembered pitches. Save Modal's poles independently of its
generator context, keyboard page and staged bounds. Restore these values
without issuing GEN, triggering playback or echoing edits to automation.

Keep focus, drags, pole selection, held notes, timers, fades, pending playback,
RUN and spectral histories transient. Reset transient state on recall and
honor each device's release rules. A saved seed reproduces Scatter Brain's
point layout without promising the same sequence of random centers.

## 10. Accessibility and readability

Aim for at least 4.5:1 text contrast against the actual fill in every active
state. Reinforce color with text, outlines, shape or position. Check the
longest labels, negative values, units and focused fields at the Live zoom
levels used for testing. Keep adjacent hit areas distinct and ensure fine
edits can be made without targeting a single pixel.

Omit yellow hover tooltips (Max `hint`) by default on controls and plots.
Use `annotation` for short explanations in Live's Info View and put detailed
instructions in the device guide. When hovering reveals a value, reserve
space next to the relevant control or plot so the readout cannot obscure
the target or shift nearby labels.

## 11. Device-specific exceptions

| Device | Behavior to preserve |
| --- | --- |
| Polaris Modal | Double-click a pole to remove it. Double-click Lo or Hi to reset only that bound. RESET restores the default pairs and keeps global controls. |
| Polaris Modal FINE strips | Per click or vertical pixel, adjust RADIUS by 0.00001 (Shift 0.000001) and ROTATE by 1 Hz (Shift 0.1 Hz). Both strips write the existing parameters. |
| N Circles | Double-click or Option/Alt-click TRANSPOSE for numeric entry. Steps follow circle order and wrap. Entry, automation and recall use actual semitones. |
| Fingerboard | Derive TUNING PRESET from active strings and keep inactive string settings. Show Custom only as a status for unmatched tunings. List only the five presets. |
| MIDI Router | Keep hidden mode settings automatable. Release held notes using their original routing even after edits. |
| Note Memory | CLEAR empties memory while an existing PLAY snapshot continues to its scheduled release. |

## 12. Design review checklist

- [ ] Check spacing, contrast, alignment, units, extremes and clipping in Live.
- [ ] Exercise selection, hit targets, disabled states, direct entry, cancel,
      reset, drag reversal and mid-drag Shift changes where applicable.
- [ ] Check hover readouts and Info View help. Keep the pointer target visible.
- [ ] Compare note labels, pitches and display geometry with the underlying data.
- [ ] Open an existing Set and preset. Verify parameter mappings, automation,
      hidden values and recall without unexpected playback or regeneration.
- [ ] Check audio routing, timing, held notes, stop, bypass and PANIC as applicable.
- [ ] Update the [manuals](docs/devices), [host checklists](tests/manual) and
      [regression tests](tests/automated) for changed behavior.
- [ ] For device or build changes, run `make check` and review generated files
      as described in the [development guide](docs/development.md).
- [ ] Check the Max Console. Report the commit, Live and Max versions, host
      results and pending checks separately from automated results.
