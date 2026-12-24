# MIDI Router

MIDI Router applies one routing rule to a single input pitch. Other pitches
and non-note MIDI messages pass through.

## Getting started

Load [`MIDI Router.amxd`](../../dist/MIDI%20Router.amxd?raw=true) before an instrument on a MIDI track. Leave
**INPUT NOTE** at C3 (MIDI 60), select **Unicast**, and change **OUTPUT NOTE**
to C4 (MIDI 72). Play C3 and a neighboring note. Only C3 moves up an octave.

## Controls

INPUT NOTE and MODE stay on the left. The right side shows the selected
mode's controls. In Multicast, each numbered slot has an ON / OFF button
above its pitch. Use PANIC in the upper right to release tracked notes.

Open Live's Info View and hover over MODE for a summary of the four routing
rules.

| Control | Meaning | Default |
| --- | --- | --- |
| INPUT NOTE | The single incoming pitch to route, MIDI 0–127; C3 follows Ableton's octave convention | 60 / C3 |
| MODE | Drop, Unicast, Multicast, or Broadcast | Unicast |
| OUTPUT NOTE (Unicast) | One output pitch for Unicast | 60 / C3 |
| MULTICAST 1–8 | Eight independently enabled output slots, each with a MIDI pitch | Slot 1 On / C3; slots 2–8 Off / C#3–G3 |
| OUTPUT (Multicast) | ALL sends every distinct enabled pitch. RANDOM chooses one distinct enabled pitch uniformly per Note On. | ALL |
| BROADCAST LOW / HIGH | Inclusive output-pitch range, MIDI 0–127 | 60 / 72 |
| OUTPUT (Broadcast) | ALL NOTES sends the inclusive range. RANDOM chooses one pitch uniformly per Note On | ALL NOTES |
| PANIC | Release notes tracked by the router and clear its input history | — |

All routing controls are saved with the Live Set/device preset and can be
automated. Changing MODE changes the visible control group without resetting
the other modes' values. Hidden controls remain parameters and restore when
their mode is shown again.

## Usage

- **Drop** — Discard matching Note Ons and their paired releases. An unmatched
  Note Off passes through unchanged.
- **Unicast** — Replace the selected input pitch with OUTPUT NOTE.
- **Multicast** — Send one copy to every distinct enabled slot, or one random
  enabled pitch when RANDOM is On. Repeated enabled pitches are de-duplicated.
  With no slot enabled, the matching note is dropped.
- **Broadcast** — Send to every pitch in the inclusive LOW–HIGH range, or one
  random pitch from that range when RANDOM is On. If automation or an unusual
  restore order crosses the endpoints, the engine sorts them at attack time;
  it does not rewrite either saved control.

## Technical notes

### Note lifetime

A routing decision is made once per matching Note On. The device records the
chosen output pitch or pitches, then routes the corresponding Note Off to that
same snapshot. MODE, RANDOM, range, slot, and INPUT NOTE edits while a note is
held affect only later attacks. Velocity, MIDI channel, Note Off velocity, and
the incoming Note On/Off timing are retained. A velocity-zero Note On is treated
as a release while retaining that MIDI encoding at the output.

Overlapping instances of the selected input pitch are paired with releases in
arrival order (FIFO), independently per MIDI channel. MIDI 1.0 has no per-note
identity, so this is a deterministic ownership policy rather than independent
same-pitch voice tracking. RANDOM is sampled once for each new attack, not
again on release.

### MIDI stream behavior

The runtime parses raw MIDI bytes so it can change note pitches without
altering other channel messages. Controller, pressure, program-change, pitch
bend, realtime, system-common, and SysEx messages pass through. Running-status
input is reserialized with explicit status bytes when necessary. Realtime bytes
may interleave with channel and SysEx messages without corrupting either one.

## Limitations

Routing can deliberately collide with an unrelated pass-through note or with
another routed note on the same output channel and pitch. MIDI 1.0 cannot tell
those voices apart downstream; choose non-overlapping destinations when that
matters. PANIC, host deactivation, transport stop, and preset/device lifecycle
cleanup release output notes tracked by this device. Cleanup also sends
sustain-off, all-sound-off, and all-notes-off on every input channel the router
has seen; PANIC is therefore intentionally aggressive and can stop unrelated
pass-through notes on those channels. Release physical keys before starting
fresh after explicit cleanup, since a late old release is passed unchanged and
cannot be distinguished from the release of a new same-pitch input.

Broadcast can emit as many as 128 Note Ons followed later by 128 Note Offs for
one input note. These messages are synchronous control-rate MIDI output, not
sample-accurate simultaneous voices. Check the practical polyphony and CPU cost
with the downstream instrument used in performance.

[All devices](../../README.md) · [Package setup](../development.md) · [Host checklist](../../tests/manual/midi-router.md)
