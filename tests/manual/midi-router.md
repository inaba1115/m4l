# MIDI Router host test

Record the source commit, Live and Max versions, operating system, and results.
Record the downstream instrument used for voice and lifecycle checks.

With Live's Info View open, hover over INPUT NOTE, MODE, PANIC and the
controls available in each routing mode. Check the help text. Repeat with
Info View closed. No yellow tooltip should appear in either case.

## Load and defaults

1. Update the whole package and load `devices/MIDI Router.amxd` before a
   sustained polyphonic instrument. Confirm Live identifies it as a MIDI
   Effect and Max Console shows no missing-JS, project, or Live API errors.
2. Confirm the black/cyan interface is fully visible. Defaults are INPUT C3,
   UNICAST, OUTPUT C3. A C3 note must pass with unchanged channel, Note On
   velocity, Note Off velocity, and audible gate timing. Other notes pass.
3. Select each mode. Only that mode's controls should be visible: none for
   Drop; one output for Unicast; eight enable/note pairs plus RANDOM for
   Multicast; LOW/HIGH plus RANDOM for Broadcast. INPUT NOTE, MODE, and PANIC
   remain available. There must be no stale labels, overlaps, or clipped text.
4. At 100% and a larger zoom, check that the upper-right PANIC button,
   INPUT NOTE and MODE stay fixed. Try C#-2, C3 and G8 in the numbered
   slots. Check each ON / OFF button against the pitch directly below it.
5. Hold a Multicast note, switch to Unicast and automate a hidden slot's
   pitch and enable state. Release the note. Only the original destinations
   should receive Note Off. Return to Multicast and check that the next
   attack uses the updated slot settings.

## Four routing modes

1. **Drop:** play INPUT NOTE and a neighboring note together. Only INPUT NOTE
   is silent. Its release must not cut the neighboring note.
2. **Unicast:** route C3 to several output pitches in turn. The pitch changes,
   while attack velocity, release velocity, MIDI channel, and note length stay
   unchanged. Test both an ordinary Note Off and velocity-zero Note On release.
3. **Multicast:** enable slots 1, 3, and 8 and choose three distinct pitches.
   RANDOM Off must sound all three. Disable one while the chord is held: the
   original three still release, and the next attack uses only two. Enable the
   same pitch in two slots and confirm it is emitted once. With all slots Off,
   matching notes are dropped while other notes pass.
4. Turn Multicast RANDOM On. Repeated attacks should select one enabled distinct
   pitch at a time. Each release must match its attack even if RANDOM, MODE, or
   slot values change while held.
5. **Broadcast:** set LOW C3 and HIGH C4. RANDOM Off must produce the inclusive
   13-note chromatic cluster; one input release must stop the whole cluster.
   Check single-note LOW=HIGH and endpoint 0–127. Cross LOW/HIGH and confirm the
   engine consistently treats the smaller value as the lower endpoint without
   rewriting either displayed/saved control.
6. Turn Broadcast RANDOM On. Repeated attacks choose exactly one pitch inside
   the inclusive range. Its release follows that choice after range edits.

## Ownership and changes while held

1. In each mode, hold INPUT NOTE and then edit every relevant parameter,
   including INPUT NOTE itself. The held attack must release its original
   output destination(s); new attacks use the new settings.
2. Send overlapping Note Ons for INPUT NOTE on one channel, using RANDOM so the
   destinations differ. Releases pair in FIFO order without stuck notes.
3. Repeat the same pitch on two MIDI channels. Their routing and releases stay
   independent and retain the respective channels.
4. Route INPUT NOTE onto the pitch of a simultaneously held pass-through note.
   Observe/document the downstream instrument's same-pitch behavior. This is a
   MIDI 1.0 collision limitation, not proof of independent voices.

## Lifecycle, passthrough, and recall

1. While routed notes are held, click PANIC, stop Live, disable/re-enable the
   device, and disable/re-enable a containing rack. Tracked output notes must be
   released with no hangs. PANIC/cleanup also sends sustain-off, all-sound-off,
   and all-notes-off on every seen input channel, so confirm that unrelated
   pass-through notes on those channels stop too. Release physical keys before
   playing a fresh same-pitch note; a late old release is passed unchanged and
   remains an unavoidable MIDI 1.0 collision. Live playing with transport
   stopped should still accept fresh input.
2. Remove the device and reload a preset while notes are held. Check for stuck
   notes. These delivery cases cannot be guaranteed by Node tests.
3. Test sustain, modulation, pitch bend, pressure, program changes, realtime
   clock, and any SysEx used in the setup. They pass without pitch routing.
4. Enter distinctive values in every mode, including all eight Multicast slots
   and both RANDOM flags. Switch modes repeatedly; values must remain. Save a
   Set and device preset, reopen/load them, and confirm every value and current
   mode restore with the correct group visible and no stale held-note state.
5. Automate MODE and all numeric/toggle parameters. A held input keeps its
   attack-time route; later attacks follow automation. Check that hidden
   parameters remain automatable and saved.
6. With Broadcast 0–127, test the maximum note fan-out and release against the
   intended instrument. Check practical CPU, polyphony, MIDI scheduling, and
   voice-stealing behavior.

## Standalone check

Follow the [distribution guide](../../docs/distribution.md) and load the frozen
copy with the development package off Max's search path.
Check all four modes, control visibility, PANIC, and full parameter recall.
