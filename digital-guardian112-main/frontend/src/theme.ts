// Design tokens (from /app/design_guidelines.json)
export const colors = {
  primary: { base: '#0B1B3D', light: '#1A2C5B', dark: '#050D21' },
  surface: { default: '#FFFFFF', subtle: '#F8F9FA', card: '#FFFFFF' },
  emergency: '#DE3B40',
  emergencyLight: '#FCE8E8',
  safety: '#16A34A',
  safetyLight: '#DCFCE7',
  amber: '#D97706',
  amberLight: '#FEF3C7',
  trust: '#2563EB',
  trustLight: '#DBEAFE',
  text: { primary: '#0F172A', secondary: '#64748B', tertiary: '#94A3B8', inverse: '#FFFFFF' },
  border: '#E2E8F0',
};

export const spacing = { xs: 4, sm: 8, md: 16, lg: 20, xl: 24, xxl: 32, screen: 20 };
export const radius = { sm: 8, md: 12, lg: 16, xl: 20, pill: 9999 };

export const shadows = {
  soft: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 3,
  },
  medium: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 5,
  },
  glowRed: {
    shadowColor: '#DE3B40',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.45,
    shadowRadius: 20,
    elevation: 10,
  },
};

export const type = {
  h1: { fontSize: 28, fontWeight: '800' as const, letterSpacing: 0.3, lineHeight: 34 },
  h2: { fontSize: 24, fontWeight: '700' as const, letterSpacing: 0.3, lineHeight: 30 },
  h3: { fontSize: 20, fontWeight: '600' as const, lineHeight: 26 },
  bodyL: { fontSize: 18, fontWeight: '500' as const, lineHeight: 24 },
  body: { fontSize: 16, fontWeight: '400' as const, lineHeight: 24 },
  bodyM: { fontSize: 16, fontWeight: '500' as const, lineHeight: 24 },
  caption: { fontSize: 14, fontWeight: '400' as const, lineHeight: 20 },
  overline: { fontSize: 12, fontWeight: '700' as const, letterSpacing: 1.2 },
};

export const images = {
  hero: 'https://images.pexels.com/photos/14696575/pexels-photo-14696575.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940',
  safeCity: 'https://images.pexels.com/photos/25865508/pexels-photo-25865508.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940',
  patrol: 'https://images.pexels.com/photos/12727665/pexels-photo-12727665.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940',
  emptyState: 'https://images.pexels.com/photos/36497296/pexels-photo-36497296.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940',
};
