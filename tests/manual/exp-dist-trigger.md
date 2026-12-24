# Exp Dist Trigger host test

Record the source commit, Live and Max versions, operating system, and results.
Record the audio buffer size. Use moderate monitoring volume.

With Live's Info View open, hover over RUN, PANIC and the five numeric
fields. Check the help text. Repeat with Info View closed. No yellow tooltip
should appear in either case.

## Load and first sound

1. Update the whole package, not only the `.amxd`. Load
   `devices/Exp Dist Trigger.amxd` on a MIDI track **before** a sustained synth
   with a short release. No MIDI clip is needed. Initially avoid sustain pedal,
   upstream notes, and audio delay/reverb so gate behavior is easy to hear.
2. Confirm it is a MIDI Effect, not an Instrument/Audio Effect. The full
   560 × 169 panel should be visible without clipped labels or overlapping
   controls. RUN and PANIC must remain legible while idle. Check Max Console
   for missing JS, unknown messages, project errors, and Live API errors.
3. Defaults must be RUN Off, UNIT TIME 10 s, EVENTS / UNIT 10, PITCH 60/C3,
   VELOCITY 100, and LENGTH 250 ms. Check that the derived readout shows
   lambda 1/s and mean interval 1 s. A fresh device must not start itself.
4. With Live stopped, turn RUN On. The first event has a random delay; it is
   not required to occur immediately or exactly one second later. Leave it
   running long enough to hear irregular spacing, clusters, and gaps.
5. Change PITCH and confirm the next notes change pitch on the synth. Change
   VELOCITY with a velocity-sensitive patch. Confirm LENGTH changes the next
   note's gate. Then optionally use Polaris Exciter and Modal: Exciter ignores
   Note Off and its noise/impulse output is not tuned by PITCH.

## Layout and readouts

- At 100% and a larger zoom, check all five inputs, including 120.00 s,
  128.00 events, C#-2, 127 velocity and 10000.0 ms. Check that the RATE
  and MEAN WAIT values and units fit at both rate limits.
- With UNIT TIME = 10 s and EVENTS / UNIT = 5, expect 0.5 events / s and
  a 2 s mean wait. Drag the two readouts below the divider. Neither should
  accept input or change the settings.
- Hold a different incoming note on channel 2. Use PANIC at the upper right
  while RUN ON is waiting and again during a generated gate. RUN should
  turn off in both cases. The incoming note should last until its own release.

## RUN button behavior

1. Update the complete branch and replace the old device with the rebuilt
   `.amxd`; reloading only JavaScript cannot replace its native UI object.
   Compare RUN with the first VISIBILITY button in N Circles at 100% and
   a larger zoom. Check for the same flat fill and outline in both states.
   **RUN OFF** should have light text on a solid dark background.
2. With Live stopped, click and release RUN once. On mouse release, expect
   **RUN ON** in dark text on solid cyan. Move the pointer away and confirm
   that the fill stays cyan even during a long silent interval.
3. Click and release it again, both while waiting for the first event and
   while a note is held. It must return to dark RUN OFF, release its held note,
   and cancel future generated notes. Wait several seconds to check that no
   old callback retriggers it. Repeat start/stop several times.
4. While RUN ON, edit each numeric parameter and wait through several events.
   The button must remain RUN ON; parameter changes must not flip it back.
5. Stop using PANIC, Live transport stop, device/rack bypass and preset recall.
   Each must return the display to RUN OFF. After re-enabling the device/rack,
   the next explicit RUN click must start, and the following click must stop.
6. Test a rapid pair of complete clicks and a press-drag-release outside the
   button. Generation and its final displayed state must stay in agreement.

## Rate and parameter updates

1. Compare UNIT TIME 10 / EVENTS 10 with UNIT TIME 20 / EVENTS 20: both show
   lambda 1/s and mean 1 s. They need not produce identical random notes.
2. Set UNIT TIME 10 / EVENTS 2.5: lambda should be 0.25/s and mean 4 s.
   Fractional expected counts must be accepted. There is no reset or stop at
   the end of ten seconds and no guarantee of 2 or 3 events in each window.
3. Start with a low rate, then raise it while waiting. The new waiting time
   should start from the edit, without an obligatory immediate attack or a
   leftover event from the old timer. A random long gap alone is not a failure.
4. Automate UNIT TIME / EVENTS slowly, then rapidly. Confirm controls and the
   derived readout stay in agreement and generation remains stoppable. Rate
   edits redraw the pending wait; frequent edits can postpone attacks.
5. With LENGTH 5000 ms, change LENGTH to 50 ms during an active note and then
   change pitch. The held note retains its old deadline and pitch until it is
   released or superseded; subsequent attacks use the new settings.
6. Check all five minimum/maximum values and typed fractional rate values.
   At high rates, monitor CPU and captured MIDI timing before increasing
   density further. The 1280/s extreme is not a throughput guarantee; delayed
   callbacks must not unleash a queue of catch-up attacks after a UI stall.

## Generated Note Off ownership

1. Capture output using a MIDI monitor or another MIDI track where possible.
   Set UNIT TIME 1 s / EVENTS 10 / LENGTH 1000 ms. Every retrigger must show
   the previous generated Note Off before the next generated Note On.
2. While this is running, change PITCH from 60 to 64. Verify Note Off 60 is
   sent before Note On 64 when an old note remains held. No note 60 should hang.
3. Verify old release timers do not release later retriggers early. After each
   new Note On, release occurs at its own LENGTH deadline or at the next
   event/stop, not at a deadline belonging to an earlier note.
4. Return to low density and a short LENGTH. Isolated notes should release
   without requiring another event. Pitch/velocity/length edits must not
   retrigger immediately by themselves.
5. Try a synth with a long release, and then a delay. Audio tails may overlap:
   only generated MIDI gates are monophonic, not the complete audio output.

## Stop, bypass, and cleanup

1. Turn RUN Off during a note and during a long pending wait. The generated
   note must receive Note Off and no old timer may emit a later attack. Turn
   RUN On again: it begins with a newly randomized interval.
2. Repeat using PANIC. Confirm it also leaves RUN Off. Use it during very
   dense generation and ensure the interface remains responsive.
3. While Live is playing, turn RUN On and then stop Live. RUN must go Off and
   the held generated note must release. Restart Live: RUN stays Off. Manually
   enable RUN with transport stopped and verify generation still works.
4. Disable/re-enable the device while a note sounds and while it waits. Repeat
   by disabling a containing rack. Generated notes and callbacks must not
   survive the stop; re-enabling must not silently restore RUN On. Check Live's
   normal passthrough path while the MIDI effect is bypassed.
5. Remove the device while holding a generated note and while waiting. Check
   for lingering notes. Repeat by replacing the device and loading a preset.
   Deletion/bypass delivery requires actual host verification.
6. If sustain is used upstream, separately check stop/pedal behavior on the
   intended instrument. Note Off does not by itself cancel an audio release,
   and shared-channel controllers affect both upstream and generated notes.
   Stop releases the owned note only, without injecting sustain-off or
   channel-wide all-notes-off messages that could silence upstream voices.

## MIDI passthrough

1. With RUN Off, pass notes, zero-velocity Note Ons, CCs, pitch bend, program
   changes, and pressure. Verify their message values/channels are unchanged.
2. Run the generator while passing notes on another pitch or channel. Monitor
   Note Ons and Note Offs: generated notes must not corrupt incoming messages.
   Avoid using the selected generated pitch on upstream channel 1; the shared
   MIDI channel/pitch carries no source ID and its releases cannot be isolated.
3. If raw MIDI tooling is available, send running-status channel messages
   interleaved with clock/realtime bytes. Monitor complete, correctly framed
   output messages despite generated status bytes between upstream messages.
4. Test the SysEx routing used in your setup. A SysEx transmission must not
   contain generated channel-message bytes. Generation waits for the end;
   once completed it must not produce a backlog burst. Include a stop while
   SysEx is in progress and check eventual cleanup after the message ends.
   Not all Live routing paths expose arbitrary SysEx; record untested cases.

## Saving and multiple instances

1. Save non-default values for all five numeric parameters in a Set and a
   preset while RUN is On. Reload both ways. Values and derived readouts must
   restore, but RUN stays Off and no old note or waiting task is replayed.
   Check that the first click starts a fresh wait and the next click stops
   it. Repeat with a Set from the previous version.
2. Duplicate the device or use two instances on separate tracks with different
   settings. Confirm independent saved values, waiting tasks, and cleanup.
   Random outcomes are not stored or expected to repeat across reloads.
3. Automate pitch, velocity, and length as well as the two rate controls.
   Confirm the native values, UI readouts, and subsequent MIDI output agree.
   Verify that RUN is absent from the automation list and parameter bank.

## Standalone check

Follow the [distribution guide](../../docs/distribution.md) and load the frozen
copy with the development package off Max's search path.
Check first sound, short and long notes, stop, bypass, deletion, and recall.
