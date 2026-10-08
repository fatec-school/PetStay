import { View } from 'react-native';

import { HOW_STEPS, SERVICES } from '../data/mock';
import { useLayout } from '../theme/layout';
import { useTheme } from '../theme/ThemeProvider';
import { Card, Pill, Title, Txt } from './ui';

// Grades da home: cada card cresce a partir de uma largura mínima, como o auto-fit do design.
const grid = { flexDirection: 'row', flexWrap: 'wrap', gap: 16 } as const;

export function ServiceCards() {
  return (
    <View style={grid}>
      {SERVICES.map((s) => (
        <Card key={s.name} bordered style={{ flexGrow: 1, flexBasis: 210, minHeight: 170, borderRadius: 28, padding: 24, gap: 10 }}>
          <Pill label={s.kind} upper />
          <Title size={24}>{s.name}</Title>
          <Txt size={15} color="muted" style={{ lineHeight: 22, flex: 1 }}>
            {s.desc}
          </Txt>
          <Txt weight="extrabold" size={18}>
            {s.price}
          </Txt>
        </Card>
      ))}
    </View>
  );
}

export function HowStepCards() {
  const { c } = useTheme();
  return (
    <View style={grid}>
      {HOW_STEPS.map((n) => (
        <Card key={n.num} bordered style={{ flexGrow: 1, flexBasis: 230, borderRadius: 28, padding: 24, gap: 10 }}>
          <View style={{ width: 40, height: 40, borderRadius: 14, backgroundColor: c.soft, alignItems: 'center', justifyContent: 'center' }}>
            <Title size={18} color="softInk">
              {n.num}
            </Title>
          </View>
          <Title size={22}>{n.name}</Title>
          <Txt size={15} color="muted" style={{ lineHeight: 22 }}>
            {n.desc}
          </Txt>
        </Card>
      ))}
    </View>
  );
}

export function SectionTitle({ title, sub, maxWidth }: { title: string; sub: string; maxWidth?: number }) {
  const { wide } = useLayout();
  return (
    <View style={{ gap: 8, marginBottom: wide ? 16 : 0 }}>
      <Title size={wide ? 44 : 32} style={{ lineHeight: (wide ? 44 : 32) * 1.1 }}>
        {title}
      </Title>
      <Txt size={18} color="muted" style={{ lineHeight: 26, maxWidth }}>
        {sub}
      </Txt>
    </View>
  );
}
