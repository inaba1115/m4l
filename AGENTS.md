# Working on m4l

This repository contains Max for Live instruments, audio effects, and MIDI
effects. These instructions apply throughout the repository.

- Write documentation, code comments, commit messages, and pull request
  titles and descriptions in English.
- Check [the device registry](scripts/devices.mjs) for device names, types,
  and patcher filenames. Read the relevant section of the
  [architecture guide](docs/architecture.md) before changing signal flow.
- For interface changes, follow the [design guidelines](DESIGN.md) and
  use the [design review checklist](DESIGN.md#12-design-review-checklist).

## Choose the editing entry point

The table lists the files that own each top-level patcher. The build
overwrites the eight patchers produced by scripts.

| Device | Edit this file |
| --- | --- |
| Polaris Exciter | `source/Polaris-Exciter.maxpat` |
| Polaris Modal | `source/Polaris-Modal.maxpat` |
| MIDI Chance | `source/MIDI-Chance.maxpat` |
| FFT Mirage | `scripts/build-fft-mirage.mjs` |
| FFT Mirage Delay | `scripts/build-fft-mirage-delay.mjs` |
| Exp Dist Trigger | `scripts/build-exp-dist-trigger.mjs` |
| MIDI Router | `scripts/build-midi-router.mjs` |
| N Circles | `scripts/build-n-circles.mjs` |
| Fingerboard | `scripts/build-fingerboard.mjs` |
| Note Memory | `scripts/build-note-memory.mjs` |
| Scatter Brain | `scripts/build-scatter-brain.mjs` |

- Edit runtime models, MIDI processing, and parameter helpers in `javascript/`.
  Edit custom drawing and pointer interactions in `jsui/`.
- Edit Polaris Exciter DSP directly in `code/polaris.exciter.gendsp`.
- Edit FFT presentation controls in `scripts/fft-mirage-ui.mjs` and
  `scripts/fft-mirage-delay-ui.mjs`. The builders generate the mixer and delay
  Gen patchers and the shared `patchers/fft.mirage.spectral.maxpat`.
- Edit the shared kernel in `code/fft.mirage.kernel.genexpr`. The build
  replaces the codebox inside the checked-in `.gendsp` scaffold. Edit delay
  DSP in `code/fft.mirage.delay.*.genexpr`. Check both effects after changing
  the shared kernel or spectral patcher.
- The six generated MIDI effects use `source/MIDI-Chance.maxpat` as a
  metadata template. Review changes across all six when editing that template.

## Preserve runtime behavior

- **Max** — Keep the project metadata, including the `searchpath` dictionary,
  valid. Preserve patch cord execution order where messages depend on it.
  Keep parameter identities, ranges, defaults, automation mappings, and saved
  data formats stable during refactors. Test recall with an existing Set.
- **JavaScript** — Keep Max `js` and `jsui` scripts ES5-compatible. Use Node.js
  APIs only in build tools and tests. Keep transient gestures and highlights
  separate from saved settings. Account for pending callbacks and held notes
  when changing MIDI stop, bypass, or retrigger behavior.
- **Gen and DSP** — Preserve channel routing, parameter units, and latency
  during refactors. Exercise sample-rate changes and boundary values when
  changing DSP. Keep audio processing in Max and Gen. Max `Task` callbacks
  run at low priority and cannot guarantee sample-accurate timing.

## Build and verify

See the [development guide](docs/development.md) for package setup and the
source file table. Run commands from the repository root.

| Command | Purpose |
| --- | --- |
| `make build` | Regenerate derived files and package the unfrozen devices. |
| `make test` | Check the existing build for stale files and run validation and regression tests without rebuilding. |
| `make check` | Build first, then test. This is also the default `make` target. |
| `make check-dist` | Validate all frozen release candidates in `dist/` without rebuilding them. |

1. Add or update regression coverage in [tests/automated](tests/automated)
   for behavior changes. Update the device guide and the corresponding
   [manual checklist](tests/manual) when user-facing behavior changes.
2. Run `make check` after device or build changes. Review the diff and commit
   affected generated files in `source/`, `patchers/`, `code/`, and `devices/`
   alongside their inputs. Never hand-edit `devices/*.amxd`.
3. For audio, MIDI, UI, or persistence changes, use the relevant checklist
   in Live and Max. Check the Console and verify Set and preset recall.
   Automated checks cannot compile Gen, render the device in Live, or verify
   the sound.
4. In the pull request, summarize the change and any compatibility impact.
   Report automated results separately from host checks. Record the tested
   commit and Live/Max versions for host results. Identify any checks still
   pending. For documentation-only edits, verify paths, links, and commands.

## Distribution

Keep development devices in `devices/` unfrozen. For a release, use the
[distribution guide](docs/distribution.md) to save a separate copy in `dist/`,
collect dependencies, then freeze and save it in Max. Verify the frozen
device outside the repository with the development package off the search
path. A successful `make check` only verifies the development build.
Run `make check-dist` on the complete set and commit only the copies verified
in isolation. Keep the permitted filenames in `.gitignore` in sync with
`scripts/devices.mjs`.
