# Scatter Brain

Scatter Brain turns each incoming MIDI note into a chord. A circle selects
pitches from a field of 128 points. Pitch range and scale limit the output.

## Getting started

Load [`Scatter Brain.amxd`](../../dist/Scatter%20Brain.amxd?raw=true) before a polyphonic instrument. Set **MODE**
to Note, **SCALE** to Chromatic, and **RADIUS** to 0%. With the full pitch
range selected, play a note. Increase RADIUS and play it again to bring
nearby pitches into the chord.

## Controls

| Control | Range and behavior | Default |
| --- | --- | --- |
| SEED | Integer 0–999999; changing it regenerates all 128 positions | 1 |
| MODE | Random, Note, Tile; drag vertically to select | Random |
| RADIUS | 0–200%; the rectangle's short side is 100% | 20% |
| LOW / HIGH | Inclusive MIDI pitch bounds, each 0–127 | 0 / 127 |
| ROOT | C through B; drag vertically to select | C |
| SCALE | The [eight N Circles scales](n-circles.md#scale-definitions); drag vertically to select | Major |
| PANIC | Release output notes and clear current performance state | Momentary |

The upper row sets the point layout, center mode and radius. The
**RADIUS / SHORT SIDE (%)** label gives the unit. The lower row sets the
output range and scale. Drag LOW, HIGH, ROOT or SCALE vertically to adjust
the filter. Note names follow Live's MIDI 60 = C3 convention.
Use **PANIC** at the upper right to release tracked notes and clear the
performance display. Your seven settings stay in place.

Crossed LOW/HIGH values are treated as the same inclusive range with the
endpoints exchanged. SEED controls only the point layout: the same seed always
recreates the same positions. Random-mode circle centers use a separate random
source; restoring a seed or Set does not promise the same performance sequence.

## Usage

The rectangle has a golden-ratio width of approximately 1.618 and a height
of 1. Horizontal and vertical distances use the same units, so circles are
drawn as circles. All 128 points are generated before applying the pitch
range and scale filters. Changing filters never moves the points.

The legend below the plot uses the same point colors and sizes as the map.
Hover over a point to see its note name and MIDI number at the right end
of the legend row, for example **G7 [115]**. The readout clears when you
move off the point. Open Live's Info View for help with the plot and controls.

| State | Appearance | Meaning |
| --- | --- | --- |
| Filtered | Small gray point | Outside the pitch range or scale |
| Eligible | Cyan point | Passes both filters and can be selected by a circle |
| Held | Larger bright point | An output gate is active for this pitch on the current map |

Each held input keeps its original circle. If you change SEED while holding
notes, gray rings mark the earlier output positions and **HELD FROM PREVIOUS
SEED** appears below the controls. Release the original input to remove its
circle and rings. A shared pitch stays active until its final owner releases
it. The display follows MIDI gates, so sustain or an instrument's release
envelope can keep the sound going after the highlight clears.

### Performance modes

| Mode | Circle center for an incoming pitch |
| --- | --- |
| Random | A new uniformly sampled location anywhere in the rectangle for every Note On |
| Note | The point assigned to that exact MIDI pitch, even if it is filtered out |
| Tile | The center of that pitch's cell in a 16-column × 8-row grid |

Tile numbering proceeds left to right, then top to bottom: the top row is
0–15, the next is 16–31, and the bottom row is 112–127. The pitch filter applies
to output points, not to input anchors in Note or Tile mode.

Circle boundaries are inclusive. Circles can extend beyond the rectangle,
but positions do not wrap around to the opposite edge. If a circle contains
no eligible points, that input is silent. Radius 0 in Note mode selects only
the anchor pitch if it passes the filter; Radius 200% reaches every eligible
point from any center in the rectangle.

## Technical notes

### Note ownership and MIDI

Input notes are replaced by the selected chord. Every newly sounding output
pitch inherits the input velocity and channel. Its gate ends with the matching
input Note Off, including a zero-velocity Note On. There is no independent
duration control or timer.

Overlapping chords share ownership of an output channel/pitch. The first
owner sends one Note On; subsequent owners do not re-attack or change that
velocity. Only the last owner's release sends Note Off. Different output
channels remain independent. Repeated inputs with the same channel and pitch
are paired with releases in arrival order (FIFO), since MIDI 1.0 has no
per-note identity.

Every input captures its output pitches, center, and radius at Note On.
Changing SEED, MODE, RADIUS, LOW/HIGH, ROOT, or SCALE affects the next attack;
it does not reroute or release existing chords. Multiple input notes can
therefore hold independent circles at once.

CC, pitch bend, pressure, program changes, and other non-note messages pass
through, subject to Live's MIDI routing. Channel messages are emitted with
explicit status bytes, so running-status compression is not preserved byte
for byte. Realtime messages and SysEx can pass through; generated cleanup
waits for a safe boundary if a SysEx message is in progress.

Sustain CC passes through normally and can keep the instrument sounding after
the generated Note Off. Display highlights end at the MIDI gate release.
Incoming All Sound Off / All Notes Off and channel-mode messages also clear
affected note ownership. PANIC and forced lifecycle cleanup send note releases
plus sustain-off, All Sound Off, and All Notes Off on used channels; these
channel-wide messages can affect other downstream sound on those channels.

### Saving and lifecycle

The seven native parameters save with Live Sets and `.adv` presets and support
automation. Saved SEED reproduces the complete point layout. Held chords,
circle overlays, MIDI parser state, and random performance outcomes are not
saved. Recall releases the previous performance without replaying any notes.

Incoming notes can play while transport is stopped. A playing-to-stopped
transition, PANIC, device/rack deactivation, preset recall, or deletion requests
cleanup. Re-enabling or starting transport does not replay old chords. Release
held keys before replaying after a reset: MIDI 1.0 cannot distinguish a late
pre-reset release from the release of a new input with the same channel/pitch.
Delivery during bypass or deletion depends on the host and needs Live testing.

## Limitations

Input bookkeeping is bounded to 64 pending attacks per channel/pitch and
4096 overall. Exceeding either limit silences the offending input key and
suppresses its attacks until matching releases drain or PANIC clears the
state. This guards against missing Note Offs in malformed input streams.

A large radius can trigger the entire eligible pitch range at once. Check
the receiving instrument's polyphony and output level before widening it.

[All devices](../../README.md) · [Package setup](../development.md) · [Host checklist](../../tests/manual/scatter-brain.md)
