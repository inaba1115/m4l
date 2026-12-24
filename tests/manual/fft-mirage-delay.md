# FFT Mirage Delay host test

Record the source commit, Live and Max versions, operating system, and results.
Record the sample rate, DSP signal vector size, I/O buffer size, and CPU use.
Measure timing in Live with the intended buffer settings.

With Live's Info View open, hover over both spectrograms, ACTUAL and the
controls in MS and SYNC modes. Check the help text. Repeat with Info View
closed. No yellow tooltip should appear in either case.

## Layout and interaction

- At 100% and a larger Live zoom, compare the upper L and lower R histories
  with FFT Mirage. Check NYQ, 0 Hz, N = 64, FFT SIZE = 8192 and STRAIGHT
  for clipping. Sweep both dials from minimum to maximum. Their arcs should
  grow from the lower left like FFT Mirage's DRY / WET dial. Hover over
  each dial and drag it. The percentage should update in place, with no
  popup covering REPEATS or DIRECT DRY.
- In MS mode, hover over TIME and drag vertically with and without Shift.
  Check that the value updates in the field without a duplicate popup.
  Type a new value and switch between MS and SYNC. At 100% and a larger
  Live zoom, check that ACTUAL and the changing millisecond value sit on
  the same baseline below the divider without clipping.
- Click REVERSE once per change. Check that OFF has a dark fill and ON
  has a cyan fill with dark text. Automate both states and compare the button
  with the heard direction of new echoes.
- Load a Set and preset saved with the previous REVERSE menu. Test both OFF
  and ON. Re-enable the device and restart DSP. Each time, check the button,
  the mapped parameter and the first echo for an unexpected state change.
- At 120 BPM and FFT SIZE = 2048, set TIME to 321.5 ms. Switch to SYNC,
  select 1/8 and DOTTED, then return to MS. After settling, ACTUAL should
  read 375.0 ms in SYNC and 321.5 ms in MS. Try to edit each dimmed field
  and the ACTUAL readout below the divider. None should respond to the mouse.
  Repeat after recall and check that all three editable values survive.

## Single-pass processing

1. Update the complete package from `main` (or the PR branch under review),
   including the matching `.amxd` and all three
   `code/fft.mirage.delay.*.gendsp` files. Load a fresh instance. Check Max
   Console for missing `fft.mirage.delay.repeat-time` or Gen compilation errors.
   Fresh FEEDBACK and DRY / WET defaults must both be 50%. Confirm FEEDBACK
   can reach 95%, including through Live automation, and cannot exceed it.
2. Use N = 1, FFT SIZE = 2048, MODE = MS, TIME = 1000 ms, REVERSE = Off,
   FEEDBACK = 50%, DRY / WET = 100%. Play a brief low-frequency tone burst or
   pluck, then stop the input. The first echo should be spectrally mirrored;
   the second, third, and fourth should retain that high-frequency character
   and decay. Even echoes must not return to the original low-frequency tone.
   Use a spectrum or spectrogram if the mirrored tone is beyond hearing range.
3. Turn REVERSE On and use a clearly asymmetric pluck or short spoken phrase.
   Subsequent repeats must retain the first echo's reverse direction, including
   the second and fourth. For an isolated time-reversal check, temporarily
   enable `identity 1` as described in the timing section below; restore
   `identity 0` afterward.
4. Keep TIME = 1000 ms and use FEEDBACK = 75% for a longer tail. Stop input
   and wait until the finite first-echo/reverse slices have finished. Change
   N, then REVERSE. Already circulating repeats should retain their spectral
   character and direction. Play another note: that new note should use the
   updated settings. This time is above all FFT/reverse minima, so toggling
   REVERSE should not cause a minimum-time adjustment.
5. At fixed settings above the minimum, compare the gap between successive
   echoes with ACTUAL. It should equal the selected duration, including the
   FFT portion, rather than shortening by the FFT processing time. Repeat at
   all FFT sizes and in SYNC. Near a minimum, repeat timing should follow the
   ACTUAL limit; changes in time can briefly repitch the existing tail.
6. Load a Set or preset previously saved with Feedback and Dry / Wet values
   other than 50%. Both saved values must be restored; new defaults must not
   overwrite them.

## Control-wiring regression

1. Update the complete package from `main` (or the PR branch under review),
   including the matching `.amxd` and
   `code/fft.mirage.delay.taps.gendsp`. Remove the old instance and load a fresh
   one so Max recreates the controller's four signal inputs. Open Max Console.
2. Set MODE = MS, FFT SIZE = 2048, FEEDBACK = 0%, DRY / WET = 100%, REVERSE =
   Off. Change TIME to 250, 500, then 1000 ms. After each change settles,
   ACTUAL should show the same value and the echo should move accordingly.
3. Leave TIME = 1000 ms and cycle all FFT SIZE choices. ACTUAL should remain
   1000 ms and the forward interval should remain approximately one second;
   spectral detail can change. This setting is above all supported minima.
4. At 120 BPM, select SYNC, NOTE = 1/4: Straight / Dotted / Triplet should
   give approximately 500 / 750 / 333.3 ms. Return to MS and confirm the saved
   1000 ms value is used again.
5. At TIME = 1000 ms, alternate REVERSE On / Off using an asymmetric pluck
   or spoken phrase. Reversed slices should be audible in On; ACTUAL normally
   remains 1000 ms because it describes the center time, not playback direction.
6. If a control still fails, record the exact ACTUAL value and Max Console
   errors. In the tap Gen editor, confirm `in 1` through `in 4` exist and feed
   the codebox; in the parent, TIME and REVERSE now go through `sig~` objects.

## Installation and first load

1. Refresh the complete package, including `devices`, `patchers`, and `code`.
   In an empty Set, load **`devices/FFT Mirage Delay.amxd`** on an audio track
   or after an instrument. Open Max Console before testing audio.
2. Confirm there are no missing abstractions, Gen compilation errors, DSP
   feedback-cycle errors, unknown objects/attributes/messages, or project
   metadata errors. Confirm the full panel and both spectrograms render.
3. Fresh defaults should be N = 4, FFT SIZE = 2048, MODE = MS, TIME = 250 ms,
   NOTE = 1/4, FEEL = Straight, REVERSE = Off, FEEDBACK = 50%, DRY / WET = 50%,
   DISPLAY = WET. ACTUAL should settle near 250 ms at ordinary sample rates.
4. With digital silence as input, check for sustained tones, invalid values,
   or runaway output. With a low-level guitar clip, expect the direct note
   and transformed repeats. Both stereo channels should work.

## Immediate dry path and forward timing

1. Set DRY / WET = 0% and allow the smoothing to settle. Inspect the device's
   declared latency in Live: it should be **0 samples**, at every FFT SIZE.
2. Put the same clip at the same position on two identically routed tracks,
   with FFT Mirage Delay on only one. Use Monitor = Off for both, enable Delay
   Compensation, and disable Reduced Latency When Monitoring. Invert the
   polarity of one track using Utility. With DRY / WET = 0%, the audio should
   null within numerical precision after the control settles. The dry path
   must not be shifted by 8192 samples or by a DSP vector.
3. Change TIME, NOTE, MODE, N, FFT SIZE, REVERSE, and FEEDBACK while keeping
   DRY / WET = 0%. They must not delay, pitch-shift, or distort the dry output.
   Native bypass and re-enable must not introduce an intentional delay.
4. Test live guitar monitoring separately. Compare device inserted at 0% Wet
   with the device removed. No additional FFT-sized delay should be heard.
   The interface, host buffers, monitoring configuration, and other devices
   still contribute their normal latency.
5. For a precise forward-time check, use a temporary diagnostic copy and send
   `identity 1` to each `pfft~` engine's control inlet. This preserves the
   kernel's frame buffering while disabling the spectral transformation.
   Use REVERSE = Off, FEEDBACK = 0%, DRY / WET = 100%, and a known impulse or
   sequence. Compare the wet result with a reference delayed by ACTUAL.
   Test 250, 500, and 1000 ms at each FFT SIZE, allowing time changes to settle.
   Record the actual offset and any vector/interpolation discrepancy rather
   than assuming the model is sample-accurate. Restore `identity 0`; do not
   save diagnostic changes into the shipped device.
6. Use FFT Mirage's
   [frequency tests](fft-mirage.md#frequency-mapping) with normal processing,
   REVERSE = Off, FEEDBACK = 0%, and 100% Wet. Check all N choices and FFT
   sizes. A transformed impulse's peak alone is not a reliable timing test.

## MS, tempo sync, and minimum times

1. Switch MS → SYNC → MS. TIME, NOTE, and FEEL must keep their prior values;
   only the controls for the active mode should set the echo time. Check
   inactive control styling and ACTUAL readability at the intended Live zoom.
2. At 120 BPM with FFT SIZE = 2048 and REVERSE = Off, verify straight 1/4 =
   500 ms, dotted 1/4 = 750 ms, and triplet 1/4 ≈ 333.3 ms. Check every NOTE
   and FEEL combination against the selected tempo and applicable limits.
3. Change Live's tempo while playing, automate a tempo ramp, and change tempo
   while transport is stopped with live audio input. ACTUAL and the repeats
   must follow. Resuming transport must not leave a stale tempo value or
   unexpectedly clear the tail. Test loading a Set with a non-default tempo.
4. Set TIME = 1 ms and cycle FFT SIZE. At 48 kHz with a 64-sample DSP vector,
   the settled forward minima should be approximately 22.7, 44.0, 86.7,
   and 172.0 ms. Reverse minima should be 10 ms longer. ACTUAL must disclose
   the limit; selecting 1 ms must not be presented as an achievable 1 ms echo.
5. Test SYNC requests shorter than the selected FFT can support. At 120 BPM,
   straight 1/16 requests 125 ms: it fits FFT 2048 but is limited by FFT 8192.
   Smaller FFT sizes should allow the shorter time again.
6. Test a sync request over 8000 ms, such as dotted 1/1 at 30 BPM. ACTUAL should
   stop at 8000 ms. Test TIME = 8000 ms with reverse and feedback as well; no
   readhead should wrap into unrelated or freshly written audio.
7. Move TIME repeatedly between short and long values and automate it. Brief
   pitch changes from the moving readhead are expected. Check for hard clicks,
   prolonged silence, runaway feedback, and incorrect ACTUAL values. Repeat
   with rapid FFT SIZE changes and reverse toggles near the minimum time.
8. Repeat the minimum-time and sync checks at 44.1, 48, and 96 kHz and several
   supported signal/I/O buffer sizes. The minimum must use the DSP signal
   vector size; do not substitute the audio I/O buffer size.

## Reverse, feedback, and stereo

1. Use a recognizable asymmetric source: a guitar pick attack and decay,
   spoken syllables, or a rising chirp. Set FEEDBACK = 0%, TIME = 500 ms, and
   DRY / WET = 100%. Toggle REVERSE. Expect reversed slices with softened
   boundaries; this does not reverse a whole bar or place every attack at an
   exact delay offset. For an isolated reverse check, temporarily use the
   diagnostic `identity 1` setting described above.
2. Listen across many slice boundaries using a sustained tone and broadband
   material. No periodic hard click or buffer-wrap burst should occur. Toggle
   reverse repeatedly, including at the shortest time and largest FFT, and
   change time while reverse is active.
3. Starting with FEEDBACK = 0%, play one note and stop the input. Expect only
   the finite first echo to finish. Increase feedback to 50% and then 95%.
   Repeats should retain the first echo's spectral character and direction,
   with decreasing level after the input stops. Use settled, integer-sample
   times for waveform comparisons; fractional delay interpolation can affect
   repeated audio, and moving time readheads intentionally repitch it.
4. Exercise all N values with high feedback, using silence, low-level tones,
   chords, transients, and material near DC/Nyquist. Check finite samples and
   a decaying tail once input stops. The repeat loop applies gain only; there
   is no saturator or absolute amplitude cap. Echoes from sustained input can
   overlap and exceed full scale, so distinguish output clipping from a tail
   that grows after the input stops.
5. Change FEEDBACK from 95% to 0% during a tail. Already buffered material may
   finish, but fresh repeats must stop after the control settles. Repeat with
   TIME = 8000 ms so a long buffered echo is not mistaken for a reset failure.
6. Feed only the left channel, then only the right; the other channel must not
   acquire the echo. Use different tones and opposite-polarity stereo signals
   to check independent histories and displays. Run two instances with
   different settings; resetting or removing one must not affect the other.
7. Test DRY / WET endpoints and automation. DISPLAY = IN / WET / OUT must
   change only the two analyzers' source. IN is immediate and WET is delayed;
   do not expect their image timing to align.

## Persistence, lifecycle, and CPU

1. Save a Set with non-default values for all ten controls, including an
   inactive TIME or NOTE/FEEL selection. Close and reopen Live. Verify the
   exact values, mode styling, ACTUAL, and audible behavior. Repeat with a
   device preset loaded into a fresh instance and with recall during playback.
2. Save a SYNC/reverse configuration and load it while DSP is initially off.
   Start DSP and confirm the saved selection and current host tempo reach the
   audio engine without reverting to defaults.
3. During a long feedback tail, stop and restart transport: transport stop
   alone must not clear the buffers. Disable/re-enable the device, recall a
   preset, and stop/start DSP separately: these explicit lifecycle events
   should clear the old tail and restore controls, with no stale reverse
   fragments or spectral tones afterward.
4. Change sample rate and audio-buffer settings, then repeat stereo, sync,
   minimum-time, and dry-timing checks. Inspect Console after each change.
5. Measure CPU and dropouts for one instance and the number of instances
   intended for performance. All four stereo FFT engines run even at 0% Wet.
   Include N = 64, REVERSE = On, high feedback, FFT/time automation, and each
   display mode at the intended low-latency audio-buffer settings.

## Standalone check

Follow the [distribution guide](../../docs/distribution.md) and load the frozen
copy with the development package off Max's search path.
Check the Console, direct dry timing, tempo sync, reverse, stereo, and preset recall.
