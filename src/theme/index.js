// Design system centralisé.
// ⚠️ Les COULEURS reprennent la palette déjà utilisée dans l'app (inchangée).
// Seuls l'échelle typographique, les espacements, rayons et ombres sont
// formalisés ici pour une cohérence "premium".

export const colors = {
  // Palette existante
  primary: '#2563eb',
  primaryDark: '#1d4ed8',
  primarySoft: '#eef2ff',
  primarySoftBorder: '#dbe3ff',

  bg: '#ffffff',
  surface: '#ffffff',
  surfaceAlt: '#f7f8fa',

  text: '#111111',
  textSecondary: '#666666',
  textMuted: '#8a8f98',
  placeholder: '#6b7280',

  border: '#eeeeee',
  borderStrong: '#dddddd',

  success: '#22c55e',
  successDark: '#22a06b',
  successSoft: '#dcfce7',
  danger: '#d9534f',
  dangerSoft: '#fee2e2',

  onPrimary: '#ffffff',
  bubbleMine: '#2563eb',
  bubbleOther: '#eceff3',
  bubbleMineMeta: '#cfe0ff',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
};

export const radius = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  pill: 999,
};

export const typography = {
  largeTitle: { fontSize: 32, fontWeight: '700', letterSpacing: 0.2 },
  title: { fontSize: 24, fontWeight: '700' },
  h2: { fontSize: 18, fontWeight: '700' },
  bodyStrong: { fontSize: 16, fontWeight: '600' },
  body: { fontSize: 15, fontWeight: '400' },
  subtle: { fontSize: 13, fontWeight: '400' },
  caption: { fontSize: 12, fontWeight: '400' },
};

export const shadow = {
  card: {
    shadowColor: '#0f172a',
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  floating: {
    shadowColor: '#0f172a',
    shadowOpacity: 0.12,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
};

// Hauteur réservée pour la bottom-nav flottante (padding des listes).
export const TAB_BAR_SPACE = 96;

export default { colors, spacing, radius, typography, shadow, TAB_BAR_SPACE };
