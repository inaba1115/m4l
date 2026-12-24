# Polaris Modal

Polaris Modal is a stereo audio effect. Place up to 16 conjugate pole pairs
on the z-plane to shape parallel resonators or a series of all-pass filters.
Left and right channels stay independent.

## Getting started

1. Load [`Polaris Modal.amxd`](../../dist/Polaris%20Modal.amxd?raw=true) after [Polaris Exciter](polaris-exciter.md)
   or on an audio track with a signal.
2. Select **Modal** and send a short burst through the four default pairs.
   Increase **RADIUS** to hear a longer decay.
3. With ROTATE and TRANSPOSE at zero, select **LINEAR** and press **GEN**.
   The default range generates eight harmonics of 220 Hz. GEN replaces
   the current layout.

## Controls

Edit pole pairs on the z-plane at the left. The center column groups the
generator, wet response plots, selected pair's Hz and r fields, and keyboard.
The **GLOBAL** controls on the right affect the whole device. The two **FINE**
strips sit directly below RADIUS and ROTATE.

Open Live's Info View and hover over either FINE strip to check the step
size with and without Shift.

| Automated control | Range / meaning |
| --- | --- |
| MODE | Modal: parallel resonators; All-pass: cascaded all-pass sections |
| RADIUS | 0.05–0.99999, default 0.9995; global pole radius, modified by each pair's radius ratio; displayed with six decimal places |
| ROTATE | −12000 to +12000 Hz; adds a frequency offset after transposition; displayed in Hz with one decimal place |
| TRANSPOSE | −24 to +24 semitones; scales stored frequencies |
| DRY / WET | 0–100%; blends the dry input and selected wet response (converted to 0–1 inside the DSP) |
| OUTPUT | −60 to +24 dB, default 0 dB; final gain |

### Fine adjustments

For precise global Radius edits, use **− / FINE / +** directly below its
number box. Each click or vertical pixel of drag changes Radius by **0.00001**;
hold **Shift** for **0.000001**. For example, Shift-clicking − changes
0.999990 to 0.999989. Changing Shift during a drag changes sensitivity from
that point onward. The number box above still supports typed values and broad
range dragging; use the FINE strip for these smaller increments. Both controls
write the same saved, automatable Radius parameter.

Global Rotate has its own **− / FINE / +** strip below its number box.
Each click or vertical pixel changes Rotate by **1 Hz**, or **0.1 Hz** with
**Shift**. For example, Shift-clicking + changes 0.0 Hz to 0.1 Hz. The display
stays in Hz throughout the range, so small changes remain visible above
1000 Hz. Direct entry, automation, and recall update the starting value for
the next fine edit. The strip writes the existing saved Rotate parameter.

## Usage

### Edit poles

Click an empty area of the z-plane to add a conjugate pair, click an X to select
it, and drag either conjugate to change its frequency and radius. Double-click
or Cmd/Ctrl-click a pole to remove it; the DEL button removes the selection.
Use the arrows beside the selected/total count to select overlapping pairs,
or Shift-click an active piano key to select its pair without removing it.
Drag the selected pair's Hz and r fields vertically for continuous edits.
Hold Shift for finer changes. Press or release Shift at any point in the
drag. Only subsequent movement uses the new sensitivity. CLR removes all
pairs. RESET restores the four default pairs while keeping global automated
controls.

### Generate a layout

The generator selector cycles through LINEAR, KEYBOARD, SCALE, and CIRCLE.
N sets the requested pair count from 1 to 16 in LINEAR / SCALE, or the base
vertex count from 1 to 31 in CIRCLE. CIRCLE has its own count, initially 5.

Click **− / +** for one step or drag the center up to increase and down to
decrease. N, Lo/Hi, the keyboard page, root, scale and octave count all use
**6 pixels per step** or **18 pixels with Shift**. You can switch sensitivity
mid-drag without losing a partial step. For example, drag up 3 pixels, then
hold Shift and drag up 9 more pixels for one step. At a limit, reverse
direction without retracing any excess movement. Editing these settings
leaves the current poles intact until you press GEN in a generation mode.

#### LINEAR

Choose Lo / Hi from **0 Hz to the current Nyquist frequency**
(half the sample rate), then GEN to replace the layout with N frequencies
spaced evenly in hertz, including both endpoints. Defaults are Lo = 220 Hz
and Hi = 1760 Hz: at the default N = 8, these generate harmonics 1–8 of
220 Hz. **Double-click the center of Lo or Hi** to reset just that bound to
220 Hz or 1760 Hz. Changing or resetting a bound leaves the poles unchanged
until GEN. The − / + buttons and vertical drag use a linear scale below
20 Hz and octave-based spacing above it, so zero is reachable and editable.
Lowering the sample rate clamps out-of-range bounds to the new Nyquist;
increasing it preserves their current hertz values.

**Option-click (macOS) / Alt-click (Windows) the central Lo or Hi value**
to open a numeric input dialog, prefilled with its current Hz value. Enter
a number such as `220.5`, or use `1.76k` / `1.76 kHz` for 1760 Hz, then
confirm with OK. Cancel keeps the current value. Finite out-of-range values
clamp to 0–Nyquist; invalid text leaves the value unchanged and shows an input
hint. Confirming a value updates the bound only; press GEN to apply it.

**Lo and Hi are saved with the device**, including edits made before GEN.
Numeric entry, − / +, completed drags, and double-click resets all update
the saved range. Restoring these values never regenerates the pole layout.
Older data without a saved range uses 220 / 1760 Hz.

#### KEYBOARD

Each pair lights the key nearest its current pitch after TRANSPOSE, ROTATE,
and frequency folding. Halfway between two notes, the higher key lights up.
The pole frequency stays continuous as the highlight moves. DC and pitches
whose nearest key is outside the displayed range light no keys.

- Click an unlit key to add a pair at that pitch.
- Click a lit key to remove one pair. Shift-click it to select the pair
  without changing the sound.
- If several pairs light the same key, both gestures target the selected
  pair on that key first. Otherwise they target the pair closest in pitch
  to the key. Use the arrows beside the pair count to choose a different
  pair. The key stays lit until its last pair is removed or moves away.

The keyboard and SCALE root use Live's **MIDI 60 = C3** convention.
The default page spans C2–B4 (MIDI 48–83). Use the octave control to
change the displayed range. Key entry works in every generator view.
GEN does not generate a keyboard layout.

Earlier versions labeled MIDI 60 as C4. Existing Sets and presets show
octave numbers one lower while keeping the same pitches, keyboard range
and SCALE root. No transposition is needed.

#### SCALE

Choose a MIDI root (default C2, MIDI 48), scale and octave limit, then
press GEN. Use − / + to move between scales or drag the center vertically
with Shift for finer control. The selector stops at the first and last
scales. Only GEN replaces the pole layout. Choices are Major, Minor,
Dorian, Pentatonic, Chromatic, Whole, Diminished, and Messiaen 3. Generation
adds ascending scale degrees up to N within the octave limit and MIDI note
127, so the result can contain fewer than N.

See the [scale definitions](n-circles.md#scale-definitions) for intervals
relative to the root.

#### CIRCLE

Set **N** and press **GEN**. With **ROTATE** and **TRANSPOSE** at zero,
the N vertices are evenly spaced at the current RADIUS, starting on the
positive real axis. Changing N takes effect the next time you press GEN.

GEN applies the current TRANSPOSE and ROTATE settings to that base layout.
You get the same pole positions whether you set the controls before or
after GEN. To see the regular shape again, return both controls to zero.
If you have edited individual poles, press GEN to replace those edits.

For example, at 48 kHz with N = 5, the three pole pairs start at 0, 9600,
and 19200 Hz. Their conjugates complete a pentagon with 72° spacing.
Set TRANSPOSE to −12 semitones and ROTATE to +100 Hz. The frequencies
halve, then shift up by 100 Hz, giving **100, 4900, and 9700 Hz**.

N counts vertices in the base layout. At 0 Hz the two poles coincide.
At 100 Hz they separate, so the example shows six vertices while the
inspector still counts three pairs. Positions can also overlap after
frequency folding. N = 31 uses all 16 available pairs.

Click **LINK** to cycle STAR → OFF → POLY. With both controls at zero,
STAR draws a pentagram for N = 5 and two triangles for N = 6. POLY joins
adjacent vertices. The guides follow the actual poles, appear only in
CIRCLE, and have no effect on audio.

Saved layouts retain their frequencies in Hz, including layouts made with
earlier versions. Press GEN to generate a new base layout at the current
sample rate and apply the current settings.

### Save and recall

The device stores pole positions, LINEAR bounds, and generator settings
separately. Load the matching scripts and device together when updating.

Saved Lo/Hi are kept in Hz. On recall they are limited to the current Nyquist
for display and GEN; an early recall waits for the actual sample rate before
discarding the temporary 48 kHz display limit. Sample-rate messages do not
rewrite the stored Hz values; a subsequent explicit range edit saves the
currently displayed pair.

Generator choice, LINEAR/SCALE N, the separate CIRCLE N, root / scale / octave
settings, CIRCLE's LINK style, and the keyboard's displayed page are also saved,
including changes made before GEN. Recall restores the editing context without
regenerating or clearing the saved poles. A saved CIRCLE view therefore returns
with its guides. Existing presets without Generator Settings use the previous
defaults (LINEAR, N=8, CIRCLE N=5, STAR, root MIDI 48, Major, three octaves,
keyboard starting at MIDI 48). Selection and active mouse gestures are not
saved.

## Technical notes

Mouse and keyboard entry account for current Rotate / Transpose values.
Effective frequencies fold into the upper half-plane over **0 Hz–Nyquist**,
including both endpoints. Each pair retains a stored frequency and radius ratio;
global control changes transform that layout without rewriting it.

### Read the response plots

The magnitude and wrapped-phase plots describe the selected **wet filter**,
excluding Dry / Wet and Output. Modal uses unit-peak sections divided by the
active count: this conservative normalization can make impulses quiet. With
no pairs, Modal wet output is silent and All-pass wet output passes through.
All-pass has flat magnitude only in steady state at 100% wet, before Output
gain; mixing dry and wet creates phase-dependent coloration.

Both plots cover DC (the `0` tick) through Nyquist (the `NYQ` tick). Their axes
are linear from 0 to 20 Hz and logarithmic above 20 Hz. At exactly DC or
Nyquist, the two conjugate poles coincide on the real axis; they remain stable
with the allowed radius, but their decay differs from a usual damped sinusoid.
The inspector therefore shows `T60 n/a` at those endpoints. Elsewhere T60
describes the pole's exponential envelope, rather than a measured output decay.

## Limitations

Adding or removing poles, restoring a layout, and pressing GEN in LINEAR,
SCALE, or CIRCLE clear filter memory and cut existing tails. Dragging an
existing pole preserves them. The All-pass ramp uses four nominal 5 ms
JavaScript callbacks. Scheduling can take longer, and transitions between
identity and active sections can temporarily change the magnitude response.

[All devices](../../README.md) · [Package setup](../development.md) · [Host checklist](../../tests/manual/polaris-modal.md)
