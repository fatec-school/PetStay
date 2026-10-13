import { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';

import { api, errorMessage, type Booking } from '../../api';
import { useResource } from '../../api/useResource';
import { AppHeader } from '../../components/AppHeader';
import { STAGE } from '../../components/status';
import { Button, Card, Divider, Empty, Loading, Notice, Pill, Row, Screen, Title, Txt } from '../../components/ui';
import { fonts, radius } from '../../theme/colors';
import { useLayout } from '../../theme/layout';
import { useTheme } from '../../theme/ThemeProvider';
import { addDays, longDate, period, todayIso } from '../../utils/format';

// Agenda do dia (GET /schedule): reservas confirmadas que ocupam a data escolhida.
export default function EmployeeAgenda() {
  const [date, setDate] = useState(todayIso);
  const { data, setData, error, loading } = useResource(() => api.schedule(date), date);
  const [actionError, setActionError] = useState('');

  const inHouse = data?.filter((b) => b.stage === 'CHECKED_IN').length ?? 0;
  const summary = data ? `${inHouse} hospedados agora · ${data.length} na agenda` : '';

  // Cada ação devolve a reserva atualizada, que substitui a antiga na lista.
  const run = async (call: () => Promise<Booking>) => {
    try {
      const updated = await call();
      setData((list) => list?.map((b) => (b.id === updated.id ? updated : b)) ?? null);
      setActionError('');
    } catch (e) {
      setActionError(errorMessage(e));
    }
  };

  return (
    <Screen edges={['top', 'bottom']}>
      <AppHeader title="Agenda do dia" />
      <Card style={{ gap: 0 }}>
        <Row style={{ marginBottom: 16, flexWrap: 'wrap' }}>
          <View style={{ gap: 4 }}>
            <Title>{date === todayIso() ? 'Hoje' : longDate(date)}</Title>
            <Txt weight="bold" size={15} color="muted">
              {summary}
            </Txt>
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Button label="‹ Anterior" variant="outline" size="sm" onPress={() => setDate((d) => addDays(d, -1))} />
            <Button label="Hoje" variant="outline" size="sm" disabled={date === todayIso()} onPress={() => setDate(todayIso())} />
            <Button label="Próximo ›" variant="outline" size="sm" onPress={() => setDate((d) => addDays(d, 1))} />
          </View>
        </Row>
        <Notice text={error || actionError} />
        {loading && !data ? <Loading /> : null}
        {data && data.length === 0 ? <Empty text="Nenhum pet com reserva confirmada para este dia." /> : null}
        {data?.map((b) => (
          <AgendaRow key={b.id} booking={b} run={run} />
        ))}
      </Card>
    </Screen>
  );
}

function AgendaRow({ booking: b, run }: { booking: Booking; run: (call: () => Promise<Booking>) => Promise<void> }) {
  const { c } = useTheme();
  const { wide } = useLayout();
  const [note, setNote] = useState('');
  const step = STAGE[b.stage];
  const finished = b.stage === 'CHECKED_OUT';

  const advance = () => run(() => (b.stage === 'WAITING' ? api.bookings.checkIn(b.id) : api.bookings.checkOut(b.id)));
  const saveNote = async () => {
    if (!note.trim()) return;
    await run(() => api.bookings.addNote(b.id, note.trim()));
    setNote('');
  };

  const info = (
    <View style={{ flex: 1, gap: 2 }}>
      <Title size={19}>{b.petName}</Title>
      <Txt size={14} color="muted">
        {b.clientName ?? 'Cliente'} · {b.stayName} {period(b.startDate, b.endDate)}
      </Txt>
    </View>
  );

  const services = (
    <View style={{ flex: 1, flexDirection: 'row', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
      {b.addons.length === 0 ? (
        <Txt size={13} color="muted">
          Sem adicionais
        </Txt>
      ) : (
        b.addons.map((a) => (
          <Pressable
            key={a.serviceId}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: a.done }}
            onPress={() => run(() => api.bookings.markAddon(b.id, a.serviceId, !a.done))}
            style={{
              height: 34,
              paddingHorizontal: 12,
              borderRadius: radius.pill,
              borderWidth: 1.5,
              borderColor: a.done ? 'transparent' : c.line,
              backgroundColor: a.done ? c.greenSoft : 'transparent',
              justifyContent: 'center',
            }}
          >
            <Txt weight="bold" size={13} style={{ color: a.done ? c.greenInk : c.ink }}>
              {a.done ? `✓ ${a.name}` : a.name}
            </Txt>
          </Pressable>
        ))
      )}
    </View>
  );

  const action = <Button label={step.action} size="md" disabled={finished} onPress={advance} style={{ minWidth: 110 }} />;

  const notes = (
    <View style={{ gap: 8 }}>
      {b.notes.map((n, i) => (
        <Txt key={i} size={14} color="muted">
          <Txt weight="extrabold" size={14} color="muted">
            {n.authorName}:{' '}
          </Txt>
          {n.text}
        </Txt>
      ))}
      <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
        <TextInput
          value={note}
          onChangeText={setNote}
          placeholder="Observação sobre o pet (comeu bem, tomou remédio…)"
          placeholderTextColor={c.muted}
          onSubmitEditing={saveNote}
          style={{
            flex: 1,
            height: 38,
            borderRadius: radius.pill,
            borderWidth: 1.5,
            borderColor: c.line,
            paddingHorizontal: 14,
            color: c.ink,
            fontFamily: fonts.semibold,
            fontSize: 14,
          }}
        />
        <Button label="Anotar" variant="outline" size="sm" disabled={!note.trim()} onPress={saveNote} />
      </View>
    </View>
  );

  return (
    <View>
      <Divider />
      {wide ? (
        <View style={{ paddingVertical: 16, gap: 12 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            {info}
            {services}
            <View style={{ flex: 1, flexDirection: 'row', gap: 10, alignItems: 'center', justifyContent: 'flex-end' }}>
              <Pill label={step.label} tone={step.tone} style={{ alignSelf: 'center' }} />
              {action}
            </View>
          </View>
          {notes}
        </View>
      ) : (
        <View style={{ paddingVertical: 16, gap: 12 }}>
          <Row>
            {info}
            <Pill label={step.label} tone={step.tone} style={{ alignSelf: 'center' }} />
          </Row>
          <Row>
            {services}
            {action}
          </Row>
          {notes}
        </View>
      )}
    </View>
  );
}
