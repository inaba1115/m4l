# Note Memory host test

Record the source commit, Live and Max versions, operating system, and results.
Refresh the whole package and insert a fresh instance before testing.

With Live's Info View open, hover over both keyboard rows, VELOCITY, LENGTH,
PLAY and CLEAR. Check the help text. Repeat with Info View closed. No yellow
tooltip should appear in either case.

## Load and keyboard interaction

1. Load before a sustained synth with a short release on a MIDI track. Confirm
   MIDI Effect classification and no missing-file, drawing, or Live API errors
   in Max Console. Both piano rows and PLAY/CLEAR must be visible and readable.
2. Confirm all keys initially unselected, VELOCITY 100, and LENGTH 500 ms.
   The upper row covers MIDI 0–59 (C-2–B2); the lower covers 60–127 (C3–G8).
   Check that the rows start at the same left edge and that octave labels
   align. Hover over the last upper key and the first lower key. Confirm
   B2 [59] and C3 [60] beside the upper row. Moving away clears the hover
   name and number while the selection count remains visible.
3. Click B2, C3 and C#3. Check for three selected pitches and no MIDI output.
   Both sides of C#3 should toggle only C#3. Just below it, the left side
   should toggle C3 and the right side D3. Check C-2 and G8 too. Click the
   gap between rows and the SELECTED area. Neither should edit the selection.
4. Select notes in both rows and press CLEAR. Every selected key must turn off.
   Drag VELOCITY/LENGTH and test typed values and both bounds: 1/127 and
   1/10,000 ms. Confirm that the fields and PLAY/CLEAR align on one line
   above the keys and that the largest values and units fit at each zoom level.

## MIDI memory and passthrough

1. Compare input/output notes, velocities, channels, CC, pitch bend, pressure,
   and program changes where Live routing permits. Record tested types.
   Input values and message order must remain unchanged.
2. Play C3, E3, and G3, then release them. All three must remain cyan. Repeated
   Note Ons must not require extra clicks to deselect; zero-velocity Note On
   must not select a new key or erase an existing selection.
3. Play C2 and C3: only those exact pitches should light, independently. Where
   channel routing permits, play the same pitch on two channels: it must still
   be one selection. Sustain, pitch bend, and channel-mode messages must not
   erase or transpose memory.
4. Deselect a held input note by clicking it; release it and check it remains
   unselected. Play it again and confirm it returns. CLEAR while holding input
   notes must forget them without sending generated Note Offs or blocking input.
5. Where the host permits, exercise running status, realtime interleaving, and
   SysEx while using PLAY. Generated messages must not split a SysEx message;
   pending playback must use the latest clicked snapshot after the safe boundary.

## Playback and retrigger

1. With no selection, press PLAY: there must be no output. Select a chord across
   both rows; PLAY must generate exactly those pitches on channel 1 with the
   selected velocity and matching releases after approximately LENGTH.
2. Set LENGTH to 5,000 ms and PLAY. Change selection, velocity, and length while
   the chord sounds. Its notes and original release deadline must stay intact;
   the next PLAY must use the new values.
3. PLAY a long chord, then PLAY a different nonempty chord before it ends.
   In a MIDI monitor, confirm all old releases precede new attacks and that the
   old timer does not prematurely release the new chord. Repeat quickly with
   the same pitches and check no stuck generated gates remain.
4. Select B2, C3 and C#3, set LENGTH to 5,000 ms and press PLAY. Deselect
   C#3, press CLEAR, then press PLAY with no keys selected. Check that the
   count stays at 0 / 128 and all three original Note Offs arrive at the
   original deadline. No new notes should appear.
5. Check minimum/maximum pitch, velocity, and length; select all 128 notes for
   an output-count check using a monitor (a synth may have a lower voice limit).
   Sustain may extend audible output beyond Note Off; release it before
   evaluating gate length. Record same-channel/pitch input collisions as the
   documented MIDI limitation, not proof of independent note ownership.

## Saving, recall, and lifecycle

1. Save both a Set and an `.adv` with a mixed selection spanning MIDI 0, 59,
   60, and 127 plus nondefault velocity and length. Reload each: the exact
   selection and parameters must return without generating any notes.
2. Save an empty selection and reload it over a populated one. No stale keys
   may remain. Recall a different preset during a long generated chord:
   the old gates must release, the new memory must appear, and no automatic
   new attack may occur. Repeat while transport is running and stopped.
3. PLAY while transport is stopped. Start then stop transport during a long
   generated chord: owned notes must release and memory must remain. New PLAY
   must still work while stopped; subsequent transport start must not replay.
4. Disable/re-enable the device and its containing rack during a long chord.
   Check cleanup delivery, preserved memory, and no replay on enabling. Remove
   or replace an active instance and check the Console and downstream stuck
   notes; document any host delivery limitations explicitly.
5. Automate VELOCITY/LENGTH and check changes affect the next attack only.
   Selection and PLAY/CLEAR must not appear as automation parameters. Duplicate
   the device, alter each memory, and confirm independent persistence/playback.

## Standalone check

Follow the [distribution guide](../../docs/distribution.md) and load the frozen
copy with the development package off Max's search path.
Check the Console, both keyboard rows, MIDI memory and passthrough, playback,
retriggering, Set and preset recall, and lifecycle cleanup.
