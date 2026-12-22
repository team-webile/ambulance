// AAML design tokens. One place for colours, spacing and type so every screen matches.

export const colors = {
  brand: '#B3122E',
  brandDark: '#8C0E24',
  brandSoft: '#FBEAEC',
  ink: '#16181D',
  muted: '#5F6470',
  faint: '#9AA0AA',
  line: '#E4E6EA',
  surface: '#FFFFFF',
  background: '#F6F7F9',
  success: '#1E7B4F',
  successSoft: '#E5F4EC',
  warning: '#9A5B00',
  warningSoft: '#FFF3DC',
  info: '#1F5FA8',
  infoSoft: '#E6EFFA',
  danger: '#B42318',
  dangerSoft: '#FDECEA',
} as const;

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

export const radius = { sm: 8, md: 12, lg: 16, pill: 999 } as const;

export const type = {
  title: { fontSize: 26, fontWeight: '700', color: colors.ink, letterSpacing: -0.3 },
  heading: { fontSize: 18, fontWeight: '700', color: colors.ink },
  body: { fontSize: 16, color: colors.ink, lineHeight: 22 },
  label: { fontSize: 14, fontWeight: '600', color: colors.ink },
  small: { fontSize: 13, color: colors.muted, lineHeight: 18 },
} as const;
