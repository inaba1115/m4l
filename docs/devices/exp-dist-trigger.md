# Exp Dist Trigger

Exp Dist Trigger generates a stream of notes at random intervals with a
controllable average rate. It passes incoming MIDI through and sends its
own notes on channel 1.

## Getting started

Place [`Exp Dist Trigger.amxd`](../../dist/Exp%20Dist%20Trigger.amxd?raw=true) before an instrument on a MIDI track.
No clip is required. Click **RUN** and wait for the first note. The defaults
average one note per second. Click **RUN** again to stop, even during the
first wait.

## Controls

Use UNIT TIME and EVENTS / UNIT to set the rate, then PITCH, VELOCITY and
LENGTH to shape each note. The row below the divider shows the calculated
RATE and MEAN WAIT. Both values update automatically. RUN and PANIC are
in the upper right.

Open Live's Info View and hover over RUN or PANIC to check how each button
affects generated notes.

| Control | Range / meaning | Default |
| --- | --- | --- |
| RUN | Click to toggle generation. RUN OFF has a solid dark fill. RUN ON stays solid cyan while waiting and playing. | Off |
| UNIT TIME | Reference duration T in seconds, 0.1–120 | 10 s |
| EVENTS / UNIT | Expected event count N per reference duration, 0.1–128; fractional values are valid | 10 |
| PITCH | MIDI note number 0–127; C3 uses Ableton's octave convention | 60 / C3 |
| VELOCITY | Fixed Note On velocity, 1–127 | 100 |
| LENGTH | Requested generated note gate duration, 1–10,000 ms | 250 ms |
| PANIC | Stop generation and release the current generated note | — |
| RATE / MEAN WAIT | Derived lambda in events/s and mean interval in seconds; not separate parameters | 1/s, 1 s |

The five numeric parameters are saved with the Live Set/device preset and are
automatable. RUN switches when you release the mouse. It stays cyan
between events. Click again to stop, even during the first wait.

RUN is excluded from automation and saved settings. Loading a Set or preset
starts with RUN OFF. PANIC, transport stop and deactivation also switch
RUN off. Held notes, pending events and random outcomes are not restored.

## Usage

An independent exponential waiting time is drawn before the first note and
again after each actual generated onset. Thus 10 events per 10 seconds means an
average interval of one second, **not exactly ten notes in every ten-second
window**. There are no repeating windows, event quotas, or automatic stops at
N events. The ideal fixed-rate process has Poisson-distributed counts in a
window; close clusters and unusually long silences are expected.

UNIT TIME is a rate reference, not the maximum waiting time or the total run
duration. For example, 0.1 events per 120 seconds gives a mean interval of
20 minutes; an individual wait can be much longer.

Changing UNIT TIME or EVENTS / UNIT while running cancels the pending wait and
draws a new interval from the moment of the change. Repeated rate automation
can therefore keep postponing an event; it is not a continuously integrated
time-varying Poisson clock. Pitch, velocity, and length changes apply to the
next attack. An active note keeps its captured pitch and release deadline.

### Generated-note lifetime

Only one generated MIDI gate is held at a time. When a new event arrives before
the old note's LENGTH expires, the device sends the old note's Note Off **before**
the new Note On. It cancels the old release callback and schedules a new one
using the new attack's captured LENGTH. A stale callback cannot cut off the
new note. Pitch changes never redirect the old note's release to the new pitch.

This is MIDI gate monophony, not an audio hard cut. An instrument's release
envelope, sustain-pedal behavior, voice allocation, and downstream delay or
reverb can still overlap in sound. Polaris Exciter deliberately ignores Note
Off and uses its own burst duration, so test LENGTH first with a sustained
synth with a short release. Exp Dist Trigger's PITCH will not tune Polaris
Exciter's noise/impulse excitation.

RUN Off and PANIC cancel generation and release the current generated note.
RUN can be enabled manually while Live's transport is stopped. A transition
from playing to stopped forces RUN Off; subsequent Play does not automatically
restart it. Device deactivation, preset restoration, and deletion also request
cleanup. The device sends the owned note's Note Off, not channel-wide sustain-off or
all-notes-off controllers, so it does not deliberately stop unrelated upstream
voices. A sustain pedal can consequently keep the released voice audible.

## Technical notes

### Rate and timing

For N expected events in T seconds, the rate is $\lambda = N/T$ per second.
The mean interval is $T/N$ seconds. For a uniform random draw $0 < U < 1$,
the waiting time in milliseconds is

$$
\Delta t_{\mathrm{ms}}=-1000\frac{T}{N}\log(1-U).
$$

### Incoming MIDI

Input MIDI is passed through in addition to generated notes. Complete channel
messages are emitted with explicit status bytes so generated channel-1 notes
cannot corrupt an upstream running-status stream. Realtime messages may
interleave normally. SysEx remains an uninterrupted stream: generated messages
wait until it ends, with at most one pending onset and no catch-up burst.
A due Note Off or stop during SysEx also waits for completion or abortion of
the stream. As a best effort during deletion, an unfinished SysEx is closed
with End of Exclusive before the owned Note Off; delivery cannot be guaranteed
once the host disconnects the device. MIDI passthrough does not add a
probability filter; running-status compression is not preserved byte for byte.

## Limitations

The device uses Max's legacy JavaScript Task scheduler with fractional-ms
waiting times. It is not tempo-synchronized or sample-accurate. Host load,
scheduling resolution, and serialized MIDI traffic affect actual onset times;
an overdue callback does not emit a catch-up burst. The most extreme setting
(128 events per 0.1 s) requests 1280 events/s with a mean interval of 0.78125 ms.
This is a requested statistical rate, not a promise of achievable throughput.
Start at modest rates and check CPU and MIDI timing in your Live setup.

MIDI 1.0 carries no independent source identity for notes sharing one channel
and pitch. An upstream channel-1 note at the selected PITCH can therefore be
cut by a generated Note Off, or vice versa. Avoid that upstream pitch/channel
combination or route the sources to separate instrument tracks. Passthrough
notes are not covered by the generated stream's monophonic guarantee.
Upstream sustain and other channel-wide controllers can also affect generated
notes on the same channel.

[All devices](../../README.md) · [Package setup](../development.md) · [Host checklist](../../tests/manual/exp-dist-trigger.md)
