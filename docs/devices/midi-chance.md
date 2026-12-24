# MIDI Chance

MIDI Chance accepts or skips each note independently, then repeats accepted
notes while they are held. It can also vary the velocity of each attack.

## Getting started

Place [`MIDI Chance.amxd`](../../dist/MIDI%20Chance.amxd?raw=true) before an instrument on a MIDI track.
Play a repeating clip with CHANCE at 50%, REPEATS at 1, and VEL RANDOM at 0%.
Listen for gaps, then return CHANCE to 100% to hear every input note.

## Controls

The four dials share one row, with values and units directly below them.
Click **PANIC** in the upper right to cancel pending repeats and release
held notes.

**REPEATS** counts the first attack. At 1× you hear only that attack.
At 4× you hear up to three more while holding the note. Hover over the
dial with Live's Info View open for a reminder.

| Control | Meaning |
| --- | --- |
| CHANCE | Probability that each incoming Note On is accepted, 0–100%, default 100% |
| REPEATS | Total attacks for an accepted note, 1–8, default 1; the first is immediate |
| INTERVAL | Time between repeated attacks, 10–500 ms, default 100 ms |
| VEL RANDOM | Random velocity variation, 0–100%, default 0%; resulting velocities stay in 1–127 |
| PANIC | Stop pending repeats and release notes held by the device |

## Usage

Hold a note with **REPEATS** at 4 and **INTERVAL** at 100 ms. The first
attack sounds immediately. Release the note early to cancel the remaining
attacks. Each retrigger releases the previous attack first.

Raise **VEL RANDOM** to vary attack strength. With
[Polaris Exciter](polaris-exciter.md), set VEL AMOUNT above zero so velocity
changes are audible. At 0% VEL RANDOM the incoming velocity is preserved.
At 100% VEL RANDOM the
device adds a uniform random offset of up to ±127 and clips the result to
1–127.

## Technical notes

The device draws probability once per original Note On and captures the
repeat and velocity settings for that note. Edits affect later notes. Live
saves and automates all four numeric controls. Held notes and random outcomes
are transient.

A zero-velocity Note On acts as Note Off. Releases follow arrival order for
each channel and pitch, including skipped notes. Non-note MIDI messages,
including CCs, pitch bend, pressure, program changes, clock, and SysEx,
bypass the probability filter.

## Limitations

INTERVAL uses Max's scheduler in milliseconds. Timing can drift under load
and does not follow Live's tempo. A new accepted attack at the same pitch
and channel retriggers the previous voice.

PANIC and transport stop cancel repeats and clear note history. Release held
keys before playing again. A late Note Off can otherwise cut a new note on
the same channel and pitch.

[All devices](../../README.md) · [Package setup](../development.md) · [Host checklist](../../tests/manual/midi-chance.md)
