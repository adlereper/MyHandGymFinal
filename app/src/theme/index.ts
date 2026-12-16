// Tokens de diseño de MyHandGym. Contrastes verificados en docs/03-diseno.md.
export const colors = {
  bg: '#121212',
  surface: '#1E1B1C',
  primary: '#FF6A13',
  onPrimary: '#121212', // Nunca texto blanco sobre naranja (contraste 2,9)
  brand: '#7A1E32',
  onBrand: '#FFFFFF',
  text: '#FFFFFF',
  textMuted: '#B8B0B2',
  border: '#332E30',
  success: '#4CD964',
  error: '#FF8A8A',
  warning: '#FFC247',
} as const;

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 } as const;
export const radius = { sm: 8, md: 14, lg: 20, pill: 999 } as const;
export const font = { title: 24, subtitle: 18, body: 16, small: 13 } as const;
export const MIN_TOUCH = 44;
