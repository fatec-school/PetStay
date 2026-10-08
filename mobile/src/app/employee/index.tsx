import { Pressable, View } from 'react-native';

import { AppHeader } from '../../components/AppHeader';
import { STATUS } from '../../components/status';
import { Button, Card, Divider, Pill, Row, Screen, Title, Txt } from '../../components/ui';
import { useStore } from '../../store/AppStore';
import { radius } from '../../theme/colors';
import { useLayout } from '../../theme/layout';
import { useTheme } from '../../theme/ThemeProvider';

const AGENDA_STEPS = [
  { status: 'Aguardando', action: 'Check-in', key: 'PENDING' },
  { status: 'Hospedado', action: 'Check-out', key: 'CONFIRMED' },
  { status: 'Retirado', action: 'Concluído', key: 'DONE' },
] as const;

export default function EmployeeAgenda() {
  const { c } = useTheme();
  const { wide } = useLayout();
  const { agenda, advanceAgenda, doneSvcs, toggleSvc } = useStore();
  const inHouse = agenda.filter((a) => a.st === 1).length;
  const summary = `${inHouse} hospedados agora · ${agenda.length} na agenda`;

  return (
    <Screen edges={['top', 'bottom']}>
      <AppHeader title="Agenda do dia" />
      <Card style={{ gap: 0 }}>
        <View style={wide ? { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 16 } : { gap: 4, marginBottom: 12 }}>
          <Title>Check-in e check-out</Title>
          <Txt weight="bold" size={15} color="muted">
            {summary}
          </Txt>
        </View>
        {agenda.map((a, i) => {
          const step = AGENDA_STEPS[a.st];
          const st = STATUS[step.key];
          const finished = a.st === 2;

          const info = (
            <View style={{ flex: 1, gap: 2 }}>
              <Title size={19}>{a.pet}</Title>
              <Txt size={14} color="muted">
                {a.dono} · {a.tipo}
              </Txt>
            </View>
          );

          const services = (
            <View style={{ flex: 1, flexDirection: 'row', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
              {a.svcs.length === 0 ? (
                <Txt size={13} color="muted">
                  Sem adicionais
                </Txt>
              ) : (
                a.svcs.map((n) => {
                  const key = `${i}-${n}`;
                  const done = !!doneSvcs[key];
                  return (
                    <Pressable
                      key={n}
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked: done }}
                      onPress={() => toggleSvc(key)}
                      style={{
                        height: 34,
                        paddingHorizontal: 12,
                        borderRadius: radius.pill,
                        borderWidth: 1.5,
                        borderColor: done ? 'transparent' : c.line,
                        backgroundColor: done ? c.greenSoft : 'transparent',
                        justifyContent: 'center',
                      }}
                    >
                      <Txt weight="bold" size={13} style={{ color: done ? c.greenInk : c.ink }}>
                        {done ? `✓ ${n}` : n}
                      </Txt>
                    </Pressable>
                  );
                })
              )}
            </View>
          );

          const action = (
            <Button label={step.action} size="md" disabled={finished} onPress={() => advanceAgenda(i)} style={{ minWidth: 110 }} />
          );

          return (
            <View key={a.pet}>
              <Divider />
              {wide ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 16 }}>
                  {info}
                  {services}
                  <View style={{ flex: 1, flexDirection: 'row', gap: 10, alignItems: 'center', justifyContent: 'flex-end' }}>
                    <Pill label={step.status} tone={st.tone} style={{ alignSelf: 'center' }} />
                    {action}
                  </View>
                </View>
              ) : (
                <View style={{ paddingVertical: 16, gap: 12 }}>
                  <Row>
                    {info}
                    <Pill label={step.status} tone={st.tone} style={{ alignSelf: 'center' }} />
                  </Row>
                  <Row>
                    {services}
                    {action}
                  </Row>
                </View>
              )}
            </View>
          );
        })}
      </Card>
    </Screen>
  );
}
