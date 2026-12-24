# N Circles host test

Record the source commit, Live and Max versions, operating system, and results.
Insert a fresh instance and keep a copy of existing settings for recall tests.

With Live's Info View open, hover over the circle, order menu and each row's
SCALE, TRANSPOSE and VISIBILITY controls. Check the help text. Repeat with
Info View closed. No yellow tooltip should appear in either case.

## Load and controls

1. Update the whole package and load `devices/N Circles.amxd` before a synth
   on a MIDI track. Confirm it is a MIDI Effect and the 590 × 169 panel fits
   without clipped text or overlapping controls. Inspect Max Console for
   missing dependencies, unknown messages, project errors, and Live API errors.
2. Confirm FIFTHS is selected, C is at the top, and clockwise notes begin
   C/G/D/A. All three slots default to C Major; slot 1 is visible, slots 2/3 hidden.
   VISIBILITY should show cyan ON for slot 1 and dark OFF for slots 2 and 3.
3. Click each VISIBILITY button twice. Check that ON matches the visible
   polygon color (cyan, blue or violet) and OFF is dark with no corresponding
   polygon. Both labels must be readable. Repeat after editing its scale
   and transpose, while holding a note, and after restoring a preset. Confirm
   hidden rows retain their values and do not stop MIDI highlights.
   Specifically try slot 2, slot 3, then slot 1: the shared ring and all twelve
   note labels must remain visible after every click, including when all three
   polygons are hidden.
4. Show all slots and choose different roots/scales. Cyan, blue, and violet
   outlines/points must remain visible through the translucent overlapping
   fills. Hide all slots: only the shared circle and note labels remain.

## Ordering, scales, and transpose

1. Switch FIFTHS/CHROMATIC repeatedly. C stays at the top; CHROMATIC begins
   C/C#/D/D#. Polygons must reconnect selected points in circle order without
   star-shaped crossing edges or lines left behind from the old ordering.
   Start with different nonzero roots in all three slots; every TRANSPOSE and
   ROOT must retain its value when the ordering changes.
2. Drag each SCALE field up from Major to Messiaen 3 and back down. Check
   that all eight names are legible, including Diminished and Messiaen 3.
   Reverse direction mid-drag and try Shift. Only the matching numbered
   polygon should change. Edit a hidden SCALE, switch circle order, then
   reveal the polygon. Verify the new scale and the original ROOT.
   Compare each scale with the
   [interval table](../../docs/devices/n-circles.md#scale-definitions). In particular,
   Minor is natural minor, Pentatonic is major, Diminished begins half–whole,
   and Messiaen 3 has nine points. Chromatic includes all twelve.
3. In each row, select Major and set TRANSPOSE to 0. In FIFTHS, twelve **+**
   clicks must give `7, 2, 9, 4, 11, 6, 1, 8, 3, 10, 5, 0`; ROOT follows
   G/D/A/E/B/F#/C#/G#/D#/A#/F/C. Each step rotates the polygon one position
   clockwise. **−** reverses that sequence, including 0 → 5. In CHROMATIC,
   check 0 → 1 → … → 11 → 0 and reverse, including 0 → 11. Labels stay fixed.
4. Drag the center number upward/downward: each 6 pixels advances/reverses
   one position; Shift uses 18 pixels. Check sub-step movement, direction
   reversal, wraparound, and consecutive gestures in both orderings. Changing
   the order or receiving automation during a drag must not cause stale jumps.
5. Double-click the center number, then repeat with Alt/Option-click: the
   numeric dialog must start with the current actual semitone value. Enter
   0, 1, and 11 in both orderings; ROOT must be C, C#, and B. Cancel an edited
   dialog and try invalid input such as `abc`, `-1`, `12`, and `1.5`; values
   must remain unchanged. A direct 0 → 1 entry in FIFTHS intentionally selects
   C#, seven circle positions clockwise.
6. Automate each original Transpose parameter through 0, 1, 7, and 11 in both
   orderings. The displayed values and ROOT must be 0/C, 1/C#, 7/G, and 11/B;
   automation is never interpreted as a position index. The next manual step
   must start from the latest automated root. Changing one row must not alter
   another, and no control may change the heard MIDI pitch.

## MIDI passthrough and highlights

1. Compare incoming and outgoing MIDI with a monitor/capture where possible.
   Pass notes and releases, different velocities, CCs, pitch bend, pressure,
   and program changes. Their values/channels must remain unchanged, with no
   generated notes, filtering, or MIDI transpose. Record the message types
   that Live's routing actually exposes.
2. Play single notes and chords inside and outside the visible scales.
   Every corresponding label must light until Note Off, then fade briefly.
   Test with all polygons hidden and while switching order/scales.
3. Send very short notes, including an immediate Note On/Off pair. The label
   should remain visible for approximately 90 ms before a roughly 160 ms fade.
   Held notes should remain steadily lit; rapid retriggers must not flicker
   off because of an old fade. Host scheduling can stretch these timings.
4. Hold two octaves of C, release one, and verify C stays lit until the last
   release. Where multi-channel routing is available, repeat with the same
   pitch on two channels. Test zero-velocity Note On as a release. If raw MIDI
   tooling permits, also test repeated Note Ons on one channel/pitch followed
   by matching releases and realtime bytes interleaved with running status.
5. Hold sustain, play/release a note, then release sustain. The label must fade
   at Note Off even if the synth remains sounding; CC64 must pass unchanged.
   Where available, test All Notes Off/All Sound Off: affected labels clear
   while held notes on other channels remain lit.

## Stop, bypass, and saving

1. With transport stopped, play a live keyboard: notes must still light and
   pass to the instrument. Start a clip, then stop Live while notes are lit.
   Old highlights must clear. Play new live notes while stopped to confirm the
   observer is still working.
2. Disable/re-enable the device while a note is held and during a fade. Repeat
   with a containing rack. Highlights must clear and reactivation must not
   restore old lights. Release/replay keys and check fresh highlights. Check
   Live's normal bypass passthrough and look for stuck downstream notes.
3. Save distinct non-default values for all ten parameters in a Set and an
   `.adv` preset, including nonzero roots 1, 7, and 11 and a mix of
   hidden/visible slots. Repeat in both FIFTHS and CHROMATIC; save once while
   notes are lit. Reload both ways: every control, ROOT, ordering, and polygon
   must restore, with no phantom lights or replayed notes. Switch order after
   recall and step each root once: roots are preserved by the switch and then
   move one position in the newly selected ordering.
4. Load another preset while holding notes. Repeat with transport stopped and
   running. Check that reset preserves visibility and other restored values.
   After releasing/replaying notes, highlighting must work normally.
5. Duplicate the device and use two instances with different settings. Confirm
   independent controls, saved state, and highlights. Remove/replace an
   instance during a fade and inspect Console for leftover callback errors.
6. Recall a preset saved with the old SCALE menus on the updated device.
   Compare all ten values, including hidden scales and nonzero roots.
   Check an existing Set with automation on Scale 1–3 and Transpose 1–3.
   Confirm that indices 0–7 select the same names, transpose values keep
   their semitone meaning and the Scales bank retains its assignments.
   Automate Hide 1–3 and verify that Shown (0) lights ON and Hidden (1)
   dims to OFF for the matching slot.
   Verify that you are testing the draggable fields. A Set can retain the
   old embedded UI even after the package is updated.

## Standalone check

Follow the [distribution guide](../../docs/distribution.md) and load the frozen
copy with the development package off Max's search path.
Check the Console, controls, MIDI passthrough, highlights, and Set and preset recall.
