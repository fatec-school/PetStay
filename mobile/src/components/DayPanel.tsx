import { Switch, View } from 'react-native';

import { FIRST_WEEKDAY, WEEKDAYS } from '../data/mock';
import { useStore } from '../store/AppStore';
import { useTheme } from '../theme/ThemeProvider';
import { vagas } from './status';
import { Button, Card, Progress, Row, Title, Txt } from './ui';

// Card do dia selecionado no calendário, com o botão de reserva.
export function DayPanel({ onReserve }: { onReserve?: () => void }) {
  const { c } = useTheme();
  const { cap, day, booked, remaining, sim, reserve } = useStore();

  const rem = remaining(day);
  const bk = booked(day);
  const pending = sim.status === 'PENDING';
  const viewers = 3 + (day % 4);

  return (
    <Card style={{ gap: 18 }}>
      <Txt weight="extrabold" size={15} color="muted">
        {WEEKDAYS[(day - 1 + FIRST_WEEKDAY) % 7]}, {day} de dezembro
      </Txt>
      <Title size={44} style={{ lineHeight: 46 }}>
        {vagas(rem)}
      </Title>
      <Progress pct={bk / cap} height={12} />
      <Txt size={15} color="muted">
        {bk} de {cap} pets já reservados para este dia.
      </Txt>
      {rem > 0 && rem <= 5 ? (
        <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center', backgroundColor: c.redSoft, borderRadius: 16, paddingVertical: 12, paddingHorizontal: 14 }}>
          <View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: c.redInk }} />
          <Txt weight="bold" size={14} color="redInk" style={{ flex: 1 }}>
            {viewers} pessoas estão vendo esta data agora
          </Txt>
        </View>
      ) : null}
      <Button
        size="lg"
        label={rem === 0 ? 'Esgotado' : pending ? 'Processando…' : `Reservar ${day}/12`}
        disabled={rem === 0 || pending}
        onPress={() => {
          reserve();
          onReserve?.();
        }}
      />
    </Card>
  );
}

// Controle de demonstração (no design era uma propriedade do editor): faz o Payment Service recusar o pagamento.
export function RejectionToggle() {
  const { c } = useTheme();
  const { simulateRejection, setSimulateRejection } = useStore();
  return (
    <Row style={{ paddingHorizontal: 8 }}>
      <Txt weight="bold" size={13} color="muted" style={{ flex: 1 }}>
        Demonstração: simular pagamento recusado
      </Txt>
      <Switch
        value={simulateRejection}
        onValueChange={setSimulateRejection}
        trackColor={{ true: c.accent, false: c.line }}
        thumbColor={c.surface}
      />
    </Row>
  );
}
