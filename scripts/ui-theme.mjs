// Build-time presentation defaults from DESIGN.md. Retain the Max RGBA
// values already in use. Rounding their RGB channels to bytes gives the
// documented swatches without changing the serialized patchers.
export const palette = {
  background: [0.055, 0.066, 0.075, 1],
  surface: [0.09, 0.106, 0.118, 1],
  plot: [0.036, 0.046, 0.055, 1],
  border: [0.19, 0.23, 0.25, 1],
  text: [0.83, 0.88, 0.9, 1],
  secondary: [0.59, 0.67, 0.7, 1],
  muted: [0.47, 0.56, 0.59, 1],
  accent: [0.22, 0.88, 0.89, 1],
  highlight: [232 / 255, 247 / 255, 250 / 255, 1],
};

export const font = {
  family: "Arial",
  title: { fontsize: 16, fontface: 1 },
  heading: { fontsize: 10, fontface: 1 },
  label: { fontsize: 10 },
  value: { fontsize: 11 },
  button: { fontsize: 10, fontface: 1 },
  axis: { min: 9, max: 10 },
  help: { fontsize: 9 },
};

export const layout = {
  panelHeight: 169,
  margin: 12,
  grid: 4,
  controlGap: 8,
  sectionGap: 16,
  fieldHeight: { compact: 22, standard: 23, large: 24 },
  buttonHeight: 24,
  divider: 1,
};

// Existing MIDI comments use 9 px, including parameter labels. Keep this
// separate from the 10 px target until each layout is reviewed in Live.
export const midiLabel = {
  fontsize: 9, fontname: font.family, textcolor: palette.secondary, ignoreclick: 1,
};
export const midiSlider = [0.12, 0.33, 0.35, 1];

// live.text uses activetextcolor for its active OFF state.
// https://docs.cycling74.com/reference/live.text/
export const liveTextColors = {
  activebgcolor: palette.surface, activebgoncolor: palette.accent,
  activetextcolor: palette.text, activetextoncolor: palette.background,
  bgcolor: palette.surface, bgoncolor: palette.accent, textcolor: palette.text,
};
