import { useWindowDimensions } from 'react-native';

export const WIDE_BREAKPOINT = 900;

export const clamp = (min: number, value: number, max: number) => Math.min(max, Math.max(min, value));

export function useLayout() {
  const { width } = useWindowDimensions();
  return {
    width,
    wide: width >= WIDE_BREAKPOINT,
    gutter: clamp(16, width * 0.04, 40),
  };
}
