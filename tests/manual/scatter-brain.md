# Scatter Brain host test

Record the source commit, Live and Max versions, operating system, and results.
Refresh the whole package and insert a fresh instance before testing.

## Load, display, and controls

1. Load before a sustained synth with a short release. Confirm MIDI Effect
   classification, no missing-file/drawing/Live API errors in Max Console,
   and readable black/cyan controls. Use a MIDI monitor for counts and velocity;
   an instrument's voice limit can be lower than the generated chord size.
2. Confirm defaults: SEED 1, MODE Random, RADIUS 20%, LOW 0, HIGH 127, ROOT C,
   SCALE Major. Check the SEED, MODE and RADIUS row above LOW, HIGH,
   ROOT and SCALE. Confirm the top-right PANIC button is readable at rest
   and on press, then returns to its resting state. Check Diminished and
   Messiaen 3 for clipping at each zoom level.
   RADIUS must show its numeric value, with `%` in the label above it; LOW/HIGH
   must show note names C-2/G8 (MIDI 0/127).
   The plot must be a horizontal golden-ratio rectangle and circles must look
   round, including when only part of a circle is visible at an edge.
3. Drag MODE, ROOT, and SCALE vertically through every option, including both
   endpoints. Check the displayed names and actual behavior agree. Exercise
   numeric entry/dragging and limits for SEED 0/999999, RADIUS 0/200%, and
   LOW/HIGH 0/127. Confirm all 128 point positions exist with Chromatic selected.
4. Change SEED from 1 to 2 and back: the exact original positions must return.
   Change ROOT, SCALE, LOW/HIGH, MODE, and RADIUS: positions must not move.
   Narrow the range and check that an in-scale pitch outside LOW/HIGH
   becomes a small gray point. Eligible pitches should be cyan and held
   pitches larger and brighter. Compare the three markers below the plot
   with the actual points. Filtered, Eligible and Held should all use the
   same gray, regular-weight text. Hover over points near the edges and
   check that the note name and MIDI number align with the right edge of
   the plot. Check a long readout such as F#8 [126] at each zoom level.
   The legend should stay fixed on the left with a clear gap before the
   pitch. Move off the point and check that only the pitch clears.
5. With Live's Info View open, pause over the plot, each of the seven
   parameters and PANIC. Check that help appears in Info View and no
   yellow tooltip opens. Repeat with Info View closed.

## Modes and filtering

1. Set Note, Chromatic, RADIUS 0, LOW 0, HIGH 127. Play several pitches,
   including 0 and 127. Each must produce exactly its own pitch and a center
   at its assigned point. Set LOW = HIGH = 60, then play 61: its center must
   still use point 61, while output is silent unless the radius reaches 60.
2. With Note and RADIUS 200%, play one input: output must contain every
   eligible pitch once. Test LOW = HIGH, both endpoints, and crossed LOW/HIGH
   values. Select each scale with ROOT C, then another root; compare output
   pitch classes with the table in [scale definitions](../../docs/devices/n-circles.md#scale-definitions).
3. In Tile, play 0, 15, 16, and 127. Their centers must be in the top-left,
   top-right, second-row left, and bottom-right cells respectively. Check the
   16 × 8 grid and that a filtered input still selects its cell.
4. In Random, repeat one input pitch with releases between attacks. Centers
   should move independently of the fixed point layout, including near edges.
   Changing/restoring SEED must reproduce positions without promising a repeat
   of the random center sequence.
5. Use a small radius and restricted filter to create an empty selection.
   Confirm no fallback input note is emitted. Check points at the far edge
   are never selected by wrapping a circle across the rectangle boundary.

## Gate duration, overlap, and snapshots

1. Use LOW = HIGH = 60, Chromatic, and RADIUS 200%. Send input 48 at velocity
   40, then hold input 52 at velocity 110. The output must contain one Note On
   for pitch 60 at velocity 40. Release 48: no Note Off yet. Release 52: exactly
   one Note Off. Repeat while releasing 52 first; only the final release stops 60.
2. Repeat with positive Note Ons followed by zero-velocity Note Ons. Repeated
   input attacks on the same channel/pitch must require matching releases
   in FIFO order. Where Live routing permits, repeat across two channels;
   each channel must have independent ownership and initial velocity.
3. Hold a chord, then change every parameter, including SEED. The old chord
   and circle must remain until their original input release; its output-point
   overlay must keep the old positions. A second input must use the new
   settings. Check both release orders and multiple simultaneous circles.
   Verify that gray rings mark the previous positions until release. Hover
   over the new map while the old chord is held. Check the pitch below
   the plot, HELD FROM PREVIOUS SEED below the controls and MIDI 60 = C3
   at the lower right. Release the last input from an earlier seed while
   hovering. Only the previous-seed notice should disappear.
4. Hold a nonempty chord, change the filter so the next input is silent, then
   play/release that input. Its release must not stop the older chord. Repeat
   after changing MODE and with several repeated input pitches.
5. Compare CC, pitch bend, pressure, and program changes through a MIDI
   monitor where routing permits. Sustain must pass through; releasing the
   input ends the displayed gate while pedal sustain can keep audio sounding.
   Release sustain before evaluating gate length. Where available, check
   running status, realtime interleaving, and SysEx without corrupted output.

## Saving and lifecycle

1. Save both a Live Set and an `.adv` using nondefault values for all seven
   parameters. Reopen each: values and exact seed layout must return, with no
   restored chords or circles. Try every MODE and save SEED 0 as well.
2. Automate each parameter and confirm its effect begins at the next Note On.
   Automation must not release an already held chord. PANIC and performance
   overlays must not appear as saved automation parameters. Duplicate the
   device and confirm parameter/layout state remains independent.
3. Recall another preset while holding a chord, then release all input keys.
   The old output must stop; the saved settings must appear without a new
   attack. Play again and confirm normal gate/release behavior resumes.
4. Play while transport is stopped. Start/stop while holding notes, then test
   PANIC, device bypass, containing-rack bypass, re-enable, removal, and
   replacement. Check note cleanup and sustain-off delivery, no replay on
   re-enable, and no Console errors. Release held keys before playing anew
   after each reset; explicitly record host delivery limitations.
5. Send All Notes Off / All Sound Off on one input channel during a held
   chord; its state must clear. Send a fresh Note On/Off on that channel and
   pitch and confirm it releases normally. Check unaffected channels where
   routing permits. Repeat PANIC with sustain held to verify audio cleanup.

## Standalone check

Follow the [distribution guide](../../docs/distribution.md) and load the frozen
copy with the development package off Max's search path.
Confirm the shared model loads for both the UI and MIDI engine. Check the
Console, layout, enum dragging, seed reproducibility, all three modes, note
overlap and velocity, Set and preset recall, and lifecycle cleanup.
