import { router } from 'expo-router';
import { useState } from 'react';
import { Switch, View } from 'react-native';

import { api } from '../api';
import { useResource } from '../api/useResource';
import { useStore } from '../store/AppStore';
import { useTheme } from '../theme/ThemeProvider';
import { addDays, longDate, money, period } from '../utils/format';
import { CATEGORY, vagas } from './status';
import { Button, Card, Chips, Notice, Progress, Row, Title, Txt } from './ui';

const MAX_DAYS = 30;

// Card do dia selecionado no calendário, com o formulário de reserva.
export function DayPanel({ onReserve }: { onReserve?: () => void }) {
  const { c } = useTheme();
  const { day, availability } = useStore();
  const info = availability[day];
  const rem = info?.remaining ?? 0;

  return (
    <Card style={{ gap: 18 }}>
      <Txt weight="extrabold" size={15} color="muted">
        {longDate(day)}
      </Txt>
      {info ? (
        <>
          <Title size={44} style={{ lineHeight: 46 }}>
            {vagas(rem)}
          </Title>
          <Progress pct={info.capacity ? info.booked / info.capacity : 0} height={12} />
          <Txt size={15} color="muted">
            {info.booked} de {info.capacity} pets já reservados para este dia.
          </Txt>
          {rem > 0 && rem <= 5 ? (
            <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center', backgroundColor: c.redSoft, borderRadius: 16, paddingVertical: 12, paddingHorizontal: 14 }}>
              <View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: c.redInk }} />
              <Txt weight="bold" size={14} color="redInk" style={{ flex: 1 }}>
                Últimas vagas para este dia
              </Txt>
            </View>
          ) : null}
        </>
      ) : (
        <Txt size={15} color="muted">
          Carregando vagas…
        </Txt>
      )}
      <BookingForm soldOut={!!info && rem === 0} onReserve={onReserve} />
    </Card>
  );
}

function BookingForm({ soldOut, onReserve }: { soldOut: boolean; onReserve?: () => void }) {
  const { user, day, services, tracked, reserve } = useStore();
  const isClient = user?.role === 'client';
  const pets = useResource(() => (isClient ? api.pets.list() : Promise.resolve([])), user?.id ?? '');

  const stays = services.filter((s) => s.category !== 'ADDON');
  const addons = services.filter((s) => s.category === 'ADDON');

  const [petId, setPetId] = useState<string | null>(null);
  const [stayId, setStayId] = useState<string | null>(null);
  const [days, setDays] = useState(1);
  const [addonIds, setAddonIds] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (!user) {
    return <Button size="lg" label={soldOut ? 'Esgotado' : 'Entrar para reservar'} disabled={soldOut} onPress={() => router.navigate('/login')} />;
  }
  if (!isClient) {
    return <Notice tone="neutral" text="Reservas são feitas pela conta do cliente." />;
  }
  if (stays.length === 0) {
    return <Notice tone="neutral" text="Ainda não há hospedagem ou creche cadastrada para reservar." />;
  }
  if (pets.data && pets.data.length === 0) {
    return (
      <View style={{ gap: 12 }}>
        <Notice tone="neutral" text="Cadastre um pet na sua área para fazer a reserva." />
        <Button label="Cadastrar pet" variant="outline" onPress={() => router.navigate('/client')} />
      </View>
    );
  }

  const pet = pets.data?.find((p) => p.id === petId) ?? pets.data?.[0];
  const stay = stays.find((s) => s.id === stayId) ?? stays[0];
  const daycare = stay.category === 'DAYCARE';
  const count = daycare ? 1 : days;
  const end = addDays(day, count - 1);
  const total = stay.price * count + addons.filter((a) => addonIds.includes(a.id)).reduce((t, a) => t + a.price, 0);
  const pending = tracked?.booking.status === 'PENDING';

  const submit = async () => {
    if (!pet) return;
    setBusy(true);
    setError('');
    const res = await reserve({ petId: pet.id, stayId: stay.id, startDate: day, endDate: end, addonIds });
    setBusy(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    onReserve?.();
  };

  return (
    <View style={{ gap: 16 }}>
      {pets.data ? (
        <Chips
          label="Pet"
          options={pets.data.map((p) => ({ value: p.id, label: p.name }))}
          selected={pet ? [pet.id] : []}
          onToggle={setPetId}
        />
      ) : (
        <Notice tone={pets.error ? 'red' : 'neutral'} text={pets.error || 'Carregando seus pets…'} />
      )}
      <Chips
        label="Estadia"
        options={stays.map((s) => ({ value: s.id, label: `${s.name} · ${money(s.price)}${CATEGORY[s.category].unit}` }))}
        selected={[stay.id]}
        onToggle={setStayId}
      />
      {daycare ? null : (
        <View style={{ gap: 6 }}>
          <Txt weight="extrabold" size={14}>
            Diárias
          </Txt>
          <Row style={{ justifyContent: 'flex-start' }}>
            <Button label="−" variant="outline" size="sm" disabled={days <= 1} onPress={() => setDays((d) => d - 1)} />
            <Title size={24} style={{ minWidth: 36, textAlign: 'center' }}>
              {days}
            </Title>
            <Button label="+" variant="outline" size="sm" disabled={days >= MAX_DAYS} onPress={() => setDays((d) => d + 1)} />
            <Txt weight="bold" size={14} color="muted">
              {period(day, end)}
            </Txt>
          </Row>
        </View>
      )}
      {addons.length ? (
        <Chips
          label="Adicionais"
          options={addons.map((a) => ({ value: a.id, label: `${a.name} · ${money(a.price)}` }))}
          selected={addonIds}
          onToggle={(id) => setAddonIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]))}
        />
      ) : null}
      <Row>
        <Txt weight="extrabold" size={16}>
          Total
        </Txt>
        <Title size={24}>{money(total)}</Title>
      </Row>
      <Notice text={error} />
      <Button
        size="lg"
        label={soldOut ? 'Esgotado' : busy || pending ? 'Processando…' : `Reservar ${period(day, end)}`}
        disabled={soldOut || busy || pending || !pet}
        onPress={submit}
      />
    </View>
  );
}

// Controle de demonstração: envia simulateRejection=true para o Payment Service recusar o pagamento.
export function RejectionToggle() {
  const { c } = useTheme();
  const { user, simulateRejection, setSimulateRejection } = useStore();
  if (user?.role !== 'client') return null;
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
