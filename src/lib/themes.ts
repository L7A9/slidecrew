import type { DesignTokens, ThemeName } from '../agents/types'

export const themes: Record<ThemeName, DesignTokens> = {
  corporate: {
    theme: 'corporate',
    colors: {
      primary: '#1E40AF',
      secondary: '#3B82F6',
      background: '#FFFFFF',
      text: '#1F2937',
      accent: '#10B981',
    },
    typography: {
      headingFont: 'Inter',
      bodyFont: 'Inter',
      scale: [48, 32, 24, 18],
    },
    spacing: {
      slidePadding: 40,
      gap: 24,
    },
  },
  minimal: {
    theme: 'minimal',
    colors: {
      primary: '#18181B',
      secondary: '#71717A',
      background: '#FAFAFA',
      text: '#09090B',
      accent: '#3B82F6',
    },
    typography: {
      headingFont: 'Inter',
      bodyFont: 'Inter',
      scale: [40, 28, 20, 16],
    },
    spacing: {
      slidePadding: 48,
      gap: 32,
    },
  },
  creative: {
    theme: 'creative',
    colors: {
      primary: '#7C3AED',
      secondary: '#F59E0B',
      background: '#FEF3C7',
      text: '#431407',
      accent: '#EC4899',
    },
    typography: {
      headingFont: 'Inter',
      bodyFont: 'Inter',
      scale: [52, 36, 26, 20],
    },
    spacing: {
      slidePadding: 36,
      gap: 20,
    },
  },
  dark: {
    theme: 'dark',
    colors: {
      primary: '#60A5FA',
      secondary: '#A78BFA',
      background: '#0F172A',
      text: '#F8FAFC',
      accent: '#34D399',
    },
    typography: {
      headingFont: 'Inter',
      bodyFont: 'Inter',
      scale: [48, 32, 24, 18],
    },
    spacing: {
      slidePadding: 40,
      gap: 24,
    },
  },
}

export function getTheme(name: ThemeName): DesignTokens {
  return themes[name]
}
