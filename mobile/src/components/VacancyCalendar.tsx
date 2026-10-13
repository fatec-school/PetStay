import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { useStore } from '../store/AppStore';
import { useTheme } from '../theme/ThemeProvider';
import { currentMonth, MONTHS, shiftMonth, todayIso, toIso } from '../utils/format';
import { Notice, Row, Title, Txt } from './ui';

const WEEK_INITIALS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];
const GAP = 6;

// Vagas por dia do mês (GET /availability), com navegação entre meses.
export function VacancyCalendar() {
  const { c } = useTheme();
  const { month, setMonth, availability, availabilityError, day, setDay } = useStore();
  const [width, setWidth] = useState(0);
  const size = width ? (width - GAP * 6) / 7 : 0;
  // Células grandes (computador) mostram o rótulo completo, como no design.
  const roomy = size >= 56;
  const today = todayIso();
  const now = currentMonth();
  const atCurrentMonth = month.year === now.year && month.month === now.month;

  const firstWeekday = new Date(month.year, month.month, 1).getDay();
  const daysInMonth = new Date(month.year, month.month + 1, 0).getDate();
  const cells: (number | null)[] = [...Array(firstWeekday).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(null);
  const weeks = Array.from({ length: cells.length / 7 }, (_, w) => cells.slice(w * 7, w * 7 + 7));

  const legend: [string, string][] = [
    [c.greenSoft, 'Tranquilo'],
    [c.amberSoft, 'Enchendo'],
    [c.redSoft, 'Últimas vagas'],
    [c.line, 'Esgotado'],
  ];

  return (
    <View style={{ gap: GAP }} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      <Row style={{ marginBottom: 8 }}>
        <MonthArrow label="‹" hint="Mês anterior" disabled={atCurrentMonth} onPress={() => setMonth(shiftMonth(month, -1))} />
        <Title size={22} style={{ textTransform: 'capitalize' }}>
          {MONTHS[month.month]} {month.year}
        </Title>
        <MonthArrow label="›" hint="Próximo mês" onPress={() => setMonth(shiftMonth(month, 1))} />
      </Row>
      <Notice text={availabilityError} />
      <View style={{ flexDirection: 'row', gap: GAP }}>
        {WEEK_INITIALS.map((w, i) => (
          <Txt key={i} weight="extrabold" size={13} color="muted" style={{ width: size, textAlign: 'center', paddingVertical: 6 }}>
            {w}
          </Txt>
        ))}
      </View>
      {weeks.map((week, wi) => (
        <View key={wi} style={{ flexDirection: 'row', gap: GAP }}>
          {week.map((d, i) => {
            if (d === null) return <View key={i} style={{ width: size }} />;
            const iso = toIso(new Date(month.year, month.month, d));
            const info = availability[iso];
            const past = iso < today;
            const r = info?.remaining;
            const q = info && info.capacity ? info.booked / info.capacity : 0;
            const [bg, fg] =
              past || !info
                ? [c.surface2, c.muted]
                : r === 0
                  ? [c.line, c.muted]
                  : q >= 0.9
                    ? [c.redSoft, c.redInk]
                    : q >= 0.7
                      ? [c.amberSoft, c.amberInk]
                      : [c.greenSoft, c.greenInk];
            const selected = iso === day;
            const caption = past ? '' : r === undefined ? '–' : roomy ? (r === 0 ? 'esgotado' : `${r} vaga${r > 1 ? 's' : ''}`) : r === 0 ? 'cheio' : r;
            return (
              <Pressable
                key={i}
                accessibilityRole="button"
                accessibilityLabel={`${d} de ${MONTHS[month.month]}, ${past ? 'data passada' : r === 0 ? 'esgotado' : `${r ?? 'sem informação de'} vagas`}`}
                accessibilityState={{ selected, disabled: past }}
                disabled={past}
                onPress={() => setDay(iso)}
                style={{
                  width: size,
                  height: roomy ? size * 0.9 : size * 1.05,
                  borderRadius: roomy ? 16 : 12,
                  borderWidth: 2,
                  borderColor: selected ? c.ink : 'transparent',
                  backgroundColor: bg,
                  opacity: past ? 0.45 : r === 0 ? 0.7 : 1,
                  padding: roomy ? 10 : 4,
                  justifyContent: 'space-between',
                }}
              >
                <Txt weight="display" size={roomy ? 18 : 15} style={{ color: fg }}>
                  {d}
                </Txt>
                <Txt weight="extrabold" size={roomy ? 12 : 10} style={{ color: fg }} numberOfLines={1}>
                  {caption}
                </Txt>
              </Pressable>
            );
          })}
        </View>
      ))}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 16, marginTop: 12 }}>
        {legend.map(([color, label]) => (
          <View key={label} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <View style={{ width: 12, height: 12, borderRadius: 4, backgroundColor: color }} />
            <Txt weight="bold" size={13} color="muted">
              {label}
            </Txt>
          </View>
        ))}
      </View>
    </View>
  );
}

function MonthArrow({ label, hint, disabled, onPress }: { label: string; hint: string; disabled?: boolean; onPress: () => void }) {
  const { c } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={hint}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({
        width: 40,
        height: 40,
        borderRadius: 20,
        borderWidth: 1.5,
        borderColor: c.line,
        alignItems: 'center',
        justifyContent: 'center',
        opacity: disabled ? 0.35 : 1,
        backgroundColor: pressed ? c.surface2 : 'transparent',
      })}
    >
      <Txt weight="bold" size={22}>
        {label}
      </Txt>
    </Pressable>
  );
}
