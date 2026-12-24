# FFT Mirage

FFT Mirage reflects or compresses a stereo signal's spectrum. The two
spectrograms show the left and right channels independently.

## Getting started

Load [`FFT Mirage.amxd`](../../dist/FFT%20Mirage.amxd?raw=true) on an audio track or after an instrument.
Set **DRY / WET** to 100% and **DISPLAY** to WET. Compare **N** at 1 and 4,
then select IN to see the original frequencies.

For live monitoring, allow for **8192 samples of delay** even at 0% Wet.
[FFT Mirage Delay](fft-mirage-delay.md) provides a direct dry path.

## Controls

The upper plot shows the left channel and the lower plot shows the right.
Use **N** and **FFT SIZE** in the top row on the right to shape the spectrum.
Below them, **DISPLAY** selects what both plots show and **DRY / WET** sets
the mix you hear. The percentage stays visible below the dial as you drag.

Open Live's Info View and hover over DISPLAY or DRY / WET to check which
signal you see or hear.

| Control | Meaning |
| --- | --- |
| N | 1, 2, 4, 8, 16, 32, or 64 bands; default 4. N = 1 reverses the full spectrum. N ≥ 2 repeats a compressed spectrum in alternating forward/reversed bands. |
| FFT SIZE | 1024, 2048, 4096, or 8192 samples; default 2048. Changes during playback crossfade between running engines. |
| DRY / WET | 0–100%, default 50%; 0% is latency-aligned original audio, 100% is transformed audio. |
| DISPLAY | IN, WET, or OUT; default WET. Selects the source for both scrolling spectrograms without changing audio. |

Live saves all four controls with the Set and device preset. Spectrogram
history, transform buffers, and phase accumulators are transient.

## Usage

### Spectrograms

Two native `spectroscope~` displays show the left and right channels
separately, with sonogram mode enabled. They show time from left to right and
linear frequency from bottom to top; brightness represents signal strength.
The top of each frequency axis follows the current Nyquist frequency.

DISPLAY selects both channels' IN, WET, or OUT signals. IN uses the aligned
dry signal so its timing matches WET/OUT. WET is the transformed
signal before Dry/Wet; OUT is the mixed result. Switching the display does not
change the audio path. Separate channel displays avoid cancellation that would
hide out-of-phase content if left and right were summed to mono first.

Max's naming distinguishes a static spectrum ("spectrogram") from the time
history ("sonogram"). This device enables `sono 1`, with `logfreq 0` and
horizontal time. Its display FFT is the native analyzer's own resolution;
FFT SIZE selects the audio processing engine, not the display's analysis size.
See the [spectroscope~ reference](https://docs.cycling74.com/reference/spectroscope~/).

### Compare mappings

At 48 kHz, a 4 kHz tone appears near 1, 11, 13, and 23 kHz with N = 4.
With N = 1 it appears near 20 kHz. Use the displays to check frequencies
outside your hearing range.

### Buffer resets

Device loading/preset restoration, re-enabling the device, and starting DSP
clear the finite FFT/delay buffers and reset the phase state before resending
the current controls. Audio refills those buffers from the new input, so
material buffered before a bypass or DSP interruption is not intentionally
replayed. These explicit lifecycle events cut existing tails. A transport stop
alone does not request a reset; any remaining audio can drain normally.

## Technical notes

### Frequency layout

Let the sample rate be $f_s$ and Nyquist be $F=f_s/2$. For an input
frequency $0\leq f\leq F$, N = 1 uses a single full-band reflection.

$$
f_{\mathrm{out}}=F-f.
$$

For N ≥ 2, define band width $B=F/N$. In output band
$j\in\{0,\ldots,N-1\}$, the intended mapping is

$$
f_{\mathrm{out},j}=
\begin{cases}
jB+f/N,&j\text{ even},\\
(j+1)B-f/N,&j\text{ odd}.
\end{cases}
$$

A forward band (A) compresses the full input spectrum. A reversed band
(A′) reflects the compressed copy. The mapping changes as soon as N changes.

At 48 kHz, N = 4 divides the spectrum into four 6 kHz bands.

| Output band | Direction | Input frequencies read across the band |
| --- | --- | --- |
| 0–6 kHz | A | 0 → 24 kHz |
| 6–12 kHz | A′ | 24 → 0 kHz |
| 12–18 kHz | A | 0 → 24 kHz |
| 18–24 kHz | A′ | 24 → 0 kHz |

These equations describe frequency coordinates. The implementation operates
on finite FFT bins: several source bins must contribute to one compressed
bin, and an output bin cannot represent every colliding partial independently.
Narrow peaks are aggregated rather than discarded by sampling every Nth bin.
The compression is deliberately lossy and is not an invertible encoding.

### FFT resolution and reconstruction

For FFT length L, the bin spacing is $\Delta f=f_s/L$. Larger FFT sizes
resolve finer frequency detail while spreading short events over a longer
analysis window. The table assumes a sample rate of 48 kHz.

| FFT SIZE | Bin spacing | Analysis window duration | Nominal bins per band at N = 64 |
| --- | --- | --- | --- |
| 1024 | 46.875 Hz | 21.3 ms | 8 |
| 2048 | 23.438 Hz | 42.7 ms | 16 |
| 4096 | 11.719 Hz | 85.3 ms | 32 |
| 8192 | 5.859 Hz | 170.7 ms | 64 |

The band-bin counts exclude the special shared endpoints. Large N with a
small FFT produces coarse spectral detail; this is part of the effect's
character rather than a request for a higher audio sample rate.

Each stereo channel has independent spectral and phase memory. N = 1 uses
$Y[k]=\overline{X[K-k]}$ for positive-frequency bins, where $K=L/2$,
then restores the negative-frequency conjugates. For a real input this is
equivalent to alternating its sample signs, $x[n] \cdot (-1)^n$, with the engine's
buffering delay.

For N ≥ 2, the kernel estimates each input bin's instantaneous frequency from
its inter-frame phase advance. It divides that frequency by N and distributes
the bin's power between adjacent compressed bins using linear weights. A
compressed bin accumulates all contributions and uses their power-weighted
mean frequency to advance a shared phase. Initial phases are referred to the
window center before pooling. Each output band uses the appropriate forward
or conjugated phase, with the output-bin window-center correction restored.
At folds the conjugate images are summed, and DC/Nyquist outputs are real.
The negative-frequency half is reconstructed with conjugate symmetry.

Output magnitudes use `sqrt(accumulated power / N)` before the fold handling.
Input DC/Nyquist power receives a factor of one quarter because these bins lack
the distinct conjugate partners of interior bins; the mirrored-image sum
supplies the corresponding amplitude. This spectral normalization avoids
N full-strength copies, but it does not guarantee equal perceived loudness or
equal output peaks for all material. Compression, phase relationships,
endpoint behavior, and overlap-add reconstruction all affect the result.
The N ≥ 2 reconstruction is a phase-vocoder approximation: several colliding
partials share one compressed-bin phase and cannot all retain their original
phase relationships.

### FFT switching and latency

Four fixed-size stereo `pfft~` engines run continuously, using overlap 4 and
full-spectrum processing. Their spectral remappers need a completed previous
frame. The intended engine delay is L samples: the analysis/synthesis delay
plus one hop of remapping. Each engine's wet output has an additional integer
delay of `8192 - L` samples. Dry audio is delayed by 8192 samples as well.

FFT SIZE selects one-hot target gains for the four aligned wet engines. Signal
smoothing uses a 20 ms time constant, reaching about 95% of a new target after
60 ms. A new selection can interrupt an earlier transition. No FFT object is
recreated and no DSP restart is requested during a size change. Differences in
windowing and transformed phase can still produce a timbral or level change
during the crossfade.

Dry/Wet uses the linear blend

$$
y=(1-m)x_{\mathrm{delayed}}+m w,\qquad m=\mathrm{DryWet}/100.
$$

Its control is smoothed. At 100% Wet there is no original dry signal added by
the effect; at 0% Wet the original signal remains delayed. The wet transforms
still run at 0% so they are ready when the mix changes.

The host integration follows Cycling '74's
[patcher latency attribute](https://docs.cycling74.com/reference/patcher/#latency)
and the [delay~ sample-based arguments](https://docs.cycling74.com/reference/delay~/).
The delays use integer creation arguments, not a delay-time signal;
signal-controlled delay introduces an extra sample through interpolation.
The FFT object and its overlap/full-spectrum settings are documented in the
[pfft~ reference](https://docs.cycling74.com/reference/pfft~/).

## Limitations

The top-level patcher's `latency` attribute declares **8192 samples** to Live.
That is approximately 185.8 ms at 44.1 kHz, 170.7 ms at 48 kHz, or 85.3 ms at
96 kHz. Delay compensation aligns recorded playback with other tracks when
enabled; it cannot remove the physical delay of live audio monitoring. Live's
monitoring and reduced-latency settings can change which paths are compensated.

This uses more CPU and memory than processing only one FFT size. It also keeps
the device's latency at the largest supported size even when a smaller FFT is
selected. The design prioritizes switching while playing with consistent
Dry/Wet timing. CPU performance must be measured in the actual Live/Max setup.

Check the wet path with the [timing tests](../../tests/manual/fft-mirage.md#timing-and-delay-compensation)
before relying on sample alignment in parallel routing.

[All devices](../../README.md) · [Package setup](../development.md) · [Host checklist](../../tests/manual/fft-mirage.md)
