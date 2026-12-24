# FFT Mirage Delay

FFT Mirage Delay adds spectral echoes to a direct dry signal. The first
echo goes through the spectral transform and optional reverse processing.
A separate delay repeats that sound without transforming it again.

## Getting started

Load [`FFT Mirage Delay.amxd`](../../dist/FFT%20Mirage%20Delay.amxd?raw=true) on an audio track or after an instrument.

Start with the default 250 ms time, N = 4, FFT SIZE = 2048, FEEDBACK = 50%,
and DRY / WET = 50%. The original note is heard immediately through the dry
path; the spectrally transformed repeats follow it. REVERSE changes the repeats
to overlapping reversed slices, retaining that direction on later repeats.
Increase FEEDBACK for more repetitions of the transformed sound. With N = 1,
a low note's mirrored high-frequency echo stays high on even repeats too.

## Controls

The upper and lower plots show the left and right channels. Use DISPLAY to
switch both plots together. Click REVERSE once to switch between OFF and ON.
The button lights up when reverse playback is enabled. FEEDBACK and
DRY / WET show their percentages below the dials as you drag.

For timing help, open Live's Info View and hover over TIME, REVERSE or
ACTUAL.

In MS mode, drag TIME or type a value in milliseconds. The value updates
in place as you drag. In SYNC mode, edit NOTE and FEEL instead.
The inactive fields dim and keep their settings. Below the divider, ACTUAL
shows the effective echo time and repeat interval in milliseconds. It updates
automatically as the selected engine and timing limits change.

| Control | Choices | Default |
| --- | --- | --- |
| N | 1, 2, 4, 8, 16, 32, 64 | 4 |
| FFT SIZE | 1024, 2048, 4096, 8192 samples | 2048 |
| MODE | MS, SYNC | MS |
| TIME | 1–8000 ms; used in MS mode | 250 ms |
| NOTE | 1/32, 1/16, 1/8, 1/4, 1/2, 1/1; used in SYNC mode | 1/4 |
| FEEL | Straight, Dotted, Triplet; used in SYNC mode | Straight |
| REVERSE | Off, On | Off |
| FEEDBACK | 0–95% | 50% |
| DRY / WET | 0–100% | 50% |
| DISPLAY | IN, WET, OUT | WET |

Live saves all ten controls with the Set or device preset. ACTUAL is a
read-only display. The 50% defaults for FEEDBACK and DRY / WET apply only
to fresh devices. Older Sets and presets retain their saved values.

Audio buffers, reverse readhead positions, and spectral phases are not saved.
Loading or recalling the device, enabling it, or restarting DSP clears its
buffered audio before restoring the current controls. These events cut the
existing tail. Stopping transport alone does not clear the delay, so echoes
can continue to decay.

## Usage

### Time and tempo sync

TIME is the requested total echo time, including the FFT processing time.
In SYNC mode, NOTE is a musical note value: at 120 BPM a straight 1/4 is
500 ms, a dotted 1/4 is 750 ms, and a triplet 1/4 is approximately 333.3 ms.
The device follows Live's tempo; it does not reset or quantize the incoming
guitar note to the next grid boundary.

The time request is limited to 8000 ms, including combinations of slow tempo,
large note value, and dotted feel. A lower limit also applies because the
FFT must finish before the corresponding echo can be produced. ACTUAL shows
the effective time after these limits and the time smoothing, so it can differ
from TIME or the selected musical duration.

For FFT length L, sample rate f_s, and DSP signal vector size V, the intended
shortest forward echo is `(L + V) / f_s` seconds. Reverse adds a 10 ms minimum
margin to leave enough history for reversed slices. The table assumes 48 kHz
and a 64-sample DSP vector.

| FFT SIZE | Minimum forward time | Minimum reverse time |
| --- | --- | --- |
| 1024 | 22.7 ms | 32.7 ms |
| 2048 | 44.0 ms | 54.0 ms |
| 4096 | 86.7 ms | 96.7 ms |
| 8192 | 172.0 ms | 182.0 ms |

These times are calculated estimates. For example, a straight
1/16 at 120 BPM requests 125 ms. It fits FFT 2048, but FFT 8192 must use a
longer effective time. Choosing a smaller FFT permits shorter echoes without
affecting the immediate dry signal.

Time changes are smoothed with a 20 ms time constant. The moving readheads
produce a brief pitch change, as in a repitch delay. This is not a guarantee
that the new time is fully reached after 20 ms. FFT changes crossfade between
running engines; if the new size requires a larger minimum time, the echo
timing changes with it. Reverse transitions retain the required history
margin until the previous reverse contribution has faded out.

### Spectral and reverse behavior

The spectral mapping is the same as
[FFT Mirage](fft-mirage.md#frequency-layout). N = 1 reflects the entire
positive-frequency range about its center. N ≥ 2 compresses the full spectrum
into each of N equal bands, alternating forward and reversed frequency order.
REVERSE is independent: it reverses time slices, not frequency-bin order.

Forwards or backwards, the first echo passes through Mirage once. Further
repeats go through a separate forward-only delay with gain feedback. They keep
the first echo's spectral character and time direction; neither N = 1 nor
REVERSE alternates back to the original on even repeats. This lets the wet
signal add an unsettling high-frequency layer around the direct input.

N and REVERSE affect audio still traveling through the first-echo path and
new incoming audio. Once that path has drained, changing these controls does
not reprocess the sound already circulating in the repeat delay. A change
that raises the minimum delay time can still move the repeat readhead and
briefly repitch the tail, just like changing TIME.

Reverse uses two overlapping slices with complementary Hann windows. A slice
lasts roughly half the available delay after the FFT time has been subtracted,
with a 5 ms minimum and a 4000 ms upper bound. Long delay settings therefore
produce longer reversed phrases. Slice length is automatic, not a separate
control. This reverses overlapping sections of the incoming audio, not an
entire guitar performance or a clip selected in Live.

In reverse mode, ACTUAL describes the central echo time. Individual attacks
can move to either side of that center as the slices play backwards. Tempo
sync sets this nominal duration; it does not place every reversed attack
exactly on the beat. Changing time can also change the slice length and pitch
during the transition.

DISPLAY selects the original input, the first echo plus repeats before Dry / Wet,
or the final output. Left and right are displayed separately. The native
analyzers have their own FFT resolution; FFT SIZE controls audio processing.
IN shows the immediate input, so its timing intentionally differs from WET.

## Technical notes

### Signal path

The device declares **0 samples of added host latency** so Live leaves the
musical echo in place. At 100% Wet only delayed audio reaches the output.
Interface buffers and other devices still contribute to monitoring latency.

The wet mix and feedback amount are smoothed. At settled settings the audible
output and feedback follow these equations.

`wet = selected_first_echo + delayed_feedback`

`output = (1 - mix) * original_input + mix * wet`

`repeat_buffer_input = feedback * wet`

After the mix control settles at zero, output is the original input at the
same sample position. The feedback return applies gain only, with no repeated
FFT, reverse, DC filter, or saturation. With fixed time and feedback, an
isolated echo retains its spectral character and playback direction at a
successively lower level. Fractional delay interpolation can still affect
repeated audio; time automation intentionally repitches it. FEEDBACK is
limited to 95%, so a finite input decays after it stops.

See the [delay architecture](../architecture.md#echo-timing-and-reverse-playback)
for tap positions, engine switching, and repeat timing.

## Limitations

There is no output limiter or absolute amplitude bound: overlapping echoes
from sustained input can add together and exceed full scale.
At FEEDBACK = 0, no new echo is recirculated after the control settles; already
buffered material still finishes playing.

All four stereo FFT engines continue running, including at 0% Wet. This
allows size changes without rebuilding FFT objects or restarting DSP, but
uses more CPU than a single fixed-size effect. The two channels have separate
audio and phase history. Multiple device instances do not share delay memory.

[All devices](../../README.md) · [Package setup](../development.md) · [Host checklist](../../tests/manual/fft-mirage-delay.md)
