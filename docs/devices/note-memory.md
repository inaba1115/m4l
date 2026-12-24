# Note Memory

Note Memory remembers incoming MIDI pitches on a two-row keyboard. Edit the
selection and audition it as a chord while incoming MIDI passes through.

## Getting started

Load [`Note Memory.amxd`](../../dist/Note%20Memory.amxd?raw=true) before an instrument. Play three notes one
at a time and release them. Click a lit key to remove it, then press **PLAY**
to hear the two remaining notes together. Press **CLEAR** to start over.

## Controls

Open Live's Info View and hover over the keyboard for a reminder of how
notes are selected.

| Control | Meaning | Default |
| --- | --- | --- |
| Piano keys | Click to select/deselect an exact pitch; clicking never generates MIDI | All unselected |
| PLAY | Play a snapshot of all selected pitches simultaneously | Momentary |
| CLEAR | Deselect all 128 keys | Momentary |
| VELOCITY | Generated Note On velocity, 1–127 | 100 |
| LENGTH | Generated MIDI gate duration, 1–10,000 ms | 500 ms |

The upper row runs from **C-2 to B2 (MIDI 0–59)** and the lower row from
**C3 to G8 (MIDI 60–127)**. Octave labels follow Live's MIDI 60 = C3 convention.
Cyan keys show the remembered pitches. A short bright line marks each
selected black key. Click below a black key to select the white key beneath it.

The **SELECTED** area beside the upper row shows the selection count.
Hover over a key to see its note name and MIDI number there.

Drag VELOCITY or LENGTH vertically or type a value. Both apply to the next
PLAY. CLEAR resets the count immediately and leaves any current chord
playing until its scheduled release.

## Usage

A Note On with velocity greater than zero selects its exact MIDI note number.
Note Off, including a zero-velocity Note On, leaves memory unchanged. Repeated
Note Ons have no additional effect. Different channels share the same pitch's
selection; different octaves stay separate. Sustain, pitch bend, and other
controllers do not change the remembered pitches.

Clicking a selected key removes it even if an input key is still held. Its
eventual Note Off does not restore the selection; the next positive-velocity
Note On selects it again. CLEAR affects memory only: it neither cancels an
existing generated chord nor changes incoming MIDI.

### Chord playback

PLAY captures the selected pitches, VELOCITY, and LENGTH at the click. It emits
all selected Note Ons as one chord, then the matching Note Offs after LENGTH.
The MIDI messages are serialized; playback is not sample-accurate. An empty
selection makes PLAY a no-op, including while an earlier chord is playing.

A new nonempty PLAY releases the previous generated chord before issuing the
new Note Ons. Its old release callback is canceled so it cannot end the new
chord. Key edits, CLEAR, and parameter changes do not redirect, shorten, or
extend an already playing chord. Generated notes do not feed back into memory.

## Technical notes

### Saving and lifecycle

The complete 128-note selection saves as one non-automatable state value, using
`pattr` persistence. VELOCITY and LENGTH are saved native parameters and support
automation. Save either a Live Set or device preset to retain them. Restore
replaces the current selection and parameters without starting playback.
Generated-note ownership and release timers are not saved.

Manual PLAY works while transport is stopped. A playing-to-stopped transition,
device/rack deactivation, preset restoration, or deletion requests release of
owned generated notes and cancels pending playback. Stop and deactivation keep
memory intact; recall installs the saved memory. Starting transport or enabling
the device does not replay it automatically.

Cleanup sends the generated pitches' Note Offs rather than channel-wide
all-notes-off or sustain-off messages. It does not intentionally stop unrelated
input voices. Host bypass/rack delivery and deletion cleanup need Live testing;
delivery after the host disconnects a device cannot be guaranteed.

### Incoming MIDI

Input channel messages retain their MIDI values and order, with explicit
status bytes emitted so generated notes cannot corrupt running status.
Running-status compression is not preserved byte for byte. Realtime messages
can interleave normally. During SysEx, generated messages wait for a safe
message boundary; the latest pending PLAY snapshot replaces earlier pending
requests. Its gate duration starts when the chord is actually emitted. A due
release also waits for the SysEx boundary, and lifecycle cleanup cancels any
pending attack. Message availability still depends on Live's MIDI routing.

## Limitations

LENGTH is a MIDI gate duration, not an audio hard cut. Sustain pedals,
instrument release envelopes, and downstream effects can keep audio sounding
after Note Off. Test LENGTH with a sustained synth and short release first.

MIDI 1.0 cannot distinguish independent sources with the same channel and
pitch. Incoming channel-1 notes that overlap selected pitches can therefore
be affected by generated Note Offs, and input Note Offs can affect the generated
chord. Separate instrument tracks avoid this collision. Upstream sustain and
other channel-wide controllers can affect generated channel-1 notes too.

[All devices](../../README.md) · [Package setup](../development.md) · [Host checklist](../../tests/manual/note-memory.md)
