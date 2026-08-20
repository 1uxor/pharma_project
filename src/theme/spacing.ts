/**
 * 8-point spacing grid
 */
export const Spacing = {
  '0': 0,
  '1': 4,
  '2': 8,
  '3': 12,
  '4': 16,
  '5': 20,
  '6': 24,
  '7': 28,
  '8': 32,
  '10': 40,
  '12': 48,
  '16': 64,
} as const;

/**
 * Border radius — muqarnas-inspired asymmetric radius on cards (spec §3.2)
 * The asymmetric set is: [20, 20, 20, 8] (three large, one small corner)
 * Applied via individual borderRadius* props on cards.
 */
export const Radius = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 9999,

  // Card corners (muqarnas-inspired — three wide, one tight)
  cardTL: 20,
  cardTR: 20,
  cardBR: 20,
  cardBL: 8,
} as const;

export const Shadow = {
  sm: {
    shadowColor: 'rgba(27, 35, 32, 0.10)',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 3,
    elevation: 2,
  },
  md: {
    shadowColor: 'rgba(27, 35, 32, 0.12)',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor: 'rgba(27, 35, 32, 0.16)',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 1,
    shadowRadius: 16,
    elevation: 8,
  },
} as const;
