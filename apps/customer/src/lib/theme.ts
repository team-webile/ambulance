// AAML design tokens (shared look with the AAML Crew app): soft off-white canvas, white rounded cards, pastel tiles,
// black pill actions and AAML red kept for urgent accents.

export const colors = {
  background: '#F2F3EF',
  surface: '#FFFFFF',
  surfaceMuted: '#F6F7F3',
  ink: '#111214',
  inkSoft: '#26282C',
  muted: '#696D75', // 4.6:1 on the background (WCAG AA)
  faint: '#888B90', // icons and placeholders: 3:1 on the background
  line: '#E7E8E3',
  onInk: '#FFFFFF',
  onInkMuted: '#A9ADB3',
  brand: '#D21F3C',
  brandSoft: '#FCE7EA',
  success: '#177947',
  successSoft: '#E1F3E8',
  warning: '#9D5D00',
  warningSoft: '#FFF0D9',
  info: '#3550C8',
  infoSoft: '#E8ECFC',
  danger: '#C42B2B',
  dangerSoft: '#FCEBEB',
} as const;

/** Pastel tiles, each with a matching icon colour. */
export const tiles = {
  mint: { background: '#D8E9E4', icon: '#2D7666' },
  lime: { background: '#E8EFD4', icon: '#64831A' },
  peach: { background: '#FBE5D5', icon: '#C1661B' },
  lavender: { background: '#E6E3F6', icon: '#5847C2' },
} as const;

export type Tone = keyof typeof tiles;

export const fonts = {
  regular: 'Poppins-Regular',
  medium: 'Poppins-Medium',
  semibold: 'Poppins-SemiBold',
  bold: 'Poppins-Bold',
} as const;

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 28, xxxl: 40 } as const;

export const radius = { sm: 12, md: 18, lg: 24, xl: 30, pill: 999 } as const;

/** Soft, wide shadows instead of borders. */
export const shadow = {
  card: { boxShadow: '0px 10px 30px rgba(20, 24, 18, 0.06)' },
  raised: { boxShadow: '0px 14px 34px rgba(20, 24, 18, 0.14)' },
} as const;

export const type = {
  display: { fontFamily: fonts.medium, fontSize: 32, lineHeight: 40, letterSpacing: -0.8, color: colors.ink },
  title: { fontFamily: fonts.semibold, fontSize: 26, lineHeight: 34, letterSpacing: -0.5, color: colors.ink },
  heading: { fontFamily: fonts.semibold, fontSize: 18, lineHeight: 26, letterSpacing: -0.2, color: colors.ink },
  value: { fontFamily: fonts.semibold, fontSize: 24, lineHeight: 30, letterSpacing: -0.4, color: colors.ink },
  body: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 22, color: colors.ink },
  bodyStrong: { fontFamily: fonts.medium, fontSize: 15, lineHeight: 22, color: colors.ink },
  label: { fontFamily: fonts.medium, fontSize: 14, lineHeight: 20, color: colors.ink },
  small: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 18, color: colors.muted },
  caption: { fontFamily: fonts.medium, fontSize: 11, lineHeight: 14, letterSpacing: 1, textTransform: 'uppercase', color: colors.muted },
} as const;

export type TextVariant = keyof typeof type;
