# FFT Mirage host test

Record the source commit, Live and Max versions, operating system, and results.
Record the sample rate, signal and I/O vector sizes, and CPU use. Confirm
that the device loads in a new empty Set before testing audio.

With Live's Info View open, hover over both spectrograms, each menu and DRY
/ WET. Check the help text. Repeat with Info View closed. No yellow tooltip
should appear in either case.

## Installation and first load

1. Update the complete package, including `source`, `devices`, `patchers`,
   and `code`. Load **`devices/FFT Mirage.amxd`** onto an audio track
   playing a clip, or after any instrument. Polaris is not required.
2. Open the device in Max. Check Max Console for missing abstractions, Gen
   compilation errors, unknown objects/attributes/messages, and dependency
   errors. Confirm it identifies as an Audio Effect and shows its full UI.
3. Fresh defaults are N = 4, FFT SIZE = 2048, DRY / WET = 50%, DISPLAY = WET.
   Audio should emerge on both channels after the initial buffer fill. At
   100% Wet the original spectrum must no longer be mixed in by the device.
4. Start with digital silence. There must be no self-generated tone, non-finite
   samples, runaway meter, or persistent output. Stop the source after playing:
   the finite analysis/delay tail must drain to silence. Do not mistake the
   retained image of previous audio in a scrolling display for current sound.

## Layout and readability

- At 100% and a larger Live zoom, check the upper L and lower R displays.
  Both should have matching frames, with NYQ at the top and 0 Hz at the
  bottom. Check the channel letters, axis captions and time arrow for clipping.
- Check that N and FFT SIZE line up above DISPLAY and DRY / WET. Open each
  menu and check focus and selection contrast. Try N = 64 and FFT SIZE = 8192.
- Sweep DRY / WET from 0% to 100%. The highlighted arc should grow from the
  lower left to the needle, reaching the top at 50%. Compare the arc and
  needle with LEVEL on Polaris Exciter in the same Live theme. Check that
  the percentage stays visible below the dial. Hover and drag to confirm
  that the value updates in place without a second popup.
- Return to the defaults before the following checks.

## Frequency mapping

1. Set the host to 48 kHz and use a low-level pure 4 kHz sine, N = 4, and
   100% Wet. IN should show one line near 4 kHz. WET and OUT should show
   components near 1, 11, 13, and 23 kHz. The latter may not be audible.
2. Set N = 1. Expect a transformed line near 20 kHz. Do not infer failure from
   inaudibility alone; inspect the display or an independent spectrum analyzer.
3. Repeat with a 3 kHz tone. This lies on FFT bin centers for all four sizes
   at 48 kHz, making a cleaner numerical check. N = 1 should map near 21 kHz;
   N = 2 near 1.5 and 22.5 kHz; N = 4 near 0.75, 11.25, 12.75, and
   23.25 kHz. Check each FFT SIZE using a sufficiently precise analyzer.
4. Sweep a tone slowly upward. With N = 1 the wet line descends. With N ≥ 2,
   neighboring bands must move in opposite directions, with equal band widths.
   Check N = 8, 16, 32, and 64. At high N the built-in display may not resolve
   every line; use an external analyzer instead of counting screen pixels.
5. Try off-bin tones and narrow peaks between the bins that a naive every-Nth
   sampler would retain. They should contribute to the wet spectrum rather
   than disappear because of simple bin decimation. Also try noise, chords,
   percussion, and a sparse low-frequency source.
6. Check DC/near-DC and Nyquist/near-Nyquist behavior with analysis tools and
   modest signal levels. Exact endpoints have special real-signal constraints;
   there must be no NaN/Inf, unrelated persistent tone, or unstable growth.
   Refer to [the frequency layout](../../docs/devices/fft-mirage.md#frequency-layout) for finite-bin limits.

## Playback changes, channels, and visualization

1. While playing sustained material, switch repeatedly through FFT sizes in
   both directions, then change again before the previous crossfade settles.
   No DSP restart, frozen audio, prolonged silence, or hard switching click
   should occur. A timbral/level transition is expected as the windows differ.
2. Change N through all choices during playback, including 1 ↔ 64, and
   automate N and FFT SIZE. Listen for large discontinuities and verify the
   output follows the new setting. Test during sparse transients as well as
   steady tones; phase reconstruction does not imply identical transient shape.
3. Move DRY / WET from 0 to 100% and automate it rapidly. Confirm both endpoints
   and the smoothed transition. Changing DISPLAY must not change the heard audio.
4. Feed only the left channel, then only the right. Output and displays must
   follow that channel without crossing or muting the other input. Feed equal
   opposite-polarity stereo tones: both displays should remain visible. Feed
   unrelated tones to left/right and confirm independent processing.
5. In each DISPLAY mode, check the two histories scroll with time horizontally
   and frequency vertically, zero at the bottom and Nyquist at the top.
   Confirm cyan contrast, labels, and control hit areas at your Live scaling.
6. Put two instances on separate tracks with different N/FFT/mix/view values.
   Change or remove one; the other's controls and audio must remain independent.

## Timing and delay compensation

1. At 0% Wet, compare input and output in a Max diagnostic copy, tapping both
   signals before Live's delay compensation. Use an impulse or a known audio
   sequence and record the two taps. Output should be exactly the input delayed
   by **8192 samples**, for every FFT SIZE, without an extra interpolator sample.
2. Compare a delayed reference with the 0%-Wet output and invert one side.
   After buffers fill, they should cancel within numerical precision. Repeat
   at 44.1, 48, and 96 kHz; the sample delay remains 8192 while milliseconds
   change. Avoid interpreting Live's compensated recording offsets as raw DSP
   latency.
3. For an engineering check of each wet route, use a temporary diagnostic
   copy. Send `identity 1` into the third inlet of each `pfft~` engine; this
   developer-only kernel parameter preserves one-frame buffering but uses an
   identity spectral mapping. At 100% Wet, check analysis/synthesis plus remapping latency
   is L samples, and L plus the route's added delay is 8192. Compare each route
   with the delayed reference. Send `identity 0` to restore normal behavior;
   do not save the diagnostic messages into the shipped device. The peak
   location of a transformed impulse alone is not a
   reliable latency measurement because the effect spreads and reshapes it.
4. In Live, enable Delay Compensation and compare playback through FFT Mirage
   at 0% Wet with a parallel unprocessed track. Confirm alignment without an
   audible echo/comb effect. Inspect the device's declared latency: 8192
   samples, approximately 171 ms at 48 kHz. Repeat after saving/reopening.
   Judge the audio, not the mixer meters or playhead: Live does not compensate
   graphic displays. See the [Ableton FAQ](https://help.ableton.com/hc/en-us/articles/209072409-Delay-Compensation-FAQ).
5. Switch FFT SIZE while the parallel comparison plays. Declared latency and
   dry timing should remain constant. Test native bypass, rack bypass, and
   re-enable for timing jumps or stale audio. Live handles the bypass path;
   the device does not control Live's scheduling implementation.
6. Check monitoring separately. Live input still incurs the physical delay.
   Note whether Reduced Latency When Monitoring is enabled and whether that
   changes alignment with other tracks.

## Persistence, host lifecycle, and CPU

1. Save a Set with N = 16, FFT SIZE = 4096, DRY / WET = 27%, DISPLAY = IN. Close
   and reopen Live, then verify all values, the displays, and audible processing.
   Repeat with a device preset loaded into a fresh instance. FFT selection must
   restore without stopping/restarting audio or reverting to 2048 afterward.
2. Repeat saving with N = 1, FFT SIZE = 8192, DRY / WET = 100%, DISPLAY = OUT.
   Check a load with DSP initially off followed by audio on, as well as a preset
   recall while playing. Restored controls must reach DSP after host loading.
3. Stop/start transport, stop/start DSP, change sample rate, disable/enable the
   device, and remove/reinsert it. Confirm there are no stale spectral tones,
   invalid values, wrong Nyquist labels, or left/right state leaks afterward.
4. Repeat core checks at 44.1, 48, and 96 kHz and supported signal/I/O vector
   sizes, especially small buffers. Verify each pfft engine compiles and runs
   with the host configuration and no Max Console warnings appear.
5. Measure CPU for one instance with sustained broadband audio, then with the
   number of instances you expect to use. All four stereo engines run even at
   0% Wet. Measure N = 1 and N = 64, changing FFT SIZE and DISPLAY during playback;
   note dropouts, GUI stalls, and any excessive CPU peaks.

## Standalone check

Follow the [distribution guide](../../docs/distribution.md) and load the frozen
copy with the development package off Max's search path.
Check the Console, each FFT size, both audio channels, and saved parameters.
