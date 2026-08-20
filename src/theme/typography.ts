/**
 * PharmaNear typography — spec §3.3
 * Latin/French: Inter (loaded via expo-google-fonts)
 * Arabic: IBM Plex Sans Arabic (loaded via expo-google-fonts)
 * Never use decorative/calligraphic Arabic for body or medical text.
 */
export const FontFamily = {
  // Latin / French
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semiBold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',

  // Arabic (RTL)
  regularAr: 'IBMPlexSansArabic_400Regular',
  mediumAr: 'IBMPlexSansArabic_500Medium',
  boldAr: 'IBMPlexSansArabic_700Bold',

  // System fallbacks used before fonts load
  systemRegular: 'System',
} as const;

export const FontSize = {
  xs: 11,
  sm: 13,
  base: 15,
  md: 17,
  lg: 20,
  xl: 24,
  xxl: 28,
  display: 34,
} as const;

export const LineHeight = {
  tight: 1.2,
  normal: 1.5,
  relaxed: 1.7,
} as const;

export const LetterSpacing = {
  tight: -0.3,
  normal: 0,
  wide: 0.5,
  caps: 0.8,
} as const;
