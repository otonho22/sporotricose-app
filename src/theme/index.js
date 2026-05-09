// src/theme/index.js
// Design System — Esporotricose App

export const colors = {
  // Brand
  primary:       '#2D6A4F',   // Verde floresta — saúde, natureza
  primaryLight:  '#52B788',
  primaryDark:   '#1B4332',
  accent:        '#F4A261',   // Âmbar — alerta, destaque
  accentLight:   '#FFCB91',
  danger:        '#E63946',   // Vermelho — aviso crítico
  warning:       '#FFB703',   // Amarelo — atenção
  success:       '#40916C',   // Verde — confirmação

  // Superfícies
  background:    '#F8FAF8',
  surface:       '#FFFFFF',
  surfaceAlt:    '#EEF4EF',
  border:        '#D8E8DA',

  // Texto
  textPrimary:   '#1B2D22',
  textSecondary: '#5A7A63',
  textMuted:     '#9DB8A2',
  textOnDark:    '#FFFFFF',

  // Especiais
  epiOrange:     '#E76F51',   // Cor dedicada ao aviso de EPI
};

export const typography = {
  // Escalas de tamanho
  xs:   11,
  sm:   13,
  base: 15,
  md:   17,
  lg:   20,
  xl:   24,
  xxl:  30,
  hero: 38,

  // Pesos
  regular:    '400',
  medium:     '500',
  semiBold:   '600',
  bold:       '700',
  extraBold:  '800',
};

export const spacing = {
  xs:   4,
  sm:   8,
  md:   16,
  lg:   24,
  xl:   32,
  xxl:  48,
};

export const radius = {
  sm:   8,
  md:   14,
  lg:   20,
  full: 999,
};

export const shadows = {
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  strong: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
};
