import { Pressable, View } from 'react-native';

import { AppHeader } from '../../components/AppHeader';
import { Button, Card, Divider, Row, Screen, Title, Txt } from '../../components/ui';
import { BOOKED, SERVICES } from '../../data/mock';
import { useStore } from '../../store/AppStore';
import { useTheme } from '../../theme/ThemeProvider';

const KPI_CARD = { flexGrow: 1, flexBasis: 220, borderRadius: 28, padding: 22, gap: 8 } as const;

function Stepper({ label, onPress }: { label: string; onPress: () => void }) {
  const { c } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label === '+' ? 'Aumentar capacidade' : 'Diminuir capacidade'}
      onPress={onPress}
      style={({ pressed }) => ({
        width: 44,
        height: 44,
        borderRadius: 22,
        borderWidth: 1.5,
        borderColor: c.line,
        backgroundColor: pressed ? c.surface2 : 'transparent',
        alignItems: 'center',
        justifyContent: 'center',
      })}
    >
      <Txt weight="bold" size={22}>
        {label}
      </Txt>
    </Pressable>
  );
}

function Kpi({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <Card style={KPI_CARD}>
      <Txt weight="extrabold" size={14} color="muted">
        {label}
      </Txt>
      <Title size={38}>{value}</Title>
      <Txt size={13} color="muted">
        {sub}
      </Txt>
    </Card>
  );
}

export default function AdminOverview() {
  const { c } = useTheme();
  const { cap, setCap, day, booked, mine } = useStore();

  const bk = booked(day);
  const revenue = BOOKED.reduce((t, _, i) => t + booked(i + 1), 0) * 104;
  const pending = mine.filter((m) => m.status === 'PENDING').length;
  const bars = Array.from({ length: 15 }, (_, i) => {
    const d = 17 + i;
    return { d, q: booked(d) / cap };
  });

  return (
    <Screen>
      <AppHeader title="Visão geral" />

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 16 }}>
        <Card style={{ ...KPI_CARD, gap: 12 }}>
          <Txt weight="extrabold" size={14} color="muted">
            Capacidade diária
          </Txt>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Stepper label="−" onPress={() => setCap((v) => v - 1)} />
            <Title size={38} style={{ minWidth: 56, textAlign: 'center' }}>
              {cap}
            </Title>
            <Stepper label="+" onPress={() => setCap((v) => v + 1)} />
          </View>
        </Card>
        <Kpi label={`Ocupação em ${day}/12`} value={`${Math.round((bk / cap) * 100)}%`} sub={`${bk} de ${cap} vagas`} />
        <Kpi
          label="Faturamento previsto"
          value={`R$ ${(revenue / 1000).toFixed(1).replace('.', ',')} mil`}
          sub="Dezembro, estadias e adicionais"
        />
        <Kpi label="Reservas pendentes" value={String(pending)} sub="Aguardando pagamento" />
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 20, alignItems: 'flex-start' }}>
        <Card style={{ flexGrow: 1, flexBasis: 380, gap: 20 }}>
          <Title>Ocupação · 17 a 31/12</Title>
          <View style={{ flexDirection: 'row', gap: 6, height: 200 }}>
            {bars.map((b) => (
              <View key={b.d} style={{ flex: 1, gap: 6, alignItems: 'center' }}>
                <View style={{ flex: 1, width: '100%', justifyContent: 'flex-end' }}>
                  <View
                    style={{
                      height: `${Math.round(b.q * 100)}%`,
                      borderTopLeftRadius: 10,
                      borderTopRightRadius: 10,
                      borderBottomLeftRadius: 4,
                      borderBottomRightRadius: 4,
                      backgroundColor: b.d === day ? c.ink : b.q >= 1 ? c.accent : c.soft,
                    }}
                  />
                </View>
                <Txt weight="bold" size={11} color="muted">
                  {b.d}
                </Txt>
              </View>
            ))}
          </View>
        </Card>

        <Card style={{ flexGrow: 1, flexBasis: 380, gap: 0 }}>
          <Row style={{ marginBottom: 10 }}>
            <Title>Serviços e preços</Title>
            <Button label="+ Novo" variant="outline" size="sm" />
          </Row>
          {SERVICES.map((s) => (
            <View key={s.name}>
              <Divider />
              <Row style={{ paddingVertical: 13 }}>
                <Txt weight="bold">{s.name}</Txt>
                <Txt weight="bold" color="muted">
                  {s.price}
                </Txt>
              </Row>
            </View>
          ))}
        </Card>
      </View>
    </Screen>
  );
}
