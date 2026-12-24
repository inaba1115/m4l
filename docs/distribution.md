# Distribution

A frozen Max for Live device packages its runtime dependencies inside one
`.amxd`. Recipients need Live with Max for Live available. They can load
that file without installing this repository.

Keep [development builds](../devices) unfrozen. Save release candidates
directly under [dist/](../dist) using the exact names in the
[device registry](../scripts/devices.mjs). Commit each file only after
checking it outside the development package.

## Prepare a copy

1. [Install the complete package](development.md#install-for-development).
   Run `make check` and confirm the inputs match the commit you plan to
   distribute with `git status --short`. Record `git rev-parse HEAD` before
   freezing. The build only creates unfrozen devices in `devices/`.
2. Load the device from `devices/` in Live. Click **Edit** to open it in Max
   and resolve any Console errors.
3. Choose **File > Save As...** and save a separate copy at
   `dist/<device name>.amxd`, for example `dist/MIDI Chance.amxd`. Keep the
   original filename, including spaces and capitalization. Confirm the
   editor points to the copy before freezing.
4. Open the copy's Project window. Check that every dependency listed below
   resolves. Add missing files, including scripts loaded through `include()`.
5. Click **Freeze Device**, then **Save**. Max embeds the files when it saves
   the copy in its current location. Close the editor.
6. [Check the file](#check-the-files) and repeat for the other devices.
   Keep backups and intermediate files outside `dist/`.

## Dependencies

Select a device name to open its Live and Max checklist.

| Host checklist | Dependencies to collect |
| --- | --- |
| [Polaris Exciter](../tests/manual/polaris-exciter.md) | `code/polaris.exciter.gendsp` |
| [Polaris Modal](../tests/manual/polaris-modal.md) | `jsui/polaris.modal.ui.js`, `jsui/polaris.radius.fine.js`, `jsui/polaris.rotate.fine.js`, `javascript/polaris.poles.js`, `javascript/polaris.cascade.js` |
| [MIDI Chance](../tests/manual/midi-chance.md) | `javascript/midi.chance.js` |
| [MIDI Router](../tests/manual/midi-router.md) | `javascript/midi.router.js` |
| [Exp Dist Trigger](../tests/manual/exp-dist-trigger.md) | `javascript/exp.dist.trigger.js` |
| [N Circles](../tests/manual/n-circles.md) | `jsui/n.circles.ui.js`, `jsui/n.circles.transpose.js`, `javascript/n.circles.midi.js` |
| [Fingerboard](../tests/manual/fingerboard.md) | `jsui/fingerboard.ui.js`, `javascript/fingerboard.controls.js`, `javascript/fingerboard.midi.js` |
| [Note Memory](../tests/manual/note-memory.md) | `jsui/note.memory.ui.js`, `javascript/note.memory.js` |
| [Scatter Brain](../tests/manual/scatter-brain.md) | `jsui/scatter.brain.ui.js`, `javascript/scatter.brain.js`, `javascript/scatter.brain.model.js` (included by both scripts) |
| [FFT Mirage](../tests/manual/fft-mirage.md) | `patchers/fft.mirage.spectral.maxpat`, `code/fft.mirage.kernel.gendsp`, `code/fft.mirage.mix.gendsp` |
| [FFT Mirage Delay](../tests/manual/fft-mirage-delay.md) | `patchers/fft.mirage.spectral.maxpat`, `code/fft.mirage.kernel.gendsp`, `code/fft.mirage.delay.taps.gendsp`, `code/fft.mirage.delay.repeat-time.gendsp`, `code/fft.mirage.delay.mix.gendsp` |

## Check the files

From the repository root, check one device as soon as you save it. Pass
its registered name without the extension.

```bash
npm run check:dist -- "MIDI Chance"
```

When all eleven copies are ready, check the entire directory.

```bash
make check-dist
```

The full check is also available as `npm run check:dist`. It reports missing
or unexpected `.amxd` filenames and requires regular files directly under
`dist/`. The single-device command checks only the named candidate. Neither
command builds, freezes, unpacks to disk or modifies files.

The checker reads the AMXD device type and frozen archive directory using
the layout described by [Ableton's maxdiff](https://github.com/Ableton/maxdevtools/tree/5b39dec9a203d2747ff1d08e10c849742a4e654a/maxdiff).
It checks the main patcher and looks for the runtime filenames listed in
the source patcher's `dependency_cache`. If it reports an unfrozen copy,
freeze and save again. For missing files, check the [dependency table](#dependencies)
and the Max Project window before saving another frozen copy.

A passing check cannot establish that the embedded files are current or
that the device works in Live. Test the exact files you intend to commit.

## Verify standalone loading

1. Copy only the frozen `.amxd` to a temporary folder outside the repository.
2. Quit Live and Max. Temporarily move the package out of `Packages` or
   disable its File Preferences entry. Check for other copies of its
   dependencies on the search path.
3. Restart Live and load the isolated file on a new track. Keep it frozen.
   Check the Console for missing files, project errors, and Gen failures.
4. Run the linked host checklist for the device using the isolated file.
   Skip development installation steps. Check Set and preset recall.
   Repeat with each device in its own temporary folder.
5. Restore the development package or File Preferences entry after testing.
   For any failed device, fix the cause and repeat the build, Freeze and
   standalone checks on the replacement.

## Record and commit

Record the source commit, Live and Max versions, operating system, per-device
results and known limitations in the release PR. Report the automated file
checks separately from the host results.

Run `make check-dist` again and review `git status --short -- dist/`.
Git allows the registered filenames and this directory's README. Stage only
verified copies. Check `git diff --cached --stat -- dist/` before committing.
Link the verified files from the root README and test each download. A
tagged GitHub Release can also include the same verified files.

Cycling '74 documents [Freeze and Save](https://docs.cycling74.com/userguide/m4l/live_freezing/)
and [device projects and dependency collection](https://docs.cycling74.com/userguide/projects/#max-for-live-device-projects).
