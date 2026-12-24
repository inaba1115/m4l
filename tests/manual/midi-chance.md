# MIDI Chance host test

Record the source commit, Live and Max versions, operating system, and results.

With Live's Info View open, hover over the four dials and PANIC. Check the
help text. Repeat with Info View closed. No yellow tooltip should appear in
either case.

## Load and first sound

1. Update the whole package and load `devices/MIDI Chance.amxd` onto a MIDI
   track **before** an instrument. Start with an ordinary sustained synth so
   stuck notes are easy to hear. Then try Polaris Exciter followed by Modal.
2. Confirm this is a MIDI Effect, not an Instrument or Audio Effect, and the
   full 416 × 169 interface is visible. Check Max Console for missing JS,
   unknown messages, Live API errors, and project-name errors.
3. Defaults should be Chance 100%, Repeats 1, Interval 100 ms, Vel Random 0%.
   Notes and velocities should pass unchanged. Changing each control must
   update its numeric readout; static unit labels must not cause `%` errors.
4. At 100% and a larger Live zoom, check that only MIDI CHANCE and PANIC
   appear above the divider. Hover over REPEATS with Info View open and
   confirm the explanation includes the first attack.
5. Sweep the four dials from minimum to maximum. Check the arc direction,
   column alignment and spacing. VEL RANDOM, 100%, 8× and 500 ms must fit
   without clipping. Only the readout below each dial should show the value
   during a drag. Check that PANIC lights on press and releases on mouse-up.

## Probability, repeats, and velocity

1. At Chance 0%, new notes produce no sound. Their releases must not stop an
   earlier accepted note. Change to 100% while that note is held and release
   it: its Note Off must still arrive regardless of the current Chance value.
2. At 50%, play a repeating clip. Some original Note Ons pass and some do not;
   this is random, not an alternating pattern or a fixed sequence on reload.
3. Hold a note for one second at Repeats 4 / Interval 100 ms. Expect four total
   attacks, approximately at 0, 100, 200, and 300 ms. After the fourth attack,
   the note remains held until its original release. Release before 100 ms:
   only the first attack should occur and no later repeat should leak out.
4. Change Chance/Repeats/Interval/Vel Random while a note is held. That note
   keeps its captured settings; the next original Note On uses the new values.
5. At Vel Random 0%, soft/hard playing is preserved. Raise it and listen for
   varying attack levels; velocities remain positive. With Exciter, set its
   VEL AMOUNT to 100% for this test. Keep its LEVEL fixed.

## Note lifetime and stopping

1. Hold a chord with repeats enabled, release its notes at different times,
   and verify each stops independently. If testing with external routing,
   repeat the same pitches on two MIDI channels.
2. Test overlapping copies of the same pitch. The newest accepted Note On
   retriggers that pitch. Releasing the older note must not cut the newer one.
   MIDI 1.0 has no note IDs: this device assigns same-channel/pitch releases
   in arrival order (FIFO). Avoid assuming independent same-pitch voices.
3. Stop Live during repeats. Pending repeats and output notes must stop.
   Play live with transport stopped: new notes should still work.
4. Disable/re-enable the device during a held note and during repeats; also
   disable/re-enable a containing rack. There must be no leftover repeats or
   hanging notes. While bypassed, Live's normal MIDI path should still work.
5. Use PANIC during a chord, with sustain pedal down, and during repeats.
   The device releases held notes and sends sustain off / all sound off /
   all notes off on channels it has seen. It also clears ownership history:
   fresh notes must end normally even if old individual Note Offs never arrive.
   Release keys before restarting after PANIC; a late old same-pitch release
   cannot be distinguished from the new note's release in MIDI 1.0.
6. Reload a preset or remove the device during repeats and check for lingering
   notes/tasks. These host lifecycle cases cannot be guaranteed by Node tests.

## Other MIDI and recall

1. Check sustain, pitch bend, modulation wheel, pressure, program changes, and
   any MIDI clock/SysEx routing used in your setup. These are not subject to
   Chance. Panic/stop intentionally releases sustain on used channels.
2. Save non-default values in a Set and a device preset. Close/reopen or load
   a fresh copy: all four controls and labels should restore without replaying
   held notes or old repeats. Random outcomes need not repeat.
3. Put two instances on separate tracks with different settings. Reload and
   verify their settings and pending notes remain independent.
4. Automate the four numeric controls during a clip and check that new notes
   follow the values. Check CPU/timing with the amount of polyphony you use;
   JavaScript Task callbacks can be late under load and INTERVAL is not tempo sync.

## Standalone check

Follow the [distribution guide](../../docs/distribution.md) and load the frozen
copy with the development package off Max's search path.
Check first sound, repeats, stop, bypass, and saved controls.
