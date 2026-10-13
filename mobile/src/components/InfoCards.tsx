import { View } from 'react-native';

import { HOW_STEPS } from '../data/content';
import { useStore } from '../store/AppStore';
import { useLayout } from '../theme/layout';
import { useTheme } from '../theme/ThemeProvider';
import { money } from '../utils/format';
import { CATEGORY } from './status';
import { Card, Empty, Notice, Pill, Title, Txt } from './ui';

// Grades da home: cada card cresce a partir de uma largura mínima, como o auto-fit do design.
const grid = { flexDirection: 'row', flexWrap: 'wrap', gap: 16 } as const;

// Catálogo ativo do Booking Service (GET /services): estadias primeiro, depois os adicionais.
export function ServiceCards() {
  const { services, servicesError } = useStore();
  if (servicesError) return <Notice text={servicesError} />;
  if (services.length === 0) return <Empty text="Nenhum serviço cadastrado ainda. O administrador cadastra os serviços e preços." />;

  const order = { BOARDING: 0, DAYCARE: 1, ADDON: 2 };
  const sorted = [...services].sort((a, b) => order[a.category] - order[b.category] || a.name.localeCompare(b.name));
  return (
    <View style={grid}>
      {sorted.map((s) => (
        <Card key={s.id} bordered style={{ flexGrow: 1, flexBasis: 210, minHeight: 170, borderRadius: 28, padding: 24, gap: 10 }}>
          <Pill label={CATEGORY[s.category].kind} upper />
          <Title size={24}>{s.name}</Title>
          <Txt size={15} color="muted" style={{ lineHeight: 22, flex: 1 }}>
            {s.description}
          </Txt>
          <Txt weight="extrabold" size={18}>
            {money(s.price)}
            {CATEGORY[s.category].unit}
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
