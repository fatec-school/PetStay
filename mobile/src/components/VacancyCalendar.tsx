import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { FIRST_WEEKDAY } from '../data/mock';
import { useStore } from '../store/AppStore';
import { useTheme } from '../theme/ThemeProvider';
import { Txt } from './ui';

const WEEK_INITIALS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];
const GAP = 6;

export function VacancyCalendar() {
  const { c } = useTheme();
  const { cap, day, setDay, booked, remaining } = useStore();
  const [width, setWidth] = useState(0);
  const size = width ? (width - GAP * 6) / 7 : 0;
  // Células grandes (computador) mostram o rótulo completo, como no design.
  const roomy = size >= 56;

  const cells: (number | null)[] = [...Array(FIRST_WEEKDAY).fill(null), ...Array.from({ length: 31 }, (_, i) => i + 1)];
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
            const r = remaining(d);
            const q = booked(d) / cap;
            const [bg, fg] =
              r === 0
                ? [c.line, c.muted]
                : q >= 0.9
                  ? [c.redSoft, c.redInk]
                  : q >= 0.7
                    ? [c.amberSoft, c.amberInk]
                    : [c.greenSoft, c.greenInk];
            const selected = d === day;
            return (
              <Pressable
                key={i}
                accessibilityRole="button"
                accessibilityLabel={`${d} de dezembro, ${r === 0 ? 'esgotado' : `${r} vagas`}`}
                accessibilityState={{ selected }}
                onPress={() => setDay(d)}
                style={{
                  width: size,
                  height: roomy ? size * 0.9 : size * 1.05,
                  borderRadius: roomy ? 16 : 12,
                  borderWidth: 2,
                  borderColor: selected ? c.ink : 'transparent',
                  backgroundColor: bg,
                  opacity: r === 0 ? 0.7 : 1,
                  padding: roomy ? 10 : 4,
                  justifyContent: 'space-between',
                }}
              >
                <Txt weight="display" size={roomy ? 18 : 15} style={{ color: fg }}>
                  {d}
                </Txt>
                <Txt weight="extrabold" size={roomy ? 12 : 10} style={{ color: fg }} numberOfLines={1}>
                  {roomy ? (r === 0 ? 'esgotado' : `${r} vaga${r > 1 ? 's' : ''}`) : r === 0 ? 'cheio' : r}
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
