import { Easing } from 'react-native';

export type ThemeMode = 'dark' | 'light';

export interface Palette {
  mode: ThemeMode;
  bg: string;
  surf: string;
  surf2: string;
  surfSolid: string;
  ink: string;
  mut: string;
  line: string;
  lineStrong: string;
  a: string;
  b: string;
  c: string;
  onAccent: string;
  scrim: string;
  shadowColor: string;
  imageOutline: string;
}

export const PALETTES: Record<ThemeMode, Palette> = {
  dark: {
    mode: 'dark',
    bg: '#05070F',
    surf: 'rgba(13, 18, 36, 0.78)',
    surf2: 'rgba(22, 29, 54, 0.90)',
    surfSolid: '#0E1324',
    ink: '#F3F5FC',
    mut: '#9BA5C4',
    line: 'rgba(148, 168, 226, 0.19)',
    lineStrong: 'rgba(148, 168, 226, 0.38)',
    a: '#7C97FF',
    b: '#FF8A6B',
    c: '#47E5BC',
    onAccent: '#05070F',
    scrim: 'rgba(3, 5, 12, 0.72)',
    shadowColor: '#02040C',
    imageOutline: 'rgba(255, 255, 255, 0.10)',
  },
  light: {
    mode: 'light',
    bg: '#F4F6FC',
    surf: 'rgba(255, 255, 255, 0.86)',
    surf2: 'rgba(235, 240, 252, 0.94)',
    surfSolid: '#FFFFFF',
    ink: '#10131F',
    mut: '#4D5670',
    line: 'rgba(34, 48, 96, 0.15)',
    lineStrong: 'rgba(34, 48, 96, 0.34)',
    a: '#2A48E8',
    b: '#C8431B',
    c: '#0D8F72',
    onAccent: '#FFFFFF',
    scrim: 'rgba(12, 18, 38, 0.44)',
    shadowColor: '#141E46',
    imageOutline: 'rgba(0, 0, 0, 0.10)',
  },
};

export const SPACE = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  section: 72,
  sectionLg: 96,
} as const;

// Concentric radii: outer = inner + padding (past 24px padding, surfaces stay independent)
export const RADII = {
  pill: 999,
  inner: 12,
  card: 24,     // inner 12 + 12 padding
  featured: 30, // distinct primary hierarchy
  sheet: 28,
} as const;

export const MOTION = {
  pressScale: 0.96,
  pressMs: 150,
  enterMs: 300,
  exitMs: 150,
  staggerMs: 100,
  iconSwapMs: 300,
  easeOut: Easing.bezier(0.23, 1, 0.32, 1),
  easeInOut: Easing.bezier(0.77, 0, 0.175, 1),
  easeSnap: Easing.bezier(0.2, 0, 0, 1),
  // Critically damped Apple default (no overshoot) vs momentum sheet spring
  springCalm: { damping: 26, stiffness: 280, mass: 1, overshootClamping: true },
  springGesture: { damping: 22, stiffness: 290, mass: 0.9, overshootClamping: false },
} as const;

export function rubberband(overshoot: number, dimension: number, constant = 0.55): number {
  return (overshoot * dimension * constant) / (dimension + constant * Math.abs(overshoot));
}

export function projectMomentum(velocityPxPerSec: number, decelRate = 0.998): number {
  return ((velocityPxPerSec / 1000) * decelRate) / (1 - decelRate);
}
