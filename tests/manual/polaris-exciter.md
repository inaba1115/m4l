# Polaris Exciter host test

Record the source commit, Live and Max versions, operating system, and results.

With Live's Info View open, hover over the three dials and TRIGGER with
Noise selected. Check the help text. Repeat with Info View closed. No yellow
tooltip should appear in either case.

## Setup

1. Follow the [package setup](../../docs/development.md#install-for-development). Refresh
   both the `.amxd` and `code/polaris.exciter.gendsp`; use one package copy.
2. Open Ableton Live with Max for Live available.
3. Create a MIDI track and load `devices/Polaris Exciter.amxd`.
4. Add a spectrum analyzer or a strongly resonant audio effect after it.

## Checks

- Loading the device produces no Max Console errors.
- At normal and enlarged Live zoom, check the dark 440 × 169 panel, title,
  aligned labels and readouts. Check focus, the TYPE menu and the longest
  values (`100%`, `2000.0 ms`) for clipping or overlap.
- Hold TRIGGER. Confirm cyan press feedback, one full-velocity burst and
  no repeats. Release it and check that the button returns to idle without
  retriggering or stopping the burst. Repeat before the first MIDI note,
  after a low-velocity note and after Note Off.
- A MIDI Note On produces output. At a 1000 ms Noise / Pluck duration, play a
  100 ms note: Note Off must neither retrigger nor cut off the burst.
- `Impulse` produces a single click-like excitation.
- `Noise` produces a finite noise burst.
- `Pluck` produces a noise burst with a linear decay.
- Set DURATION to 250.5 ms in Noise. Select Impulse and check that the
  dial dims, the label reads DURATION OFF and dragging cannot change
  the value. Switch to Pluck and confirm the same value is editable.
- Automate DURATION in Impulse. Check that the readout follows automation
  while each excitation stays one sample long. Switch back to Noise and
  confirm the current duration applies. Automate TYPE across all three
  modes and verify the dial and label follow without triggering a burst.
- In Noise mode, hover over LEVEL, DURATION and VEL AMOUNT. Drag each
  dial vertically with and without Shift. Check that the readout below
  the dial updates and no duplicate value pops up during hover or drag.
  Verify the duration readout at 1.0 ms, 250.5 ms and 2000.0 ms.
- Use an Impulse MIDI clip alternating velocity 32 and 127, with no downstream
  effects and notes at least one second apart. At `VEL AMOUNT = 0%`, both have
  equal peaks. At `100%`, velocity 32 has about one quarter the peak of 127
  (approximately 12 dB lower). Record the audio if the meter is too fast.
- At `VEL AMOUNT = 50%`, the low-velocity note is louder than at 100%, but still
  quieter than the velocity-127 note. Velocity-127 notes and manual triggers
  do not change when this knob changes.
- `Level = 0%` is silent.
- Doubling LEVEL from 25% to 50% doubles both low- and high-velocity peaks.
- The three readouts show LEVEL and VEL AMOUNT in percent and DURATION in ms,
  update while dragging, and remain legible without overlaps.
- Sweep LEVEL and VEL AMOUNT through 0%, 50%, and 100%. Each readout must follow
  its own dial, including visible digits (not just `%`), and Max Console must
  not report `comment: doesn't understand "%"`. Repeat with Live automation
  and after restoring saved values. At load, the defaults must show 50% and
  100% respectively. Confirm there is room for all three digits of 100.
- All three dials remain legible at minimum, middle, and maximum values.
  Their ring and needle use native colors without explicit overrides.
- Parameter changes can be automated from Live.
- Save a Live set with non-default parameters, close/reopen it, and confirm the
  controls, value readouts, and sound agree. Repeat with a device preset.
  Include Impulse with a saved duration, then switch to Pluck. Check an
  older Set with automation on all four parameters. Recall must be silent.
- Left and right outputs are identical.

## Standalone check

Follow the [distribution guide](../../docs/distribution.md) and load the frozen
copy with the development package off Max's search path.
Check manual and MIDI triggers, all three burst types, readouts, and recall.

## Known constraints

- Excitation is monophonic by design: simultaneous Note Ons retrigger one shared
  burst generator.
- The device UI does not expose a noise seed.
- Final sound and UI checks require Live / Max and are not covered by repository
  validation.
