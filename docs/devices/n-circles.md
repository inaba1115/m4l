# N Circles

N Circles compares up to three scale polygons on one circle. Incoming notes
light up by pitch class. All MIDI passes through unchanged.

## Getting started

Place [`N Circles.amxd`](../../dist/N%20Circles.amxd?raw=true) before an instrument. Leave the first slot
at C Major and turn **VISIBILITY** on for row 2. In **FIFTHS** order, click
**+** once on its TRANSPOSE control to compare C Major with G Major.
Play F and F# to see where the scales differ.

## Controls

Drag up or down on a **SCALE** name in row 1, 2 or 3 to step through the
[eight scales](#scale-definitions) in table order. Each row controls the
polygon of the same color. **TRANSPOSE** moves its root and **ROOT** shows
the resulting note name.

Open Live's Info View and hover over a TRANSPOSE field for its drag and
direct entry shortcuts.

Click **VISIBILITY** to toggle a polygon. **ON** lights up in the polygon's
color. **OFF** has a dark background and hides the polygon. You can still
edit its scale and root while hidden. Note labels respond to incoming notes
even when all three polygons are hidden.

In Live, the automation parameters retain their original names and values.
**Hide 1–3** use Shown (0) for ON and Hidden (1) for OFF.

| Parameter | Range | Fresh-device default |
| --- | --- | --- |
| Circle Order | FIFTHS / CHROMATIC | FIFTHS |
| Scale 1 / 2 / 3 | The eight scales below | Major / Major / Major |
| Transpose 1 / 2 / 3 | 0–11 semitones from C | 0 / 0 / 0, all roots C |
| Hide 1 / 2 / 3 | Shown / Hidden | Shown / Hidden / Hidden |

## Usage

C remains at the top. Notes run clockwise in either FIFTHS order
(`C G D A E B F# C# G# D# A# F`) or CHROMATIC order
(`C C# D D# E F F# G G# A A# B`). Each visible scale places points on that same
circle, joins adjacent selected points with straight lines, and fills the
closed polygon translucently. The three slots use cyan, blue, and violet on
the same near-black background as Polaris Modal.

Transpose changes the polygon's root while the note labels remain fixed.
Click **+** or drag the number upward to advance one position clockwise;
**−** and downward dragging reverse the direction. FIFTHS steps through
`0, 7, 2, 9, 4, 11, 6, 1, 8, 3, 10, 5`, then wraps to 0. CHROMATIC steps through
`0–11`, then wraps to 0. Dragging takes 6 pixels per step, or 18 with Shift held.
The displayed number is always the actual semitone offset, not the position
in that sequence.

Double-click or Alt/Option-click the center number to open a prefilled numeric
dialog. Enter an integer from 0 through 11; canceling or invalid input leaves
the root unchanged. Direct numeric entry and automation always use actual
semitones: entering 1 selects C# in either ordering. Switching FIFTHS/CHROMATIC
preserves all three roots, though reconnecting their points can change the
polygons' shapes.

### Scale definitions

[Polaris Modal](polaris-modal.md#scale), [Fingerboard](fingerboard.md#scales),
and [Scatter Brain](scatter-brain.md) use these same intervals. Each offset
counts semitones from the root, modulo twelve.

| Scale | Variant | Offsets |
| --- | --- | --- |
| Major | Major | 0, 2, 4, 5, 7, 9, 11 |
| Minor | Natural minor | 0, 2, 3, 5, 7, 8, 10 |
| Dorian | Dorian mode | 0, 2, 3, 5, 7, 9, 10 |
| Pentatonic | Major pentatonic | 0, 2, 4, 7, 9 |
| Chromatic | All twelve pitches | 0–11 |
| Whole | Whole tone | 0, 2, 4, 6, 8, 10 |
| Diminished | Half–whole | 0, 1, 3, 4, 6, 7, 9, 10 |
| Messiaen 3 | Third mode of limited transposition | 0, 2, 3, 4, 6, 7, 8, 10, 11 |

### MIDI highlights and lifecycle

Note On lights the matching pitch-class label, including notes outside the
displayed scales. Different octaves and channels share a label, but their
Note Offs are tracked independently. The label remains lit until the last
held instance ends. Repeated Note Ons for the same channel/pitch are counted;
each matching Note Off releases one instance. A zero-velocity Note On is a
Note Off.

A released note has a nominal minimum illumination of 90 ms from its most
recent attack, then a 160 ms fade. Longer held notes begin fading at their
last Note Off. Fades use Max's UI scheduler, so their actual timing depends on
host load. A stable held note does not require a repeating redraw timer.
Highlights follow incoming key events: sustain CC does not keep a label lit
after Note Off, even if the downstream instrument is still sounding.

## Technical notes

The raw MIDI path is direct; the JavaScript observer sends display messages
only. Notes, CCs, pitch bend, and other incoming MIDI are not rewritten by
the observer. Available MIDI message types still depend on Live's routing.
All Sound Off and All Notes Off/channel-mode messages clear the affected
channel's highlights; MIDI System Reset clears all highlights.

Live keyboard input can light notes while transport is stopped. A transition
from playing to stopped clears the previous highlights. Device/rack bypass,
initialization, and preset recall clear display state. Re-enabling begins
with no remembered held notes; release and replay keys after a reset.
No MIDI panic messages are injected as part of display cleanup.

Freshly inserted devices start with all three slots set to C Major. Existing
saved Sets/presets retain their saved scales and roots.

Live saves and automates all ten parameters. ROOT follows TRANSPOSE. Each
saved TRANSPOSE value is a semitone offset from C, independent of display
order. Held notes, fades, and parser state are transient.

## Limitations

All octaves share one label. Use [Fingerboard](fingerboard.md) to distinguish
octaves. Highlight duration follows key events, so a sustained sound may
outlast its light. TRANSPOSE only moves the polygon.

[All devices](../../README.md) · [Package setup](../development.md) · [Host checklist](../../tests/manual/n-circles.md)
