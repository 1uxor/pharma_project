/**
 * PharmaNear design system — color tokens
 * "Moroccan fusion × medical precision"
 * See spec §3.1
 */
export const Colors = {
  // Brand — primary green (zellige/flag-adjacent, used for primary actions, open/in-stock signals)
  primary: '#0F6E4F',
  primaryLight: '#1A9068',
  primaryDark: '#0A4D38',

  // Brand — secondary teal (Casablanca Art-Deco era, map accents, secondary CTAs)
  secondary: '#0E8C89',
  secondaryLight: '#13ABA8',
  secondaryDark: '#0A6B69',

  // Terracotta — duty/night identity ONLY (zellige tilework echo)
  // Reserved for exactly one meaning: pharmacies de garde / night duty
  duty: '#C1622D',
  dutyLight: '#D97940',
  dutyDark: '#9A4E23',

  // Surfaces
  background: '#FAF7F2',    // warm sand off-white (not pure white)
  surface: '#FFFFFF',
  surfaceAlt: '#F0EEE9',    // soft gray for cards / dividers

  // Text
  textPrimary: '#1B2320',   // ink (not pure black)
  textSecondary: '#4A5754',
  textTertiary: '#8A9896',
  textInverse: '#FFFFFF',
  textOnPrimary: '#FFFFFF',

  // Status — universal/medical, never overload with brand colors
  statusOpen: '#22863A',         // green: open / in stock
  statusOpenBg: '#E8F5EC',
  statusClosingSoon: '#B45309',  // amber: closing soon / low stock
  statusClosingSoonBg: '#FEF3C7',
  statusClosed: '#DC2626',       // red: closed / out of stock
  statusClosedBg: '#FEE2E2',
  statusUnknown: '#6B7280',      // gray: unknown hours / unknown stock
  statusUnknownBg: '#F3F4F6',

  // Confidence badges
  confidenceVerified: '#22863A',
  confidenceVerifiedBg: '#E8F5EC',
  confidenceCommunity: '#6B7280',
  confidenceCommunityBg: '#F3F4F6',
  confidencePharmacy: '#0E8C89',
  confidencePharmacyBg: '#E0F5F5',

  // Borders
  border: '#E2DDD7',
  borderFocus: '#0F6E4F',

  // Map markers
  markerDefault: '#0F6E4F',
  markerDuty: '#C1622D',
  markerSelected: '#1B2320',
  markerClosed: '#6B7280',

  // Shadows (for elevated cards on light bg)
  shadow: 'rgba(27, 35, 32, 0.10)',
  shadowStrong: 'rgba(27, 35, 32, 0.18)',

  // Skeleton / shimmer
  skeletonBase: '#E5E2DC',
  skeletonHighlight: '#F5F3EF',

  // Zellige motif (used only as watermark, never on readable content)
  zelligeTint: 'rgba(15, 110, 79, 0.05)',  // 5% opacity primary green
} as const;

export type ColorKey = keyof typeof Colors;
