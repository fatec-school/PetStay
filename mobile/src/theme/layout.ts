import { useWindowDimensions } from 'react-native';

// A partir desta largura o app usa o layout de computador do design.
export const WIDE_BREAKPOINT = 900;

export const clamp = (min: number, value: number, max: number) => Math.min(max, Math.max(min, value));

export function useLayout() {
  const { width } = useWindowDimensions();
  return {
    width,
    wide: width >= WIDE_BREAKPOINT,
    // Equivalente ao clamp(16px, 4vw, 40px) usado nas margens laterais do design.
    gutter: clamp(16, width * 0.04, 40),
  };
}
