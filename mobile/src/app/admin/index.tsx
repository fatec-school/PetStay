import { useState } from 'react';
import { Pressable, Switch, View } from 'react-native';

import { api, errorMessage, type CatalogItem, type CatalogItemRequest, type ServiceCategory } from '../../api';
import { useResource } from '../../api/useResource';
import { AppHeader } from '../../components/AppHeader';
import { CATEGORY } from '../../components/status';
import { Button, Card, Chips, Divider, Empty, Field, Loading, Notice, Row, Screen, Title, Txt } from '../../components/ui';
import { useStore } from '../../store/AppStore';
import { useTheme } from '../../theme/ThemeProvider';
import { addDays, MONTHS, money, shortDate, todayIso } from '../../utils/format';

const KPI_CARD = { flexGrow: 1, flexBasis: 220, borderRadius: 28, padding: 22, gap: 8 } as const;
const CHART_DAYS = 15;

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
  const today = todayIso();
  const end = addDays(today, CHART_DAYS - 1);
  const summary = useResource(() => api.reports.summary(today));
  const occupancy = useResource(() => api.reports.occupancy(today, end));
  const s = summary.data;
  const monthName = MONTHS[Number(today.slice(5, 7)) - 1];

  const refresh = () => {
    summary.reload();
    occupancy.reload();
  };

  return (
    <Screen>
      <AppHeader title="Visão geral" />
      <Notice text={summary.error || occupancy.error} />

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 16 }}>
        <CapacityCard onSaved={refresh} />
        <Kpi label="Ocupação hoje" value={s ? `${s.occupancyPercent}%` : '–'} sub={s ? `${s.bookedOnDay} de ${s.capacity} vagas` : ''} />
        <Kpi
          label="Faturamento previsto"
          value={s ? money(s.expectedRevenueInMonth) : '–'}
          sub={s ? `${s.confirmedBookingsInMonth} reservas confirmadas em ${monthName}` : ''}
        />
        <Kpi label="Reservas pendentes" value={s ? String(s.pendingBookings) : '–'} sub="Aguardando pagamento" />
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 20, alignItems: 'flex-start' }}>
        <OccupancyChart days={occupancy.data} title={`Ocupação · ${shortDate(today)} a ${shortDate(end)}`} />
        <ServicesCard />
      </View>
    </Screen>
  );
}

// Capacidade diária (GET/PUT /capacity): o stepper altera o rascunho e "Salvar" grava no Booking Service.
function CapacityCard({ onSaved }: { onSaved: () => void }) {
  const { reloadAvailability } = useStore();
  const capacity = useResource(api.capacity.get);
  const saved = capacity.data?.dailyCapacity;
  const [draft, setDraft] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const value = draft ?? saved;
  // Voltar ao valor salvo descarta o rascunho (e esconde o "Salvar").
  const change = (next: number) => setDraft(next === saved ? null : Math.min(500, Math.max(1, next)));

  const save = async () => {
    if (draft === null) return;
    setBusy(true);
    try {
      capacity.setData(await api.capacity.update(draft));
      setDraft(null);
      setError('');
      onSaved();
      reloadAvailability();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card style={{ ...KPI_CARD, gap: 12 }}>
      <Txt weight="extrabold" size={14} color="muted">
        Capacidade diária
      </Txt>
      {value === undefined ? (
        <Loading />
      ) : (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Stepper label="−" onPress={() => change(value - 1)} />
          <Title size={38} style={{ minWidth: 56, textAlign: 'center' }}>
            {value}
          </Title>
          <Stepper label="+" onPress={() => change(value + 1)} />
        </View>
      )}
      {draft !== null ? <Button label={busy ? 'Salvando…' : 'Salvar'} size="sm" disabled={busy} onPress={save} style={{ alignSelf: 'flex-start' }} /> : null}
      <Notice text={capacity.error || error} />
    </Card>
  );
}

function OccupancyChart({ days, title }: { days: { date: string; capacity: number; booked: number }[] | null; title: string }) {
  const { c } = useTheme();
  const today = todayIso();
  return (
    <Card style={{ flexGrow: 1, flexBasis: 380, gap: 20 }}>
      <Title>{title}</Title>
      {days ? (
        <View style={{ flexDirection: 'row', gap: 6, height: 200 }}>
          {days.map((d) => {
            const q = d.capacity ? Math.min(1, d.booked / d.capacity) : 0;
            return (
              <View key={d.date} style={{ flex: 1, gap: 6, alignItems: 'center' }} accessibilityLabel={`${shortDate(d.date)}: ${d.booked} de ${d.capacity}`}>
                <View style={{ flex: 1, width: '100%', justifyContent: 'flex-end' }}>
                  <View
                    style={{
                      height: `${Math.max(2, Math.round(q * 100))}%`,
                      borderTopLeftRadius: 10,
                      borderTopRightRadius: 10,
                      borderBottomLeftRadius: 4,
                      borderBottomRightRadius: 4,
                      backgroundColor: d.date === today ? c.ink : q >= 1 ? c.accent : c.soft,
                    }}
                  />
                </View>
                <Txt weight="bold" size={11} color="muted">
                  {Number(d.date.slice(8))}
                </Txt>
              </View>
            );
          })}
        </View>
      ) : (
        <Loading />
      )}
    </Card>
  );
}

// Catálogo (GET /services + POST/PUT /services): o admin cadastra estadias e adicionais com preço.
function ServicesCard() {
  const { services, servicesError, reloadServices } = useStore();
  const [editing, setEditing] = useState<CatalogItem | 'new' | null>(null);

  return (
    <Card style={{ flexGrow: 1, flexBasis: 380, gap: 0 }}>
      <Row style={{ marginBottom: 10 }}>
        <Title>Serviços e preços</Title>
        {editing ? null : <Button label="+ Novo" variant="outline" size="sm" onPress={() => setEditing('new')} />}
      </Row>
      {editing ? (
        <ServiceForm
          item={editing === 'new' ? null : editing}
          onDone={() => {
            setEditing(null);
            reloadServices();
          }}
          onCancel={() => setEditing(null)}
        />
      ) : null}
      <Notice text={servicesError} />
      {services.length === 0 && !editing ? (
        <Empty text="Nenhum serviço ainda. Cadastre a hospedagem, a creche e os adicionais para liberar as reservas." />
      ) : null}
      {services.map((s) => (
        <View key={s.id}>
          <Divider />
          <Row style={{ paddingVertical: 13 }}>
            <View style={{ flex: 1, gap: 2 }}>
              <Txt weight="bold">{s.name}</Txt>
              <Txt size={13} color="muted">
                {CATEGORY[s.category].label}
              </Txt>
            </View>
            <Txt weight="bold" color="muted">
              {money(s.price)}
              {CATEGORY[s.category].unit}
            </Txt>
            <Button label="Editar" variant="outline" size="xs" onPress={() => setEditing(s)} />
          </Row>
        </View>
      ))}
    </Card>
  );
}

function ServiceForm({ item, onDone, onCancel }: { item: CatalogItem | null; onDone: () => void; onCancel: () => void }) {
  const { c } = useTheme();
  const [name, setName] = useState(item?.name ?? '');
  const [description, setDescription] = useState(item?.description ?? '');
  const [category, setCategory] = useState<ServiceCategory>(item?.category ?? 'BOARDING');
  const [price, setPrice] = useState(item ? String(item.price).replace('.', ',') : '');
  const [active, setActive] = useState(item?.active ?? true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const save = async () => {
    const value = Number(price.replace(',', '.'));
    if (!Number.isFinite(value) || value <= 0) {
      setError('Informe um preço maior que zero.');
      return;
    }
    const body: CatalogItemRequest = { name: name.trim(), description: description.trim() || undefined, category, price: value, active };
    setBusy(true);
    try {
      if (item) await api.services.update(item.id, body);
      else await api.services.create(body);
      onDone();
    } catch (e) {
      setError(errorMessage(e));
      setBusy(false);
    }
  };

  return (
    <View style={{ gap: 14, padding: 16, marginBottom: 12, borderRadius: 22, borderWidth: 1, borderColor: c.line }}>
      <Txt weight="extrabold" size={16}>
        {item ? `Editar ${item.name}` : 'Novo serviço'}
      </Txt>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        <Field label="Nome" value={name} onChangeText={setName} placeholder="Hospedagem" />
        <Field label="Preço (R$)" value={price} onChangeText={setPrice} placeholder="120" keyboardType="decimal-pad" />
      </View>
      <Field label="Descrição" value={description} onChangeText={setDescription} placeholder="O que está incluso" multiline />
      <Chips<ServiceCategory>
        label="Categoria"
        options={(Object.keys(CATEGORY) as ServiceCategory[]).map((v) => ({ value: v, label: CATEGORY[v].label }))}
        selected={[category]}
        onToggle={setCategory}
      />
      <Row style={{ justifyContent: 'flex-start' }}>
        <Switch value={active} onValueChange={setActive} trackColor={{ true: c.accent, false: c.line }} thumbColor={c.surface} />
        <Txt weight="bold" size={14} color="muted">
          {active ? 'Ativo (aparece para os clientes)' : 'Inativo (some do catálogo)'}
        </Txt>
      </Row>
      <Notice text={error} />
      <Row style={{ justifyContent: 'flex-end' }}>
        <Button label="Cancelar" variant="outline" onPress={onCancel} />
        <Button label={busy ? 'Salvando…' : 'Salvar'} disabled={busy} onPress={save} />
      </Row>
    </View>
  );
}
