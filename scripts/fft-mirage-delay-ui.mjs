// Native Live controls provide automation and Set/preset restoration. The
// parent patch owns routing, tempo, mode-dependent activation and actual time.
import { font, layout, liveTextColors, palette } from "./ui-theme.mjs";
import {
  present, label, menuStyle, dialStyle, mirageDisplay, frameX,
  firstLabelY, firstRowY, secondLabelY, secondRowY,
} from "./fft-mirage-common-ui.mjs";

export const MIRAGE_DELAY_DEVICE_WIDTH = 1050;
export const MIRAGE_DELAY_DEVICE_HEIGHT = layout.panelHeight;

const frameWidth = 336;
const spectralX = frameX + frameWidth + 2 * layout.sectionGap;
const spectralWidth = 156;
const delayX = spectralX + spectralWidth + 2 * layout.sectionGap;
const delayWidth = 212;
const outputX = delayX + delayWidth + 2 * layout.sectionGap;
const outputWidth = MIRAGE_DELAY_DEVICE_WIDTH - layout.margin - outputX;

function parameter(id, longname, shortname, initial, min, max, type, extra = {}) {
  return {
    parameter_enable: 1,
    varname: `MirageDelay${id[0].toUpperCase()}${id.slice(1)}`,
    saved_attribute_attributes: { valueof: {
      parameter_initial: [initial], parameter_initial_enable: 1,
      parameter_longname: longname, parameter_shortname: shortname,
      parameter_mmin: min, parameter_mmax: max, parameter_type: type, ...extra,
    } },
  };
}

function menu(id, longname, shortname, values, initial, rect, annotation) {
  return present(id, "live.menu", rect, {
    numoutlets: 3, outlettype: ["int", "", "float"],
    ...parameter(id, longname, shortname, initial, 0, values.length - 1, 2,
      { parameter_enum: values }),
    ...menuStyle, annotation,
  });
}

function dial(id, longname, shortname, initial, max, rect, annotation) {
  return present(id, "live.dial", rect, {
    numoutlets: 2, outlettype: ["", "float"],
    ...parameter(id, longname, shortname, initial, 0, max, 0,
      { parameter_unitstyle: 5 }),
    ...dialStyle,
    annotation,
  });
}

export function createMirageDelayUI() {
  const timeAnnotation = "Delay time in milliseconds when MODE is MS. ACTUAL shows the effective time, including the minimum needed by the selected FFT size. The dry signal stays direct.";
  const reverseAnnotation = "Reverse incoming audio once in overlapping grains whose length follows the delay time. Feedback repeats keep this direction. With reverse enabled, ACTUAL describes the grain-center delay; reversed attacks spread around this time.";
  const spectralRight = spectralX + 72 + layout.controlGap;
  const timeX = delayX + 76 + layout.controlGap;
  const actualY = 140;
  const actualHeight = 20;
  const dialColumn = 88;
  const mixX = outputX + dialColumn + layout.controlGap;
  const dialInset = (dialColumn - 64) / 2;
  const heading = { ...font.heading, textcolor: palette.text };
  const caption = { ...font.help, textcolor: palette.muted, textjustification: 1 };
  const boxes = [
    present("mirage-delay-background", "panel", [0, 0, MIRAGE_DELAY_DEVICE_WIDTH, MIRAGE_DELAY_DEVICE_HEIGHT], {
      background: 1, ignoreclick: 1, border: 0, rounded: 0, bgcolor: palette.background,
    }),
    ...mirageDisplay({
      title: "FFT MIRAGE DELAY", titleWidth: 184, subtitle: "SPECTRAL ECHO", frameWidth, prefix: "MirageDelay",
    }),
    ...[spectralX, delayX, outputX].map((x, index) => present(`control-divider-${index}`, "panel", [
      x - layout.sectionGap, layout.margin, layout.divider, MIRAGE_DELAY_DEVICE_HEIGHT - 2 * layout.margin,
    ], {
      background: 1, ignoreclick: 1, border: 0, rounded: 0, bgcolor: palette.border,
    })),
    label("spectral-title", "SPECTRAL MIRROR", [spectralX, 8, spectralWidth, 16], heading),
    label("divisions-label", "N", [spectralX, firstLabelY, 72, 16]),
    menu("divisions", "Divisions", "N", ["1", "2", "4", "8", "16", "32", "64"], 2,
      [spectralX, firstRowY, 72, layout.fieldHeight.large],
      "N=1 reverses the whole spectrum. N≥2 compresses it into N equal bands, alternating forward and reversed copies. Mirage is applied once; feedback repeats preserve the transformed sound."),
    label("size-label", "FFT SIZE", [spectralRight, firstLabelY, 76, 16]),
    menu("size", "FFT Size", "FFT Size", ["1024", "2048", "4096", "8192"], 1,
      [spectralRight, firstRowY, 76, layout.fieldHeight.large],
      "FFT length in samples. Larger sizes give finer frequency detail and more time smearing, and raise the minimum delay time. Can be changed during playback; the dry path remains direct."),
    label("display-label", "DISPLAY", [spectralX, secondLabelY, 72, 16]),
    menu("display", "Display", "Display", ["IN", "WET", "OUT"], 1,
      [spectralX, secondRowY, 72, layout.fieldHeight.large],
      "Show the input, delayed wet signal, or mixed output in the spectrogram. Does not change the sound."),
    label("reverse-label", "REVERSE", [spectralRight, secondLabelY, 76, 16]),
    present("reverse", "live.text", [spectralRight, secondRowY, 76, layout.buttonHeight], {
      numoutlets: 2, outlettype: ["", ""],
      ...parameter("reverse", "Reverse", "Reverse", 0, 0, 1, 2, { parameter_enum: ["OFF", "ON"] }),
      mode: 1, outputmode: 0, text: "OFF", texton: "ON", ...font.button,
      ...liveTextColors, bordercolor: palette.border, focusbordercolor: palette.accent,
      annotation: reverseAnnotation,
    }),
    label("delay-title", "DELAY TIME", [delayX, 8, delayWidth, 16], heading),
    label("mode-label", "MODE", [delayX, firstLabelY, 76, 16]),
    menu("mode", "Time Mode", "Mode", ["MS", "SYNC"], 0, [delayX, firstRowY, 76, layout.fieldHeight.large],
      "MS uses the TIME value. SYNC follows Live's tempo using NOTE and FEEL. ACTUAL shows the effective delay time."),
    label("delay-time-label", "TIME", [timeX, firstLabelY, 128, 16]),
    present("time", "live.numbox", [timeX, firstRowY, 128, layout.fieldHeight.large], {
      numoutlets: 2, outlettype: ["", "float"],
      ...parameter("time", "Delay Time", "Time", 250, 1, 8000, 0,
        { parameter_unitstyle: 2 }),
      appearance: 0, ...font.value, valuepopup: 0,
      activebgcolor: palette.surface, textcolor: palette.accent,
      bordercolor: palette.border, focusbordercolor: palette.accent,
      activetricolor: palette.accent, activetricolor2: palette.accent,
      annotation: timeAnnotation,
    }),
    label("note-label", "NOTE", [delayX, secondLabelY, 76, 16]),
    menu("note", "Sync Note", "Note", ["1/32", "1/16", "1/8", "1/4", "1/2", "1/1"], 3,
      [delayX, secondRowY, 76, layout.fieldHeight.large],
      "Delay note length when MODE is SYNC. Follows Live's current tempo. Times shorter than the FFT minimum or longer than 8 seconds are limited; see ACTUAL."),
    label("feel-label", "FEEL", [timeX, secondLabelY, 128, 16]),
    menu("feel", "Sync Feel", "Feel", ["STRAIGHT", "DOTTED", "TRIPLET"], 0,
      [timeX, secondRowY, 128, layout.fieldHeight.large],
      "STRAIGHT uses the selected note length, DOTTED multiplies it by 1.5, and TRIPLET by 2/3. Used in SYNC mode."),
    present("actual-divider", "panel", [delayX, 132, delayWidth, layout.divider], {
      background: 1, ignoreclick: 1, border: 0, rounded: 0, bgcolor: palette.border,
    }),
    label("actual-label", "ACTUAL", [delayX, actualY, 76, actualHeight]),
    label("actual-time", "250.0 ms", [timeX, actualY, 128, actualHeight], {
      ...font.value, textcolor: palette.text,
      annotation: "Effective delay time and repeat interval after the FFT minimum and maximum delay limits. In reverse mode the first echo uses the center of the reversed grains, rather than an exact attack time.",
    }),
    label("output-title", "REPEATS / OUTPUT", [outputX, 8, outputWidth, 16], heading),
    label("feedback-label", "FEEDBACK", [outputX, firstLabelY, dialColumn, 16], { textjustification: 1 }),
    dial("feedback", "Feedback", "Feedback", 50, 95, [outputX + dialInset, firstRowY, 64, 62],
      "Amount of wet signal returned to the repeating delay. Repeats preserve the first echo's spectral character and playback direction, and decay at the selected gain. Maximum 95%."),
    label("feedback-caption", "REPEATS", [outputX, 116, dialColumn, 16], caption),
    label("mix-label", "DRY / WET", [mixX, firstLabelY, dialColumn, 16], { textjustification: 1 }),
    dial("mix", "Dry Wet", "Dry/Wet", 50, 100, [mixX + dialInset, firstRowY, 64, 62],
      "Mix direct input with the delayed wet signal. 0% is dry only; 100% is wet only. The dry path has no added FFT delay."),
    label("mix-caption", "DIRECT DRY", [mixX, 116, dialColumn, 16], caption),
  ];

  const parameters = Object.fromEntries(boxes.filter(({ box }) => box.parameter_enable === 1)
    .map(({ box }) => {
      const value = box.saved_attribute_attributes.valueof;
      return [box.id, [value.parameter_longname, value.parameter_shortname, 0]];
    }));
  parameters.parameterbanks = {
    0: { index: 0, name: "Mirage Delay", parameters: ["time", "note", "mode", "feedback", "mix", "reverse", "divisions", "size"] },
    1: { index: 1, name: "Time / Display", parameters: ["mode", "time", "note", "feel", "display", "-", "-", "-"] },
  };
  parameters.inherited_shortname = 1;
  return structuredClone({ boxes, parameters });
}
