import { useId, useState, type ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
  type StyleProp,
  type TextProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';
import Svg, { Defs, Pattern, Rect } from 'react-native-svg';

import { fonts, radius, type Colors } from '../theme/colors';
import { useLayout } from '../theme/layout';
import { useTheme } from '../theme/ThemeProvider';

type Weight = keyof typeof fonts;

type TxtProps = TextProps & {
  weight?: Weight;
  size?: number;
  color?: keyof Colors;
  style?: StyleProp<TextStyle>;
};

export function Txt({ weight = 'regular', size = 16, color = 'ink', style, ...rest }: TxtProps) {
  const { c } = useTheme();
  return <Text {...rest} style={[{ fontFamily: fonts[weight], fontSize: size, color: c[color] }, style]} />;
}

export function Title({ size = 24, style, ...rest }: Omit<TxtProps, 'weight'>) {
  return <Txt weight="display" size={size} style={[{ lineHeight: size * 1.15 }, style]} {...rest} />;
}

export function Screen({ children, edges = ['top'] }: { children: ReactNode; edges?: Edge[] }) {
  const { c } = useTheme();
  const { wide } = useLayout();
  return (
    <SafeAreaView edges={edges} style={{ flex: 1, backgroundColor: c.surface2 }}>
      <ScrollView
        contentContainerStyle={
          wide ? { paddingHorizontal: 36, paddingTop: 20, paddingBottom: 36, gap: 20 } : { padding: 16, paddingBottom: 32, gap: 16 }
        }
      >
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

export function Card({ children, style, bordered }: { children: ReactNode; style?: StyleProp<ViewStyle>; bordered?: boolean }) {
  const { c } = useTheme();
  const { wide } = useLayout();
  return (
    <View
      style={[
        { backgroundColor: c.surface, borderRadius: radius.xxl, padding: wide ? 28 : 20, gap: 14 },
        bordered && { borderWidth: 1, borderColor: c.line },
        style,
      ]}
    >
      {children}
    </View>
  );
}

export type Tone = 'accent' | 'soft' | 'green' | 'amber' | 'red' | 'neutral';

export function toneColors(c: Colors, tone: Tone): [string, string] {
  switch (tone) {
    case 'accent':
      return [c.accent, c.accentInk];
    case 'soft':
      return [c.soft, c.softInk];
    case 'green':
      return [c.greenSoft, c.greenInk];
    case 'amber':
      return [c.amberSoft, c.amberInk];
    case 'red':
      return [c.redSoft, c.redInk];
    case 'neutral':
      return [c.surface2, c.muted];
  }
}

export function Pill({
  label,
  tone = 'soft',
  upper,
  size = 13,
  style,
}: {
  label: string;
  tone?: Tone;
  upper?: boolean;
  size?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const { c } = useTheme();
  const [bg, fg] = toneColors(c, tone);
  return (
    <View style={[{ alignSelf: 'flex-start', backgroundColor: bg, borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 6 }, style]}>
      <Txt
        weight="extrabold"
        size={upper ? 12 : size}
        style={[{ color: fg }, upper && { textTransform: 'uppercase', letterSpacing: 0.5 }]}
      >
        {label}
      </Txt>
    </View>
  );
}

type ButtonProps = {
  label: string;
  onPress?: () => void;
  variant?: 'primary' | 'outline';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

const BUTTON_SIZES = {
  xs: { h: 34, px: 12, fs: 13 },
  sm: { h: 38, px: 16, fs: 14 },
  md: { h: 40, px: 18, fs: 15 },
  lg: { h: 54, px: 26, fs: 17 },
};

export function Button({ label, onPress, variant = 'primary', size = 'md', disabled, style }: ButtonProps) {
  const { c } = useTheme();
  const s = BUTTON_SIZES[size];
  const primary = variant === 'primary';
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        {
          height: s.h,
          paddingHorizontal: s.px,
          borderRadius: radius.pill,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: primary ? c.accent : pressed ? c.surface2 : 'transparent',
          borderWidth: primary ? 0 : 1.5,
          borderColor: c.line,
          opacity: disabled ? 0.45 : pressed && primary ? 0.9 : 1,
        },
        style,
      ]}
    >
      <Txt weight={primary ? 'extrabold' : 'bold'} size={s.fs} style={{ color: primary ? c.accentInk : c.ink }} numberOfLines={1}>
        {label}
      </Txt>
    </Pressable>
  );
}

// Placeholder listrado do design, usado no lugar de fotos.
export function Stripes({
  style,
  band = 12,
  label,
  labelSize = 13,
  children,
}: {
  style?: StyleProp<ViewStyle>;
  band?: number;
  label?: string;
  labelSize?: number;
  children?: ReactNode;
}) {
  const { c } = useTheme();
  const id = 'stripes' + useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <View style={[{ overflow: 'hidden', backgroundColor: c.stripe2, alignItems: 'center', justifyContent: 'center' }, style]}>
      <Svg width="100%" height="100%" style={StyleSheet.absoluteFill} pointerEvents="none">
        <Defs>
          <Pattern id={id} width={band * 2} height={band * 2} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <Rect width={band} height={band * 2} fill={c.stripe1} />
            <Rect x={band} width={band} height={band * 2} fill={c.stripe2} />
          </Pattern>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
      {label ? (
        <View
          style={
            labelSize < 12 ? undefined : { backgroundColor: c.surface, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6 }
          }
        >
          <Txt weight="mono" size={labelSize} color="muted">
            {label}
          </Txt>
        </View>
      ) : null}
      {children}
    </View>
  );
}

export function Logo({ size = 34, showName = true, nameSize = 22 }: { size?: number; showName?: boolean; nameSize?: number }) {
  const { c } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size * 0.35,
          backgroundColor: c.accent,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Txt weight="display" size={size * 0.53} style={{ color: c.accentInk }}>
          P
        </Txt>
      </View>
      {showName ? <Title size={nameSize}>PetStay</Title> : null}
    </View>
  );
}

export function Progress({ pct, height = 10 }: { pct: number; height?: number }) {
  const { c } = useTheme();
  return (
    <View style={{ height, borderRadius: radius.pill, backgroundColor: c.surface2, overflow: 'hidden' }}>
      <View style={{ height: '100%', width: `${Math.round(pct * 100)}%`, borderRadius: radius.pill, backgroundColor: c.accent }} />
    </View>
  );
}

export function Divider() {
  const { c } = useTheme();
  return <View style={{ height: 1, backgroundColor: c.line }} />;
}

export function Row({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }, style]}>{children}</View>;
}

// Campo de texto com rótulo, no estilo do formulário de login do design.
export function Field({ label, style, ...rest }: TextInputProps & { label: string }) {
  const { c } = useTheme();
  const [focused, setFocused] = useState(false);
  return (
    <View style={{ gap: 6, flexGrow: 1, flexBasis: 200 }}>
      <Txt weight="extrabold" size={14}>
        {label}
      </Txt>
      <TextInput
        placeholderTextColor={c.muted}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        {...rest}
        style={[
          {
            minHeight: 48,
            borderRadius: radius.md,
            borderWidth: 1.5,
            borderColor: focused ? c.accent : c.line,
            backgroundColor: c.surface,
            color: c.ink,
            paddingHorizontal: 14,
            paddingVertical: 10,
            fontFamily: fonts.semibold,
            fontSize: 16,
          },
          style,
        ]}
      />
    </View>
  );
}

// Grupo de pílulas selecionáveis (escolha única ou múltipla).
export function Chips<T extends string>({
  label,
  options,
  selected,
  onToggle,
}: {
  label?: string;
  options: { value: T; label: string }[];
  selected: T[];
  onToggle: (value: T) => void;
}) {
  const { c } = useTheme();
  return (
    <View style={{ gap: 6 }}>
      {label ? (
        <Txt weight="extrabold" size={14}>
          {label}
        </Txt>
      ) : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {options.map((o) => {
          const on = selected.includes(o.value);
          return (
            <Pressable
              key={o.value}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: on }}
              onPress={() => onToggle(o.value)}
              style={{
                minHeight: 38,
                paddingHorizontal: 14,
                borderRadius: radius.pill,
                borderWidth: 1.5,
                borderColor: on ? c.accent : c.line,
                backgroundColor: on ? c.soft : 'transparent',
                justifyContent: 'center',
              }}
            >
              <Txt weight="bold" size={14} style={{ color: on ? c.softInk : c.ink }}>
                {o.label}
              </Txt>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

// Aviso em caixa colorida: erro (vermelho), sucesso (verde) ou informação (neutro).
export function Notice({ text, tone = 'red' }: { text: string; tone?: 'red' | 'green' | 'neutral' }) {
  const { c } = useTheme();
  if (!text) return null;
  const [bg, fg] = tone === 'red' ? [c.redSoft, c.redInk] : tone === 'green' ? [c.greenSoft, c.greenInk] : [c.surface2, c.muted];
  return (
    <View style={{ backgroundColor: bg, borderRadius: radius.sm, padding: 14 }}>
      <Txt weight="bold" size={14} style={{ color: fg }}>
        {text}
      </Txt>
    </View>
  );
}

export function Loading() {
  const { c } = useTheme();
  return <ActivityIndicator color={c.accent} style={{ paddingVertical: 16 }} />;
}

export function Empty({ text }: { text: string }) {
  return (
    <Txt size={15} color="muted" style={{ paddingVertical: 8 }}>
      {text}
    </Txt>
  );
}
