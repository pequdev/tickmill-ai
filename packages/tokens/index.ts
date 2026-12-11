// @tickmill-ai/tokens: the colour roles observed on tickmill.com/eu on 2026-12-08 (BRO-253), daisyUI naming, OKLCH
// converted to sRGB hex, with the contrast fixes the audit found. Applied to the app by assumption: TM Mob's own
// screens are not public. Two themes share the role names: `wireframe` (greys and Tickmill's accents, the default,
// so the concept reads as a wireframe) and `brand` (the observed values).
export interface Theme {
  base100: string;
  base200: string;
  base300: string;
  content: string;
  muted: string;
  line: string;
  primary: string;
  // Filled buttons: the observed brand red #fe0043 under #fff7ee is 3.73:1, below AA for 14 px text.
  primaryStrong: string;
  primaryContent: string;
  secondary: string;
  success: string;
  successContent: string;
  warning: string;
  error: string;
  info: string;
  infoSoft: string;
  neutral: string;
  focus: string;
}

export const brand: Theme = {
  base100: '#390513',
  base200: '#4a071a',
  base300: '#26030d',
  content: '#fff7ee',
  muted: '#c9b8bb',
  line: '#7a4d57',
  primary: '#fe0043',
  primaryStrong: '#d9003a',
  primaryContent: '#fff7ee',
  secondary: '#fbaab8',
  success: '#26f880',
  successContent: '#303030',
  warning: '#e99607',
  // Lightened from the observed #f83b00 (4.33:1 on neutral) to #ff5a26 (5.2:1) for small text.
  error: '#ff5a26',
  info: '#7353ff',
  infoSoft: '#b8a8ff',
  neutral: '#0c232f',
  focus: '#fbaab8',
};

export const wireframe: Theme = {
  base100: '#f4f4f4',
  base200: '#e6e6e6',
  base300: '#fbfbfb',
  content: '#1a1a1a',
  muted: '#555555',
  line: '#8a8a8a',
  primary: '#cfcfcf',
  primaryStrong: '#1a1a1a',
  primaryContent: '#ffffff',
  secondary: '#777777',
  // brand-green-800, brand-red-700 and info; warning darkened from #e99607 for text contrast.
  success: '#157d40',
  successContent: '#ffffff',
  warning: '#8a5800',
  error: '#980028',
  info: '#7353ff',
  infoSoft: '#5a3fd6',
  neutral: '#ffffff',
  focus: '#5a3fd6',
};

export const themes = { wireframe, brand } as const;
export type ThemeName = keyof typeof themes;

export const radius = { box: '2rem', card: '1.25rem', field: '0.7rem', pill: '999px' } as const;
export const text = {
  xs: '0.75rem',
  sm: '0.875rem',
  base: '1rem',
  lg: '1.125rem',
  xl: '1.25rem',
  x2: '1.5rem',
} as const;

/** The theme as `--tm-*` custom properties a host may override. */
export function cssVars(theme: Theme): Record<string, string> {
  const vars: Record<string, string> = {};
  for (const [k, v] of Object.entries(theme)) {
    vars[`--tm-${k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`] = v;
  }
  return vars;
}

/** WCAG 2.x contrast ratio of two sRGB hex colours. */
export function contrast(a: string, b: string): number {
  const lum = (hex: string) => {
    const n = Number.parseInt(hex.slice(1), 16);
    const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
      const s = c / 255;
      return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * (ch[0] ?? 0) + 0.7152 * (ch[1] ?? 0) + 0.0722 * (ch[2] ?? 0);
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return ((hi ?? 0) + 0.05) / ((lo ?? 0) + 0.05);
}
