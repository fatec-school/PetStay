import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { api, errorMessage, type AppNotification, type Booking, type PetRequest, type PetResponse, type PetSize, type Species } from '../../api';
import { useResource } from '../../api/useResource';
import { AppHeader } from '../../components/AppHeader';
import { CANCELLATION, SIZE, SPECIES, STAGE, STATUS } from '../../components/status';
import { Button, Card, Chips, Empty, Field, Loading, Notice, Pill, Row, Screen, Stripes, Title, Txt } from '../../components/ui';
import { useStore } from '../../store/AppStore';
import { useTheme } from '../../theme/ThemeProvider';
import { money, period, relativeTime, todayIso } from '../../utils/format';

const CARD = { flexGrow: 1, flexBasis: 360 } as const;

export default function ClientHome() {
  const { user } = useStore();
  const pets = useResource(api.pets.list);
  const bookings = useResource(api.bookings.mine);
  const notifications = useResource(api.notifications.list);

  return (
    <Screen>
      <AppHeader
        title={`Olá, ${user?.name.split(' ')[0] ?? ''}`}
        // No design, "Nova reserva" leva ao calendário de vagas da home.
        action={{ label: 'Nova reserva', onPress: () => router.navigate({ pathname: '/', params: { secao: 'vagas' } }) }}
      />

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 20, alignItems: 'flex-start' }}>
        <PetsCard {...pets} />
        <BookingsCard {...bookings} />
        <NotificationsCard {...notifications} />
      </View>
    </Screen>
  );
}

type Resource<T> = ReturnType<typeof useResource<T>>;

function PetsCard({ data, error, loading, reload }: Resource<PetResponse[]>) {
  const { c } = useTheme();
  // null: formulário fechado; 'new': cadastro; um pet: edição.
  const [editing, setEditing] = useState<PetResponse | 'new' | null>(null);
  const [actionError, setActionError] = useState('');

  const remove = async (pet: PetResponse) => {
    try {
      await api.pets.remove(pet.id);
      setActionError('');
      reload();
    } catch (e) {
      setActionError(errorMessage(e));
    }
  };

  return (
    <Card style={CARD}>
      <Row>
        <Title>Meus pets</Title>
        {editing ? null : <Button label="+ Cadastrar" variant="outline" size="sm" onPress={() => setEditing('new')} />}
      </Row>
      {editing ? (
        <PetForm
          pet={editing === 'new' ? null : editing}
          onDone={() => {
            setEditing(null);
            reload();
          }}
          onCancel={() => setEditing(null)}
        />
      ) : null}
      <Notice text={error || actionError} />
      {loading && !data ? <Loading /> : null}
      {data && data.length === 0 && !editing ? <Empty text="Nenhum pet cadastrado. Cadastre o seu para reservar." /> : null}
      {data?.map((p) => (
        <View key={p.id} style={{ flexDirection: 'row', gap: 14, alignItems: 'center', padding: 12, borderRadius: 22, backgroundColor: c.bg }}>
          <Stripes band={6} label="foto" labelSize={10} style={{ width: 60, height: 60, borderRadius: 18 }} />
          <View style={{ flex: 1, gap: 3 }}>
            <Title size={19}>{p.name}</Title>
            <Txt size={14} color="muted">
              {[SPECIES[p.species], p.breed, SIZE[p.size]].filter(Boolean).join(' · ')}
            </Txt>
            {p.vaccines || p.notes ? (
              <Txt weight="bold" size={13} color="muted">
                {[p.vaccines, p.notes].filter(Boolean).join(' · ')}
              </Txt>
            ) : null}
          </View>
          <View style={{ gap: 6 }}>
            <Button label="Editar" variant="outline" size="xs" onPress={() => setEditing(p)} />
            <Button label="Remover" variant="outline" size="xs" onPress={() => remove(p)} />
          </View>
        </View>
      ))}
    </Card>
  );
}

function PetForm({ pet, onDone, onCancel }: { pet: PetResponse | null; onDone: () => void; onCancel: () => void }) {
  const { c } = useTheme();
  const [form, setForm] = useState<PetRequest>(
    pet ?? { name: '', species: 'DOG', breed: '', size: 'MEDIUM', vaccines: '', notes: '' },
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = <K extends keyof PetRequest>(key: K, value: PetRequest[K]) => setForm((f) => ({ ...f, [key]: value }));

  const save = async () => {
    setBusy(true);
    try {
      const body: PetRequest = {
        name: form.name.trim(),
        species: form.species,
        size: form.size,
        breed: form.breed?.trim() || undefined,
        vaccines: form.vaccines?.trim() || undefined,
        notes: form.notes?.trim() || undefined,
      };
      if (pet) await api.pets.update(pet.id, body);
      else await api.pets.create(body);
      onDone();
    } catch (e) {
      setError(errorMessage(e));
      setBusy(false);
    }
  };

  return (
    <View style={{ gap: 14, padding: 16, borderRadius: 22, borderWidth: 1, borderColor: c.line }}>
      <Txt weight="extrabold" size={16}>
        {pet ? `Editar ${pet.name}` : 'Novo pet'}
      </Txt>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        <Field label="Nome" value={form.name} onChangeText={(v) => set('name', v)} placeholder="Thor" />
        <Field label="Raça" value={form.breed ?? ''} onChangeText={(v) => set('breed', v)} placeholder="SRD" />
      </View>
      <Chips<Species>
        label="Espécie"
        options={(Object.keys(SPECIES) as Species[]).map((v) => ({ value: v, label: SPECIES[v] }))}
        selected={[form.species]}
        onToggle={(v) => set('species', v)}
      />
      <Chips<PetSize>
        label="Porte"
        options={(Object.keys(SIZE) as PetSize[]).map((v) => ({ value: v, label: SIZE[v] }))}
        selected={[form.size]}
        onToggle={(v) => set('size', v)}
      />
      <Field label="Vacinas" value={form.vaccines ?? ''} onChangeText={(v) => set('vaccines', v)} placeholder="V10 e antirrábica em dia" />
      <Field label="Observações de saúde" value={form.notes ?? ''} onChangeText={(v) => set('notes', v)} placeholder="Alergias, remédios, comportamento" multiline />
      <Notice text={error} />
      <Row style={{ justifyContent: 'flex-end' }}>
        <Button label="Cancelar" variant="outline" onPress={onCancel} />
        <Button label={busy ? 'Salvando…' : 'Salvar'} disabled={busy} onPress={save} />
      </Row>
    </View>
  );
}

function BookingsCard({ data, error, loading, reload }: Resource<Booking[]>) {
  const { c } = useTheme();
  const { reloadAvailability } = useStore();
  const [actionError, setActionError] = useState('');
  const today = todayIso();
  const sorted = data ? [...data].sort((a, b) => b.createdAt.localeCompare(a.createdAt)) : null;

  const cancel = async (b: Booking) => {
    try {
      await api.bookings.cancel(b.id);
      setActionError('');
      reload();
      reloadAvailability();
    } catch (e) {
      setActionError(errorMessage(e));
    }
  };

  return (
    <Card style={CARD}>
      <Row>
        <Title>Minhas reservas</Title>
        <Button label="Atualizar" variant="outline" size="xs" onPress={reload} />
      </Row>
      <Notice text={error || actionError} />
      {loading && !data ? <Loading /> : null}
      {sorted && sorted.length === 0 ? <Empty text="Você ainda não fez reservas." /> : null}
      {sorted?.map((b) => {
        const st = STATUS[b.status];
        const extras = b.addons.map((a) => a.name).join(', ');
        const canCancel = b.status !== 'CANCELLED' && b.stage === 'WAITING' && b.startDate >= today;
        const detail =
          b.status === 'CANCELLED' && b.cancellationReason
            ? CANCELLATION[b.cancellationReason]
            : b.status === 'CONFIRMED' && b.stage !== 'WAITING'
              ? STAGE[b.stage].label
              : money(b.totalPrice);
        return (
          <View key={b.id} style={{ paddingVertical: 14, paddingHorizontal: 16, borderRadius: 22, borderWidth: 1, borderColor: c.line, gap: 10 }}>
            <Row>
              <View style={{ flex: 1, gap: 3 }}>
                <Txt weight="extrabold" size={16}>
                  {b.petName} · {b.stayName}
                </Txt>
                <Txt size={14} color="muted">
                  {period(b.startDate, b.endDate)}
                  {extras ? ` · ${extras}` : ''} · {detail}
                </Txt>
              </View>
              <Pill label={st.label} tone={st.tone} style={{ alignSelf: 'center' }} />
            </Row>
            {canCancel ? <Button label="Cancelar reserva" variant="outline" size="xs" style={{ alignSelf: 'flex-start' }} onPress={() => cancel(b)} /> : null}
          </View>
        );
      })}
    </Card>
  );
}

function NotificationsCard({ data, setData, error, loading }: Resource<AppNotification[]>) {
  const { c } = useTheme();
  const unread = data?.filter((n) => !n.read).length ?? 0;

  const markRead = (id: string) => {
    setData((list) => list?.map((n) => (n.id === id ? { ...n, read: true } : n)) ?? null);
    api.notifications.markRead(id).catch(() => undefined);
  };

  return (
    <Card style={CARD}>
      <Row>
        <Title>Avisos</Title>
        {unread ? <Pill label={`${unread} novo${unread > 1 ? 's' : ''}`} tone="accent" /> : null}
      </Row>
      <Notice text={error} />
      {loading && !data ? <Loading /> : null}
      {data && data.length === 0 ? <Empty text="Nenhum aviso por enquanto." /> : null}
      {data?.map((n) => (
        <Pressable
          key={n.id}
          accessibilityRole="button"
          accessibilityHint={n.read ? undefined : 'Marcar como lido'}
          onPress={() => (n.read ? undefined : markRead(n.id))}
          style={{ padding: 14, borderRadius: 20, backgroundColor: n.read ? 'transparent' : c.bg, borderWidth: 1, borderColor: n.read ? c.line : 'transparent', gap: 4 }}
        >
          <Row>
            <Txt weight="extrabold" size={15} style={{ flex: 1 }}>
              {n.title}
            </Txt>
            <Txt size={13} color="muted">
              {relativeTime(n.createdAt)}
            </Txt>
          </Row>
          <Txt size={14} color="muted">
            {n.message}
          </Txt>
        </Pressable>
      ))}
    </Card>
  );
}
