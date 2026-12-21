export const palette = {
  charcoal: "#1C1C1C",
  sage: "#DADDD8",
  linen: "#ECEBE4",
  mist: "#EEF0F2",
  ghost: "#FAFAFF",
  raised: "#242424",
  overlay: "#2D2D2D",
  mutedDark: "#9A9D98",
  mutedLight: "#5E615C",
  success: "#3F7D5C",
  warning: "#B7791F",
  error: "#B4443B",
} as const;

export type PaletteKey = keyof typeof palette;

export const contrastPairs = [
  { fg: palette.ghost, bg: palette.charcoal, label: "ghost on charcoal" },
  { fg: palette.ghost, bg: palette.raised, label: "ghost on raised" },
  { fg: palette.mutedDark, bg: palette.charcoal, label: "muted on charcoal" },
  { fg: palette.charcoal, bg: palette.mist, label: "charcoal on mist" },
  { fg: palette.charcoal, bg: palette.ghost, label: "charcoal on ghost" },
  { fg: palette.charcoal, bg: palette.linen, label: "charcoal on linen" },
  { fg: palette.mutedLight, bg: palette.ghost, label: "muted on ghost" },
  { fg: palette.mutedLight, bg: palette.mist, label: "muted on mist" },
] as const;
