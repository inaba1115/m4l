# Polaris Modal host test

Record the source commit, Live and Max versions, operating system, and results.
Record the sample rate and any failures.

With Live's Info View open, hover over the pole editor, both FINE strips and
each global numeric field. Check the help text. Repeat with Info View
closed. No yellow tooltip should appear in either case.

## Generator Settings persistence

1. Update the whole package and load the rebuilt Modal `.amxd` in a new test
   Set. The **Generator Settings** parameter must be Blob / Stored Only,
   Parameter Mode enabled, Initial Enable off. Existing pole/range/global
   parameters remain present.
2. Generate and hand-edit a layout. In SCALE change N, Root, Scale, and Octaves
   without pressing GEN; also change the keyboard page and LINEAR Lo/Hi.
   Save/reopen: those choices and the hand-edited poles must return independently.
3. Set a different CIRCLE N and LINK style, leave CIRCLE selected, save/reopen.
   The view and guides should return automatically, along with the separate
   LINEAR/SCALE N. GEN must still be required to apply staged choices.
4. Exercise ± and completed drags, including a drag back to its starting
   value. Switch to KEYBOARD and save again to check the selected view.
5. Repeat with device presets and two instances with different choices.
   Old presets lacking Generator Settings use LINEAR, N=8, CIRCLE N=5, STAR,
   root MIDI 48, Major, three octaves, and keyboard MIDI 48, while preserving
   saved poles, native globals, and any existing Lo/Hi state.

## LINEAR Lo/Hi persistence

1. Update the package and load the rebuilt `devices/Polaris Modal.amxd` into
   a fresh test Set. In Max's Parameters window, **Linear Range** should be
   **Blob / Stored Only**, with Parameter Mode enabled and Initial Enable off.
   Pole Layout, Generator Settings, and the six global parameters remain.
2. Change Lo to `123.45` and Hi to `4.8k` using numeric entry. **Do not press
   GEN.** Save the Set, close it, and reopen it at the same sample rate.
   Lo/Hi must retain 123.45 / 4800 Hz while the existing poles remain unchanged.
   Use Option/Alt-click to inspect full Hz precision hidden by compact labels.
3. Repeat with − / +, a completed drag, and double-click resets to 220 / 1760.
   A click without movement or a drag returned to its starting position must
   not alter the saved range. Check both Set and device-preset saving.
4. Generate and hand-edit a pole layout, then set a different Lo/Hi range
   without GEN. Save/reopen: the hand-edited poles and the independently staged
   range must both return. GEN should then explicitly apply the restored range.
5. At 96 kHz set Hi to `48000`, save, and reopen. Check startup with audio off,
   then enable audio: Hi must recover 48000 once the actual rate is reported.
   At 44.1 kHz, a recalled larger value is limited to 22050 for display/GEN;
   recall and sample-rate changes do not overwrite the stored Hz pair. An
   explicit range edit saves the currently displayed pair.
6. Check reversed Lo > Hi, Lo = 0, and two instances with different ranges.
   Verify each instance recalls its own range without Console errors or
   unexpected tail clearing. Presets lacking Linear Range use 220 / 1760 Hz.

## Pole-layout persistence regression

1. Update the package including `devices/Polaris Modal.amxd`, then load that
   updated device into a **new test Live Set**. Refresh the whole device,
   since the persistence declarations live in the patcher, not JavaScript alone.
2. If inspecting the patch in Max, open **View > Parameters**. Verify a
   **Pole Layout** parameter exists with type **Blob**, visibility **Stored
   Only**, Parameter Mode enabled, and Initial Enable off. It must not be a
   Float or Hidden parameter. The six native global parameters remain present.
3. At a fixed sample rate, generate CIRCLE N = 5, then change one pair's
   frequency and radius. Also set nonzero Rotate/Transpose and record the
   visible positions, selected Hz/r values, and globals. Save the Live Set,
   close it, and reopen it. The layout and globals must match; the CIRCLE view
   and its guides must also return without pressing GEN.
4. Repeat with a new device preset: save it, load a fresh copy, and compare.
   Also test an empty layout after CLR and a full 16-pair layout. Use two
   instances with different layouts in one set to check isolation.
5. After reopening, edit only a pole, save again, and reopen again. This checks
   that pole changes notify storage independently of global parameter changes.
   Verify audio and plots follow the restored poles without needing GEN.

A layout absent from a previous save cannot be reconstructed from that file.
Create the test layouts anew with the updated device. If recall still fails,
record the parameter row above and whether the layout returns to four defaults,
becomes empty, or shows the correct positions with incorrect sound.

## Setup and load

1. Use `main`, or the relevant PR branch when reviewing, refresh the repository,
   and follow the [package setup](../../docs/development.md#install-for-development). Use one copy
   on Max's search path. Run `make check` if building locally.
2. Load `devices/Polaris Modal.amxd` after a host-verified Polaris Exciter on a
   MIDI track. Also prepare an audio track with a stereo source and a spectrum
   analyzer after Modal for comparison.
3. Open Max Console. Confirm there are no missing JavaScript files, unknown
   messages / attributes, project-name errors, or script exceptions.
4. Confirm that Modal loads as an Audio Effect, the full interface is visible,
   four default conjugate pairs appear, Radius reads 0.999500, and Output is 0 dB.
5. Feed a signal immediately after loading. Change Mode and verify that both
   Modal and All-pass produce wet output before using an editor or generator.
   Quiet impulse responses in Modal are expected from its conservative gain
   normalization; absence of output with a continuous input is not.

## Layout and pointer targets

- Check the panel at 100% and a larger Live zoom. Cycle through LINEAR,
  KEYBOARD, SCALE and CIRCLE. Check the title, pair selector, Messiaen 3,
  the lowest page (C-2), and both NYQ labels for clipping or overlap.
- Check that the GLOBAL labels, fields and FINE strips line up in both rows.
  Verify that All-pass, 0.999500 and -12000.0 Hz fit, including during edits.
  Click both ends of each strip and drag its center with and without Shift.
- Select a pair. Drag near both edges of each Hz and r field, then in the
  gap between them. Only the field under the pointer should change. The gap
  should leave both values untouched.
- In CIRCLE, select a pair near DC. Check that the selection ring and the
  0 label stay distinct. Compare the guides before and after ROTATE and
  TRANSPOSE, then check key lighting, click and Shift-click as described below.

## Stereo and basic controls

- Send only left input, then only right input. At 100% wet in each mode, output
  stays on the corresponding side. Check the silent side after old tails end.
- With identical left / right inputs and the same state, outputs agree.
- At Dry / Wet = 0% and Output = 0 dB, the dry input passes through. At 100%, only
  the chosen filter is heard. Sweep the blend and Mode under continuous input.
- With a low-level source, Output = −6 dB approximately halves amplitude and
  +6 dB approximately doubles it. Check the full −60 to +24 dB control range.
- CLR removes every pair. Empty Modal wet output is silent; empty All-pass wet
  output passes through. RESET restores four pairs and leaves global controls
  unchanged. Confirm wet output returns when pairs are added after CLR.

## Pole editor and generators

- On a fresh device, verify the keyboard spans C2–B4 (MIDI 48–83).
  The three C keys should read C2, C3 and C4. The KEYBOARD
  page selector, lower page label and default SCALE root should all read C2.
- Reopen an older Set or preset with page MIDI 60 and root MIDI 61.
  Check that the page starts at C3 and the root reads C#3. Verify that
  the original poles, frequencies and lit keys remain unchanged without GEN.
- At the lowest page, check C-2 (MIDI 0) on the selector and first key.
  Check that the root stepper fits C#-2 without clipping.
- Click empty z-plane space to add a pair, then select and drag either X.
  The conjugate follows; frequency and radius readouts update with the plots.
  Positions outside the unit circle clamp to a stable radius.
- Drag the selected Hz and r fields up, press Shift, continue upward and
  release Shift. Both values must increase more slowly with Shift. Toggling
  Shift while stationary must leave the value unchanged. Reverse direction
  at DC, Nyquist and both radius limits. The first inward movement must
  take effect. The effective radius stays in 0.05–0.99999.
- Use the selected/total arrows to reach overlapping pairs; Shift-click an
  active piano key to select it without removing the pair.
- Remove selected pairs using the DEL button, double-click, and
  Cmd/Ctrl-click. Selection remains valid after removing first, middle, and
  last pairs. No gesture creates more than 16 pairs.
- In LINEAR, start at N = 8. Drag the center up 12 pixels to reach 10.
  Press Shift without moving. N must stay at 10. Continue up 18 pixels
  to reach 11, then release Shift and drag down 6 pixels to return to 10.
  The poles and sound must stay unchanged until GEN.
- Repeat with CIRCLE N, KEYBOARD page and SCALE root, scale and octaves.
  Try 3 pixels up normally followed by 9 up with Shift for one step.
  Drag beyond either limit, then move back 6 pixels normally. The value
  should move one step away from the limit without a dead zone.
- In LINEAR, enter 330.125 Hz for Lo. Drag one step up and one step down
  with different sensitivities. Reopen the entry dialog and check the
  exact starting value. Repeat for Hi. Save and reopen a Set after a
  changed drag and verify the staged settings return without GEN.
- In LINEAR, set Lo = 100 Hz, Hi = 1000 Hz, N = 4 and press GEN. Confirm four
  equally spaced frequencies including the endpoints at zero global transforms.
  Check N = 1 and 16, and reversed Lo / Hi values.
- Change both LINEAR bounds, then double-click the central Lo value: Lo must
  return exactly to 220 Hz and Hi must stay unchanged. Double-click Hi to
  restore exactly 1760 Hz. Neither action changes poles or cuts tails until
  GEN. Release/move the mouse after the double-click and verify no stale drag
  undoes the reset. With N = 8, GEN now gives 220, 440, 660, 880, 1100, 1320,
  1540, 1760 Hz. The − / + ends still step rather than reset.
- Option-click (macOS) or Alt-click (Windows) the center of Lo, then Hi.
  Each should open its own numeric dialog prefilled with its current Hz value.
  Enter `220.5` for Lo and `1.76k` (also try `1.76 kHz`) for Hi, then OK.
  Values should update to 220.5 and 1760 Hz without changing the poles until GEN.
  With N = 3, GEN should now create 220.5, 990.25, and 1760 Hz at zero transforms.
- Open either input dialog and cancel after editing; the bound must remain
  unchanged. Try empty text, `NaN`, `Infinity`, and `220oops`: each must leave
  the bound unchanged without a Console error. Reopen to enter a valid value.
  A negative number clamps to zero; a value above Nyquist clamps to Nyquist.
- Verify normal double-click still resets each bound, Option/Alt-double-click
  does not reset, the − / + ends still step, and drag still works after either
  OK or Cancel. Repeat numeric entry with two devices to check isolation.
  Check input handling while audio runs and confirm keyboard entry goes to the
  dialog. Freeze and reload must retain the numeric-entry functionality.
- With Rotate and Transpose at zero, set Lo = 0 and Hi to Nyquist. At 48 kHz
  with N = 3, GEN must give exactly 0, 12000, 24000 Hz. Repeat at 44.1 and
  96 kHz, whose upper bounds are 22050 and 48000 Hz. Both clicks and drag can
  reach zero and move away from it; pole dragging and the selected Hz field
  must also allow values below 20 Hz and exact endpoints.
- Lower the sample rate with Hi at the previous Nyquist: the bound must clamp
  to the new Nyquist. Raising the rate must retain its current Hz value.
  Double-click resets must still restore 220/1760 Hz at each sample rate.
- In KEYBOARD, click several white and black keys. Click one again to remove
  its pair; repeat at the 16-pair limit. Change the displayed octave range and
  confirm pitches follow the keys. GEN only prompts for keyboard entry.
- In SCALE, use − / + to move both ways through all eight scales. Drag the
  center up / down, with and without Shift; the first / last scale clamps.
  Confirm long names fit between the signs and selecting a scale leaves the
  existing poles untouched until GEN is pressed.
- At root C2 (MIDI 48), N = 16 and a one-octave limit, check Whole gives
  C2 D2 E2 F#2 G#2 A#2 C3; Diminished gives
  C2 C#2 D#2 E2 F#2 G2 A2 A#2 C3 (half–whole); Messiaen 3 gives
  C2 D2 D#2 E2 F#2 G2 G#2 A#2 B2 C3. The upper root is included.
- Try all eight scales with different MIDI roots, N = 1 and 16, and octave
  limits from 1 to 8. GEN creates ascending notes within the requested range;
  a narrow range or high root can produce fewer than N notes.
- Structural edits, generator replacement, and restoration clear old tails.
  Re-excite the device to hear the replacement layout. Continuous dragging and
  global control changes should update the running filters without a clear.

## Nearest piano key

- Start with the C2–B4 page, ROTATE and TRANSPOSE at zero, and CLR.
  Click C3 (MIDI 60, about 261.6 Hz). Move ROTATE slowly from 0 to +15 Hz.
  The highlight must move directly from C3 to C#3, with C3 lit at +7.6 Hz
  and C#3 at +7.7 Hz.
  Check that the inspector frequency and filter response move continuously.
- At +7.7 Hz, Shift-click C#3 to select the pair without changing its
  frequency. Click C#3 normally to remove it. Check that the key goes dark.
- Reset ROTATE to zero. Generate LINEAR with Lo = 263 Hz, Hi = 267 Hz, N = 2.
  Both pairs share C3. Select the 267 Hz pair with the arrows. Shift-click
  C3 and confirm it stays selected. Click C3 to remove it. C3 must stay lit
  for the remaining 263 Hz pair.
- Generate the same two pairs again. Click A3 to add and select a third
  pair. Shift-click C3 and verify that the closer 263 Hz pair is selected.
  Save and reopen the Set and a device preset. Verify the same lit keys
  and original frequencies, with no saved selection.
- With zero global offsets, generate a single pair at 0 Hz. No key should
  light up. Try 110 Hz (A1) on the default page, then page down one octave.
  Only the second page should show A1. Check the Max Console for errors.

## CIRCLE placement and guides

- Cycle LINEAR → KEYBOARD → SCALE → CIRCLE → LINEAR. CIRCLE initially shows
  N = 5 and LINK STAR. LINEAR/SCALE share a separate N. Changing the generator,
  N, or LINK should leave poles and sound unchanged until GEN.
- Set ROTATE and TRANSPOSE to zero. In CIRCLE, press GEN at N = 5.
  Five distinct vertices should appear 72°
  apart, with a pentagram guide. At 48 kHz the three selected-pair frequencies
  are 0, 9600, and 19200 Hz, and the total section count is 3. The real-axis
  vertex contains coincident poles, so it counts as one visible position.
- Click LINK to cycle STAR → OFF → POLY → STAR. OFF removes only the guides;
  POLY draws a pentagon. At N = 6, STAR connects all six vertices into two
  triangles. Try N = 1, 2, 3, 4, 30, and 31; 31 uses 16 pair sections.
- At 48 kHz, return to N = 5 and press GEN with both controls at zero.
  Set TRANSPOSE to −12 semitones and ROTATE to +100 Hz. Step through the
  three pairs and check for 100, 4900, and 9700 Hz. The DC pair has split,
  so the guides should connect six visible vertices.
- Press GEN again with both settings active. The frequencies, guides, and
  response plots must match the previous step. Return both controls to zero
  without pressing GEN and confirm the pentagon returns. Repeat with only
  ROTATE or TRANSPOSE active, then with N = 6. Check the BASE VERTICES
  label and inspector hint for clipping.
- Set N = 2, ROTATE = 0, TRANSPOSE = +12, and press GEN. Nyquist folds
  onto DC. Expect two sections at one visible position and no guide lines.
  Return TRANSPOSE to zero and check that the two positions separate.
- Drag or delete a pole, add one with the keyboard, CLR, and RESET. Guides
  must follow actual positions, without stale vertices. Switch to other
  generator views and confirm guides disappear. Return to LINEAR and check
  Lo/Hi numeric entry and double-click resets remain available.
- In both Modal and All-pass, verify audio, plots, and Console behavior after
  generation at low and high Radius, including 0.99999. Use a continuous source
  as well as Exciter; the DC/near-Nyquist placements differ from pitched modes.
- Save/reload a CIRCLE layout with nonzero globals at the same sample rate.
  The poles, sound, Generator/count/LINK, and guides should restore. Check
  an older compensated layout too. Its saved shape must remain intact until
  GEN replaces the layout. After changing sample rate, set ROTATE and
  TRANSPOSE to zero and press GEN to check equal spacing at the new rate.

## Transforms and automation

- Sweep Radius through 0.05, 0.9995, and 0.99999. Resonance and decay should
  follow the effective radius, with stable poles throughout.
- Use the − / FINE / + strip directly below global Radius. At 0.999990,
  clicking − should give 0.999980; Shift-clicking − from 0.999990 should give
  0.999989. Verify the numeric field displays all six decimal places.
- Drag FINE vertically: each pixel changes Radius by 0.00001, or 0.000001
  with Shift. Press/release Shift during a drag without a value jump. At either
  radius limit, reverse direction and check the value moves immediately.
- Type a precise Radius value into the native number field, then use FINE.
  Repeat after automation playback and saved-state recall. The strip must
  continue from the current native value, including on two independent devices.
  Verify FINE changes are recorded as Radius automation and survive saving.
- Move one pair radially, then change global Radius. Its individual radius
  ratio remains reflected in the layout; returning Radius restores its position
  even after a global change temporarily clamps its effective radius at a limit.
- At zero Rotate, Transpose = +12 approximately doubles frequencies and −12
  halves them before frequency folding. Check both ±24 semitone endpoints.
- Sweep Rotate across zero and the ±12000 Hz endpoints. Poles crossing zero
  or Nyquist fold into the upper half-plane; effective frequencies span
  0 Hz through Nyquist, including both endpoints.
- Use the − / FINE / + strip below global Rotate. From 0.0 Hz, clicking +
  should give 1.0 Hz; Shift-clicking − should then give 0.9 Hz. Also check
  negative values and crossing zero in either direction. Confirm the number
  box displays one decimal place and stays in Hz even above 1000 Hz.
- Drag Rotate's FINE center vertically: each pixel changes the offset by
  1 Hz, or 0.1 Hz with Shift. Changing Shift without moving must not jump the
  value. At ±12000 Hz, reverse direction and check the value moves immediately.
- Type a Rotate value, play back automation, and recall a saved set/preset;
  after each, FINE must start from the current native value. Verify fine edits
  update the plots/audio, record as Rotate automation, and survive saving.
  Repeat with two independent devices; check the Radius strip still works.
- Set nonzero Rotate and Transpose, then add, drag, and keyboard-toggle pairs.
  Entry follows the displayed effective pitch without jumping on the next
  update. Return the global controls to zero and check the stored layout is
  transformed consistently rather than reset.
- Automate Mode, Radius, Rotate, Transpose, Dry / Wet, and Output in Live.
  Values, labels, plots, and audio must track playback. Listen through sweeps
  and rapid retargeting; record clicks, gaps, or unexplained level jumps.
  The nominal 20 ms control ramps do not guarantee click-free audio.

## Wet response plots and All-pass behavior

- With zero transforms, compare Modal resonance locations against its wet
  magnitude plot using sustained broadband input. High-radius peaks can be
  narrow; individual section peaks are normalized and divided by pair count.
- In All-pass at 100% wet and Output = 0 dB, compare settled broadband spectra
  with the input. Magnitude should be flat while the waveform / phase changes.
  Wait for coefficient changes and filter transients to settle before judging.
- Check that All-pass reciprocal zeros are shown, including outward indicators
  for zeros outside the visible z-plane.
- The phase plot wraps at ±π. Check that it changes with the pole layout and
  remains finite at both ends of the plotted frequency range.
- Generate exact DC/Nyquist poles and select each in both modes. Plots must
  extend from `0` to `NYQ` without missing/invalid geometry, and the inspector
  must show `T60 n/a` for endpoints. Its Hz and r values still display normally.
  Test the maximum radius, including an impulse and continuous input, with
  an analyzer: DC/Nyquist modes are not ordinary pitched resonances. Verify
  no nonfinite output or Console errors. All-pass should retain settled unity
  magnitude at 100% wet and 0 dB output, including near the two endpoints.
- Changing Dry / Wet or Output should not change either wet response plot.
  An intermediate dry / wet blend can show coloration in an external analyzer;
  the plot intentionally excludes this blend and final gain.
- Generate, clear, and regenerate All-pass layouts during playback. The new
  bank must recover after clear rather than remain muted. Temporary response
  changes during identity-to-active ramps are outside the flat-response claim.

## Recall, restart, and sample rate

- Save a Live set with a non-default hand-edited layout, per-pair radius
  differences, a selected filter mode, and nonzero global controls. Close and
  reopen it. Compare pair count, positions, numeric values, plots, and sound.
- Repeat using a device preset. Native controls and the `pattr` Blob layout
  must restore together; defaults must not overwrite the restored pairs.
- Include a LINEAR layout containing exact DC and Nyquist poles in set/preset
  recall at the same sample rate. Both must restore at their endpoints rather
  than moving to 20 Hz or 0.49 × sample rate.
- Generator choice, both N values, root / scale / octave settings, CIRCLE LINK
  style, and the keyboard page restore alongside Lo/Hi, poles, and globals.
- Put two Modal instances in one set with distinct layouts. Reload and verify
  each instance retains its own state, including an empty layout.
- Stop and restart DSP, and disable / re-enable the device. Wet output and the
  current coefficients must return without editing a control.
- Repeat load, saved-state recall, and both filter modes at **44.1, 48, and
  96 kHz**. At zero global transforms, frequencies away from folding limits
  should stay at their intended hertz values. Radius is defined per sample,
  so the same radius gives a different decay duration at another sample rate.
  Check high-frequency folding and both plots after each rate change.

## Standalone check

Follow the [distribution guide](../../docs/distribution.md) and load the frozen
copy with the development package off Max's search path.
Check the editor and generators, both filter modes, and Set and preset recall.
Confirm that no external JavaScript lookup is required.
