// Native Live controls keep automation and preset storage in Live's parameter
// system. This module only builds presentation objects; the parent patch owns
// signal routing, parameter restoration and the live sample-rate domain.
import { font, layout, palette } from "./ui-theme.mjs";
import {
  present, label, menuStyle, dialStyle, mirageDisplay, frameX,
  firstLabelY, firstRowY, secondLabelY, secondRowY,
} from "./fft-mirage-common-ui.mjs";

export const MIRAGE_DEVICE_WIDTH = 820;
export const MIRAGE_DEVICE_HEIGHT = layout.panelHeight;

const frameWidth = 492;
const dividerX = frameX + frameWidth + layout.sectionGap;
const controlsX = dividerX + layout.sectionGap;
const controlsWidth = MIRAGE_DEVICE_WIDTH - layout.margin - controlsX;
const columnWidth = (controlsWidth - layout.controlGap) / 2;
const secondColumnX = controlsX + columnWidth + layout.controlGap;

function menu(id, longname, shortname, values, initial, rect, annotation) {
  return present(id, "live.menu", rect, {
    numoutlets: 3, outlettype: ["int", "", "float"], parameter_enable: 1,
    varname: `Mirage${id[0].toUpperCase()}${id.slice(1)}`,
    ...menuStyle, annotation,
    saved_attribute_attributes: { valueof: {
      parameter_enum: values, parameter_initial: [initial],
      parameter_initial_enable: 1, parameter_longname: longname,
      parameter_shortname: shortname, parameter_mmin: 0,
      parameter_mmax: values.length - 1, parameter_type: 2,
    } },
  });
}

export function createMirageUI() {
  const dialWidth = 64;
  const boxes = [
    present("mirage-background", "panel", [0, 0, MIRAGE_DEVICE_WIDTH, MIRAGE_DEVICE_HEIGHT], {
      background: 1, ignoreclick: 1, border: 0, rounded: 0, bgcolor: palette.background,
    }),
    ...mirageDisplay({
      title: "FFT MIRAGE", titleWidth: 124, subtitle: "SPECTRAL REFLECTION", frameWidth, prefix: "Mirage",
    }),
    present("control-divider", "panel", [
      dividerX, layout.margin, layout.divider, MIRAGE_DEVICE_HEIGHT - 2 * layout.margin,
    ], {
      background: 1, ignoreclick: 1, border: 0, rounded: 0, bgcolor: palette.border,
    }),
    label("control-title", "SPECTRAL MIRROR", [controlsX, 8, controlsWidth, 16], {
      ...font.heading, textcolor: palette.text,
    }),
    label("divisions-label", "N", [controlsX, firstLabelY, columnWidth, 16]),
    menu("divisions", "Divisions", "N", ["1", "2", "4", "8", "16", "32", "64"], 2,
      [controlsX, firstRowY, columnWidth, layout.fieldHeight.large],
      "N=1 reverses the entire spectrum. N≥2 compresses the full spectrum into each of N equal bands, alternating forward and reversed copies."),
    label("size-label", "FFT SIZE", [secondColumnX, firstLabelY, columnWidth, 16]),
    menu("size", "FFT Size", "FFT Size", ["1024", "2048", "4096", "8192"], 1,
      [secondColumnX, firstRowY, columnWidth, layout.fieldHeight.large],
      "FFT length in samples. Larger sizes resolve finer frequency detail with more time smearing. Can be changed during playback."),
    label("display-label", "DISPLAY", [controlsX, secondLabelY, columnWidth, 16]),
    menu("display", "Display", "Display", ["IN", "WET", "OUT"], 1,
      [controlsX, secondRowY, columnWidth, layout.fieldHeight.large],
      "Choose the signal shown in the spectrogram: input, transformed wet signal, or mixed output. Does not change the sound."),
    present("mix", "live.dial", [secondColumnX + (columnWidth - dialWidth) / 2, secondRowY, dialWidth, 62], {
      numoutlets: 2, outlettype: ["", "float"], parameter_enable: 1,
      varname: "MirageMix", ...dialStyle,
      annotation: "Mix the latency-aligned original and transformed signals. 0% is dry only; 100% is wet only.",
      saved_attribute_attributes: { valueof: {
        parameter_initial: [50], parameter_initial_enable: 1,
        parameter_longname: "Dry Wet", parameter_shortname: "Dry/Wet",
        parameter_mmin: 0, parameter_mmax: 100, parameter_type: 0,
        parameter_unitstyle: 5,
      } },
    }),
    label("mix-label", "DRY / WET", [secondColumnX, secondLabelY, columnWidth, 16], {
      textjustification: 1,
    }),
  ];

  const parameters = Object.fromEntries(boxes.filter(({ box }) => box.parameter_enable === 1)
    .map(({ box }) => {
      const value = box.saved_attribute_attributes.valueof;
      return [box.id, [value.parameter_longname, value.parameter_shortname, 0]];
    }));
  parameters.parameterbanks = { 0: { index: 0, name: "FFT Mirage",
    parameters: ["divisions", "size", "mix", "display", "-", "-", "-", "-"],
  } };
  parameters.inherited_shortname = 1;
  // Each caller may customize patching coordinates and the samplerate readout
  // without altering presentation coordinates or a subsequent generated UI.
  return structuredClone({ boxes, parameters });
}
