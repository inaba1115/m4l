# Polaris Exciter

Polaris Exciter is a monophonic instrument that sends short bursts of sound
into resonators and other audio effects. MIDI controls the attack and its
strength. The downstream resonator determines the pitches you hear.

## Getting started

1. Load [`Polaris Exciter.amxd`](../../dist/Polaris%20Exciter.amxd?raw=true) on a MIDI track and place
   [Polaris Modal](polaris-modal.md) after it.
2. Select **Noise** and press **TRIGGER** to hear a burst without a clip.
3. Play notes at different velocities. Turn **VEL AMOUNT** down to hear
   the difference between soft and loud attacks shrink.

## Controls

Open Live's Info View and hover over a dial or TRIGGER for help with
velocity and burst settings.

| Control | Meaning |
| --- | --- |
| TYPE | Impulse (one sample), Noise (a finite burst), or Pluck (a noise burst with linear decay) |
| LEVEL | Overall amplitude, displayed as 0–100%; affects MIDI and manual triggers |
| DURATION | Noise / Pluck burst length from 1.0 to 2000.0 ms |
| VEL AMOUNT | MIDI velocity sensitivity: 0% ignores velocity; 100% follows Note On velocity |
| TRIGGER | Starts one burst at maximum velocity (127), even before any MIDI input |

## Usage

Select **Impulse** for a single sample. The dial labeled **DURATION OFF**
is inactive in this mode. The readout still shows the stored duration and
follows automation. Switch to **Noise** or **Pluck** to edit the duration
and use the current value for the burst.

Drag a dial vertically to adjust it. Hold Shift for finer changes. The
value stays visible below each dial as you drag. LEVEL and VEL AMOUNT
show percentages and DURATION shows milliseconds.

Play two notes at velocities 32 and 127. At 100% VEL AMOUNT the first has
about one quarter of the second note's amplitude. At 0% they have the same
amplitude.

Press **TRIGGER** in the upper right to start one burst at velocity 127.
The button lights while held. Releasing it leaves the burst running.
Adjust **LEVEL** to change its volume.

## Technical notes

The device captures velocity at the start of each burst. LEVEL and VEL AMOUNT
display percentages and retain their 0–1 automation ranges.

`output gain = Level × ((1 − VelocityAmount) + VelocityAmount × noteVelocity / 127)`

Both audio channels carry the same signal.

## Limitations

Each new Note On restarts the shared burst. Note Off leaves the burst running.
Noise and Pluck have no user-selectable random seed.

[All devices](../../README.md) · [Package setup](../development.md) · [Host checklist](../../tests/manual/polaris-exciter.md)
