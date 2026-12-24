# Fingerboard

Fingerboard shows scales on a guitar or bass and lights every position
matching a played note, including its octave. MIDI passes through unchanged.

## Getting started

Load [`Fingerboard.amxd`](../../dist/Fingerboard.amxd?raw=true) before an instrument on a MIDI track.
Choose **6 String Guitar**. Play MIDI 64 (E3) to see the open first string
and the fifth fret of the second string light up together. Drag **ROOT** or
**SCALE** to compare the same positions in another key.

## Controls

Open Live's Info View and hover over TUNING PRESET to check what Custom
means.

| Control | Meaning |
| --- | --- |
| STRINGS | 1–8 strings; default 6. String 1 stays at the top. |
| LAST FRET | 12–24; default 15. Includes open strings at fret 0, so 15 shows 16 columns. |
| ROOT | Drag up/down through C to B, using sharps; default C. Changes scale coloring only. |
| SCALE | Drag up/down through the same eight scales as N Circles; default Major. |
| TUNING PRESET | Apply one of five regular tunings below. Custom indicates that the current active strings do not match a preset. |
| TUNING, per string | Drag up/down to choose the open-string pitch by name, C-2 through G8 (MIDI 0–127). |

Drag vertically to adjust numeric and note values. Hold Shift for finer
adjustments. Use the TUNING PRESET menu to apply a complete tuning.

## Usage

The top strip groups STRINGS and LAST FRET, followed by ROOT, SCALE and
TUNING PRESET. Each TUNING field lines up with its string on the left.
Changing STRINGS hides or reveals the lower rows without moving the others.

The 1090 × 169 panel shows the full range without horizontal scrolling.
Each fret number sits above its column. The open string is at fret 0.
Cyan numbers mark frets 3, 5, 7, 9 and 12 and repeat one octave higher.
Every cell shows its note name, including notes outside the scale.
Clicking the fingerboard does not generate MIDI.

The upper-right legend mirrors the fingerboard. **Root** uses a brighter
cyan fill and **Scale** a darker one. Notes outside the scale have no fill.
The **Held** outline marks every position matching the incoming note and
octave. The fill stays visible inside the outline.

The **MIDI 60 = C3** reminder next to the legend follows Live's octave
numbering. All accidentals use sharps, even when a scale would use flats.

### Tuning presets

The table lists the low/last string first; the interface displays string 1
at the top, so its order is reversed.

| Preset | Low/last string → string 1 |
| --- | --- |
| 8 String Guitar | F#0, B0, E1, A1, D2, G2, B2, E3 |
| 7 String Guitar | B0, E1, A1, D2, G2, B2, E3 |
| 6 String Guitar | E1, A1, D2, G2, B2, E3 |
| 5 String Bass | B-1, E0, A0, D1, G1 |
| 4 String Bass | E0, A0, D1, G1 |

A fresh device uses 6 String Guitar. Hidden strings 7 and 8 initially hold
B0 and F#0, respectively. Changing STRINGS retains all eight tuning values:
reducing the count hides the lower strings, and increasing it restores them.
Selecting a preset changes the count and its active strings' tunings, leaving
inactive tuning values intact. It does not change ROOT, SCALE, or LAST FRET.

**Custom** appears in the TUNING PRESET field when the active strings do
not match any preset. For example, lower string 6 from E1 to D1 on 6 String
Guitar. The field shows Custom until you restore E1 or choose another tuning.
Hidden strings do not affect the match.

Click the field to choose from the five tunings above. Custom is a status
only and does not appear in the list. To recall your own tuning, save it in
a Live Set or device preset.

### Scales

The eight choices use the [same intervals as N Circles](n-circles.md#scale-definitions).
The default is C Major.

## Technical notes

### MIDI highlights and saving

Note On lights **every position with the exact pitch and octave**, including
outside-scale notes. Chords light several pitches at once.

Each channel/pitch has its own held-note count. Matching notes on different
channels share a highlight, and repeated Note Ons require matching Note Offs.
The last release clears the highlight with no intentional hold or fade. UI
updates use Max's scheduler, so very short notes can be visually imperceptible.
A zero-velocity Note On counts as Note Off. Sustain CC does not extend the
highlight. Pitch bend passes through but does not move the highlighted cells.

The raw MIDI path is a direct `midiin` → `midiout` connection. The observer
only updates the display; changing scales, tunings, or string count cannot
transpose, filter, or generate MIDI. Message availability still depends on
Live's routing. All Sound Off and All Notes Off/channel-mode messages clear
the affected channel's highlights, and MIDI System Reset clears all of them.

Live keyboard input works with transport stopped. A playing-to-stopped
transition, device/rack deactivation, initialization, or preset recall clears
old highlights. No panic or other MIDI messages are injected for display
cleanup. After a reset, release and replay held keys for fresh highlights.

The twelve native parameters—STRINGS, LAST FRET, ROOT, SCALE, and all eight
tunings—save in the Set and device preset and support automation. Hidden
tunings remain saved. TUNING PRESET is a derived, non-automatable menu, so
recall restores the individual values without applying a preset over them.
Held notes and parser state are never saved.

## Limitations

Custom open tunings near MIDI 127 can put upper frets beyond MIDI's pitch
range. These cells still show the calculated sharp-only note name and subdued
scale colors, but cannot be lit by MIDI input. They never wrap into a lower
octave.

A MIDI note carries no string or fingering information. When several
positions match, the display cannot tell which string you actually played.

[All devices](../../README.md) · [Package setup](../development.md) · [Host checklist](../../tests/manual/fingerboard.md)
