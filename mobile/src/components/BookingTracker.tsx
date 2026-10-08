import { View } from 'react-native';

import { useStore } from '../store/AppStore';
import { useLayout } from '../theme/layout';
import { useTheme } from '../theme/ThemeProvider';
import { STATUS } from './status';
import { Card, Logo, Pill, Row, Title, Txt } from './ui';

type StepState = 'done' | 'now' | 'fail' | 'todo';

function Step({ state, label, sub }: { state: StepState; label: string; sub: string }) {
  const { c } = useTheme();
  const [bg, fg, mark] = {
    done: [c.greenSoft, c.greenInk, '✓'],
    fail: [c.redSoft, c.redInk, '×'],
    now: [c.amberSoft, c.amberInk, '•'],
    todo: [c.surface2, c.amberInk, ''],
  }[state];
  return (
    <View style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
      <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
        <Txt weight="extrabold" size={14} style={{ color: fg }}>
          {mark}
        </Txt>
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Txt weight="extrabold" size={16}>
          {label}
        </Txt>
        <Txt size={14} color="muted">
          {sub}
        </Txt>
      </View>
    </View>
  );
}

// Acompanhamento do fluxo assíncrono: Booking -> RabbitMQ -> Payment -> Booking -> Notification.
export function BookingTracker() {
  const { c } = useTheme();
  const { wide } = useLayout();
  const { sim } = useStore();
  if (sim.status === 'idle') return null;

  const { stage } = sim;
  const rejected = sim.status === 'CANCELLED';
  const status = STATUS[sim.status];

  const steps: { state: StepState; label: string; sub: string }[] =
    sim.status === 'FULL'
      ? [{ state: 'fail', label: 'Data esgotada', sub: 'Todas as vagas foram preenchidas' }]
      : [
          { state: 'done', label: 'Vaga garantida', sub: 'Sua vaga fica separada' },
          stage < 4
            ? { state: 'now', label: 'Pagamento', sub: 'Processando…' }
            : rejected
              ? { state: 'fail', label: 'Pagamento recusado', sub: 'Tente outro cartão' }
              : { state: 'done', label: 'Pagamento aprovado', sub: 'R$ 120,00' },
          stage < 4
            ? { state: 'todo', label: 'Confirmação', sub: 'Em instantes' }
            : rejected
              ? { state: 'fail', label: 'Reserva cancelada', sub: 'A vaga foi liberada' }
              : { state: 'done', label: 'Reserva confirmada', sub: 'Hospedagem de Thor' },
          stage < 5
            ? { state: 'todo', label: 'Aviso no celular', sub: 'Você recebe uma notificação' }
            : { state: 'done', label: 'Aviso enviado', sub: 'Confira seu celular' },
        ];

  return (
    <Card bordered style={{ gap: 22, padding: wide ? 32 : 20 }}>
      <Row>
        <View style={{ gap: 4 }}>
          <Txt weight="extrabold" size={14} color="muted">
            Sua reserva
          </Txt>
          <Title size={26}>{sim.day} de dezembro</Title>
        </View>
        <Pill label={status.label} tone={status.tone} size={14} style={{ alignSelf: 'center' }} />
      </Row>
      <View style={wide ? { flexDirection: 'row', flexWrap: 'wrap', gap: 14 } : { gap: 14 }}>
        {steps.map((s) => (
          <View key={s.label} style={wide ? { flexGrow: 1, flexBasis: 180 } : undefined}>
            <Step {...s} />
          </View>
        ))}
      </View>
      {stage === 5 ? (
        <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center', backgroundColor: c.bg, borderRadius: 20, padding: 14 }}>
          <Logo size={36} showName={false} />
          <View style={{ flex: 1, gap: 2 }}>
            <Txt weight="extrabold" size={14}>
              PetStay · agora
            </Txt>
            <Txt size={15} color="muted">
              {rejected
                ? 'Pagamento recusado. Tente outro cartão para garantir a vaga.'
                : `Reserva confirmada! Esperamos o Thor no dia ${sim.day}/12.`}
            </Txt>
          </View>
        </View>
      ) : null}
    </Card>
  );
}
