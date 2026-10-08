import { router } from 'expo-router';
import { View } from 'react-native';

import { AppHeader } from '../../components/AppHeader';
import { STATUS } from '../../components/status';
import { Button, Card, Pill, Row, Screen, Stripes, Title, Txt } from '../../components/ui';
import { FIXED_BOOKINGS, PETS } from '../../data/mock';
import { useStore } from '../../store/AppStore';
import { useTheme } from '../../theme/ThemeProvider';

export default function ClientHome() {
  const { c } = useTheme();
  const { user, mine } = useStore();

  const bookings = [
    ...mine.map((m) => ({ key: String(m.id), title: 'Thor · Hospedagem', sub: `${m.day}/12 · criada agora`, status: m.status })),
    ...FIXED_BOOKINGS.map((b) => ({ key: b.title, ...b })),
  ];

  return (
    <Screen>
      <AppHeader
        title={`Olá, ${user?.name.split(' ')[0] ?? ''}`}
        // No design, "Nova reserva" leva ao calendário de vagas da home.
        action={{ label: 'Nova reserva', onPress: () => router.navigate({ pathname: '/', params: { secao: 'vagas' } }) }}
      />

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 20, alignItems: 'flex-start' }}>
        <Card style={{ flexGrow: 1, flexBasis: 360 }}>
          <Row>
            <Title>Meus pets</Title>
            <Button label="+ Cadastrar" variant="outline" size="sm" />
          </Row>
          {PETS.map((p) => (
            <View key={p.name} style={{ flexDirection: 'row', gap: 14, alignItems: 'center', padding: 12, borderRadius: 22, backgroundColor: c.bg }}>
              <Stripes band={6} label="foto" labelSize={10} style={{ width: 60, height: 60, borderRadius: 18 }} />
              <View style={{ flex: 1, gap: 3 }}>
                <Title size={19}>{p.name}</Title>
                <Txt size={14} color="muted">
                  {p.sp} · {p.porte}
                </Txt>
                <Txt weight="bold" size={13} color="muted">
                  {p.vac} · {p.obs}
                </Txt>
              </View>
            </View>
          ))}
        </Card>

        <Card style={{ flexGrow: 1, flexBasis: 360 }}>
          <Title>Minhas reservas</Title>
          {bookings.map((b) => {
            const st = STATUS[b.status];
            return (
              <Row key={b.key} style={{ paddingVertical: 14, paddingHorizontal: 16, borderRadius: 22, borderWidth: 1, borderColor: c.line }}>
                <View style={{ flex: 1, gap: 3 }}>
                  <Txt weight="extrabold" size={16}>
                    {b.title}
                  </Txt>
                  <Txt size={14} color="muted">
                    {b.sub}
                  </Txt>
                </View>
                <Pill label={st.label} tone={st.tone} style={{ alignSelf: 'center' }} />
              </Row>
            );
          })}
        </Card>
      </View>
    </Screen>
  );
}
