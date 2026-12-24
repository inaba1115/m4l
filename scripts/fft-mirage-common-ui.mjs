// Shared build-time geometry and native control styling for both FFT effects.
import { font, layout, palette } from "./ui-theme.mjs";

const axisWidth = 32;
export const frameX = layout.margin + axisWidth + layout.controlGap;
const frameHeight = 52;
export const firstLabelY = 28;
export const firstRowY = firstLabelY + 16 + layout.grid;
export const secondLabelY = firstRowY + layout.fieldHeight.large + layout.controlGap;
export const secondRowY = secondLabelY + 16 + layout.grid;

export const menuStyle = {
  ...font.value, activebgcolor: palette.surface,
  textcolor: palette.accent, bordercolor: palette.border,
  focusbordercolor: palette.accent, hltcolor: palette.accent,
  hlttextcolor: palette.background,
};

// Keep the value arc and needle in Live's native colors, as on Polaris Exciter.
export const dialStyle = {
  appearance: 3, shownumber: 1, showname: 0, valuepopup: 0, ...font.value, textcolor: palette.text,
};

export function present(id, maxclass, rect, properties = {}) {
  return { box: { id, maxclass, numinlets: 1, numoutlets: 0,
    patching_rect: rect, presentation: 1, presentation_rect: rect,
    ...properties } };
}

export function label(id, text, rect, properties = {}) {
  return present(id, "comment", rect, { text, fontname: font.family, ...font.label,
    textcolor: palette.secondary, textjustification: 0, ignoreclick: 1, ...properties });
}

function spectrogram(channel, top, frameWidth, prefix) {
  const inset = layout.divider;
  const axis = { fontsize: font.axis.min, textjustification: 2 };
  return [
    present(`plot-frame-${channel}`, "panel", [frameX, top, frameWidth, frameHeight], {
      background: 1, ignoreclick: 1, border: 0, rounded: 0, bgcolor: palette.border,
    }),
    present(`spectrogram-${channel}`, "spectroscope~", [
      frameX + inset, top + inset, frameWidth - 2 * inset, frameHeight - 2 * inset,
    ], {
      numinlets: 2, numoutlets: 1, outlettype: ["list"],
      varname: `${prefix}Spectrogram${channel.toUpperCase()}`, parameter_enable: 0, ignoreclick: 1,
      // Max calls the history display "sonogram". Horizontal orientation is
      // time along x, frequency along y; scroll 2 is Forward Scroll.
      // https://docs.cycling74.com/reference/spectroscope~/
      sono: 1, orientation: 0, scroll: 2, logfreq: 0, logamp: 1,
      monochrome: 1, interval: 40, domain: [0, 22050], range: [0, 1],
      bgcolor: palette.plot, fgcolor: palette.accent,
      sonomonobgcolor: palette.plot, sonomonofgcolor: palette.accent,
      markercolor: palette.muted,
      annotation: `${channel.toUpperCase()} channel spectrum over time. Frequency rises from 0 Hz at the bottom to Nyquist at the top. Brightness shows level; DISPLAY selects IN, WET or OUT.`,
    }),
    label(`nyquist-label-${channel}`, "NYQ", [layout.margin, top, axisWidth, 16], axis),
    label(`channel-label-${channel}`, channel.toUpperCase(),
      [layout.margin, top + (frameHeight - 16) / 2, axisWidth, 16], {
        ...font.heading, textjustification: 2, textcolor: palette.accent,
      }),
    label(`frequency-zero-${channel}`, "0 Hz", [layout.margin, top + frameHeight - 16, axisWidth, 16], axis),
  ];
}

export function mirageDisplay({ title, titleWidth, subtitle, frameWidth, prefix }) {
  const upperPlot = 32;
  const lowerPlot = upperPlot + frameHeight + layout.controlGap;
  const captionY = lowerPlot + frameHeight + layout.grid;
  return [
    label("title", title, [layout.margin, 4, titleWidth, 24], {
      ...font.title, textcolor: palette.text,
    }),
    label("subtitle", subtitle, [layout.margin + titleWidth + layout.controlGap, 8, 160, 16], {
      ...font.heading, textcolor: palette.accent,
    }),
    // Keep stereo channels separate: a mono sum would hide antiphase content.
    ...spectrogram("l", upperPlot, frameWidth, prefix),
    ...spectrogram("r", lowerPlot, frameWidth, prefix),
    label("axis-caption", "STEREO L / R · LINEAR 0–NYQUIST", [frameX, captionY, 240, 16], {
      ...font.help, textcolor: palette.muted,
    }),
    label("time-caption", "TIME →", [frameX + frameWidth - 64, captionY, 64, 16], {
      ...font.help, textcolor: palette.muted, textjustification: 2,
    }),
  ];
}
