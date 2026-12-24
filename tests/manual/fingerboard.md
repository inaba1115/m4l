# Fingerboard host test

Record the source commit, Live and Max versions, operating system, and results.
Load a fresh instance with the matching scripts. Check that the fingerboard
and `6 String Guitar` label appear before any edits. Try every preset and
check the Console for drawing errors, including an unknown `rounded_rectangle`
call. Repeat custom tuning recall with an older Set.

With Live's Info View open, hover over the fretboard, TUNING PRESET, the
other top fields and all eight tuning fields with eight strings visible.
Check the help text. Repeat with Info View closed. No yellow tooltip should
appear in either case.

## Load, layout, and scales

1. Load before a synth on a MIDI track. Confirm MIDI Effect classification and
   no missing-file, project, unknown-message, or Live API errors in Max Console.
   Confirm that the five fields and their labels fit on one line above the
   board at 1090 × 169. Check Diminished, Messiaen 3 and 8 String Guitar for
   clipping at normal and enlarged zoom. Check that FINGERBOARD is centered
   vertically and that Root, Scale, Held and MIDI 60 = C3 fit on one line to
   the right of TUNING PRESET, including when the menu reads Custom.
2. Confirm defaults: 6 strings, LAST FRET 15, C Major, and 6 String Guitar.
   Rows run E3/B2/G2/D2/A1/E1 from top to bottom. Fret 0 is open, fret 15 is
   included, and every cell has a sharp-only note name.
   Compare the Root and Scale squares with C and D on the board. Hold
   MIDI 60 and check that the Held square matches the outline around C3.
   The three labels should stay gray and regular weight. Release the note
   and verify that the outline disappears while the root fill remains.
3. Test 1, 6, and 8 strings at LAST FRET 12, 15, and 24. Check all 25 columns
   and eight rows at the maximum, including rightmost labels, tuning controls,
   string numbers, and control bounds. No horizontal scroll should be needed
   inside the device. Confirm the blank lower area has no stale rows when
   the string count is reduced. Each TUNING field must line up with its
   numbered string. Check that fret numbers stay centered over their cells,
   with cyan markers at 3, 5, 7, 9, 12, 15, 17, 19, 21 and 24 when visible.
   Click and drag on the board itself. No parameters or MIDI should change.
4. Choose every scale and change ROOT to C#, F#, and B. Compare with the
   [scale table](../../docs/devices/n-circles.md#scale-definitions). Roots must remain brighter
   than other scale notes; outside-scale labels must remain readable. With
   Chromatic all cells are scale tones. These controls must not change sound.

## Tuning and presets

1. Select all five tuning presets and compare every active row and the string
   count with the [preset table](../../docs/devices/fingerboard.md#tuning-presets).
   Check the 5 String Bass low B-1 specifically. ROOT, SCALE, and LAST FRET
   must retain their values.
2. Drag individual TUNING controls up/down: C-2, C#3, and G8 must be available by name,
   with no flat spellings. The entire row must shift by the chosen amount.
   At G8 with LAST FRET 24, higher cells must retain calculated names through
   G10, appear subdued, and never light from lower MIDI notes.
3. Give strings 7 and 8 distinctive custom pitches. Switch STRINGS through
   8 → 1 → 6 → 8; all tuning values must survive, with string 1 anchored at
   the top. Apply a 4-string preset and return to eight strings manually:
   only slots 1–4 should have been changed by that preset.
4. Choose 6 String Guitar and lower string 6 from E1 to D1. Check that
   Custom replaces the name cleanly and leaves the arrow visible. Open the
   menu from both the text and the arrow. Only the five guitar and bass
   presets should appear. Dismiss without choosing and confirm D1 and
   Custom remain. Reselect 6 String Guitar and verify E1 returns. Repeat
   with each of the other four presets from a custom tuning.
   Restore a preset by editing its active strings manually and confirm the
   matching name returns. Hidden edits must leave it unchanged. Check that
   tuning fields still respond after hiding and revealing their rows.
5. Drag ROOT and SCALE up/down as with STRINGS/LAST FRET. ROOT must step
   chromatically and SCALE must follow the documented scale order, showing
   names rather than enum numbers. Verify Shift-drag permits finer selection.
   Open a Set/preset saved with the earlier dropdown controls and confirm
   root, scale, all eight tunings, and any existing automation retain their
   meanings. The TUNING PRESET dropdown must still apply complete tunings.

## MIDI passthrough and highlights

1. Compare incoming/outgoing notes, attack/release velocities, channels, CCs,
   pitch bend, pressure, and program changes where Live routing permits.
   No values or events should change; record which message types were tested.
2. In 6 String Guitar with LAST FRET 15, hold E3. Check for a bright label
   and outline on strings 1–4 at frets 0, 5, 9 and 14 respectively. E2 and
   E4 must keep their normal colors. Hold E2 as well,
   then release E3: only E2 positions should stay lit. Repeat with chords and
   outside-scale pitches; scale backgrounds must remain distinguishable.
3. Release notes: highlights must clear without an intentional minimum flash
   or fade. Very short notes may not be visible at the UI refresh rate.
   Test repeated same-pitch Note Ons followed by matching releases, and a
   zero-velocity Note On as a release. When channel routing permits, hold the
   same pitch on two channels: the first release must not clear the second.
4. Hold sustain and release a key: its highlight must end while the synth may
   continue sounding. Bend a held note: pitch bend must reach the synth while
   the original note positions stay lit. Where possible, test All Sound Off
   and All Notes Off per channel; other channels' held notes must remain lit.
5. While holding a note, change tuning, string count, fret range, and scale.
   Highlights must follow all currently visible matching positions and clear
   on release. Re-showing a hidden row must reflect the current held notes.

## Lifecycle, saving, and automation

1. Play live keys while transport is stopped. Start/stop a clip with held
   notes: stopping must clear old highlights, and new stopped-transport input
   must still light. Disable/re-enable the device and its containing rack:
   no stale lights may return. Release/replay keys and check normal operation.
2. Set all twelve parameters to non-default values, including distinct hidden
   tunings, then save both a Set and an `.adv` preset. Save once with notes
   lit. Reload: all values, visible rows, and scale colors must restore, with
   no phantom highlights or generated notes. Reveal hidden rows to verify
   their tunings too.
3. Save a custom tuning, switch to a different regular preset, then recall
   the custom `.adv`. Repeat with transport running and stopped. The stale
   regular preset must not overwrite any restored string or string count;
   the menu must derive Custom or the correct match from restored values.
4. Automate string count, fret range, root, scale, and representative visible
   and hidden string tunings. Display and derived preset labels must follow
   native parameter values. TUNING PRESET itself must not be an automatable
   parameter. Recall must preserve all eight tuning values.
5. Duplicate the device with different settings and verify independence.
   Remove/replace an instance during held input; inspect Console and check
   downstream notes, normal bypass behavior, and fresh highlights afterward.

## Standalone check

Follow the [distribution guide](../../docs/distribution.md) and load the frozen
copy with the development package off Max's search path.
Check the Console, the eight-string layout, preset and custom tuning recall,
MIDI passthrough, highlights, and Set and preset saving.
