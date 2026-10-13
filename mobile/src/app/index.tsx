import { router, useLocalSearchParams } from 'expo-router';
import { useRef } from 'react';
import { Pressable, ScrollView, View, type LayoutChangeEvent, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemeToggle } from '../components/AppHeader';
import { BookingTracker } from '../components/BookingTracker';
import { DayPanel, RejectionToggle } from '../components/DayPanel';
import { HowStepCards, SectionTitle, ServiceCards } from '../components/InfoCards';
import { HOME_BY_ROLE } from '../components/RoleGate';
import { vagas } from '../components/status';
import { Button, Card, Logo, Pill, Progress, Row, Stripes, Title, Txt } from '../components/ui';
import { VacancyCalendar } from '../components/VacancyCalendar';
import { useStore } from '../store/AppStore';
import { radius } from '../theme/colors';
import { clamp, useLayout } from '../theme/layout';
import { useTheme } from '../theme/ThemeProvider';
import { MONTHS, shortDate, todayIso } from '../utils/format';

type Section = 'servicos' | 'vagas' | 'fluxo';

const NAV: [Section, string][] = [
  ['servicos', 'Serviços'],
  ['vagas', 'Vagas'],
  ['fluxo', 'Como funciona'],
];

// Home pública (site do design): apresentação, serviços, vagas e fluxo da reserva.
export default function Home() {
  const { c } = useTheme();
  const { width, wide, gutter } = useLayout();
  const { month, availability } = useStore();
  const cap = availability[todayIso()]?.capacity;
  const { secao } = useLocalSearchParams<{ secao?: Section }>();

  const scroll = useRef<ScrollView>(null);
  const offsets = useRef<Partial<Record<Section, number>>>({});
  const pending = useRef<Section | undefined>(secao);

  const goTo = (s: Section) => scroll.current?.scrollTo({ y: Math.max(0, (offsets.current[s] ?? 0) - 8), animated: true });
  const track = (s: Section, e: LayoutChangeEvent) => {
    offsets.current[s] = e.nativeEvent.layout.y;
    // Chegou aqui por "Nova reserva" (/?secao=vagas): rola até a seção assim que ela é medida.
    if (pending.current === s) {
      pending.current = undefined;
      setTimeout(() => goTo(s), 50);
    }
  };

  // Container central de até 1200px, com as margens laterais do design.
  const box: StyleProp<ViewStyle> = { width: '100%', maxWidth: 1200, alignSelf: 'center', paddingHorizontal: gutter };
  const sectionPad = wide ? clamp(48, width * 0.06, 80) : 40;
  const column = (Math.min(width, 1200) - gutter * 2 - 48) / 3;

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: c.bg }}>
      <View style={{ backgroundColor: c.bg, borderBottomWidth: 1, borderBottomColor: c.line }}>
        {wide ? (
          <View style={[box, { flexDirection: 'row', alignItems: 'center', gap: 20, paddingVertical: 14 }]}>
            <Logo />
            <View style={{ flex: 1, flexDirection: 'row', gap: 6 }}>
              {NAV.map(([key, label]) => (
                <NavLink key={key} label={label} onPress={() => goTo(key)} />
              ))}
            </View>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <ThemeToggle />
              <AccountButton />
              <Button label="Reservar" onPress={() => goTo('vagas')} />
            </View>
          </View>
        ) : (
          <View style={{ paddingTop: 10, gap: 10 }}>
            <Row style={{ paddingHorizontal: 16 }}>
              <Logo />
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <ThemeToggle />
                <AccountButton />
              </View>
            </Row>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 10, paddingBottom: 10, gap: 4 }}>
              {NAV.map(([key, label]) => (
                <NavLink key={key} label={label} onPress={() => goTo(key)} />
              ))}
            </ScrollView>
          </View>
        )}
      </View>

      <ScrollView ref={scroll}>
        <Hero box={box} onVagas={() => goTo('vagas')} onFluxo={() => goTo('fluxo')} />

        <View onLayout={(e) => track('servicos', e)} style={[box, { paddingVertical: sectionPad, gap: 16 }]}>
          <SectionTitle title="Serviços" sub="Hospedagem ou diária de creche, com adicionais contratados na mesma reserva." />
          <ServiceCards />
        </View>

        <View onLayout={(e) => track('vagas', e)} style={{ backgroundColor: c.surface2 }}>
          <View style={[box, { paddingVertical: sectionPad, gap: 16 }]}>
            <SectionTitle
              title={`Vagas de ${MONTHS[month.month]}`}
              sub={`${cap ? `Capacidade de ${cap} pets por dia. ` : ''}Feriados esgotam rápido: a vaga fica garantida assim que a reserva é criada.`}
              maxWidth={640}
            />
            <View style={{ flexDirection: wide ? 'row' : 'column', gap: wide ? 24 : 16, alignItems: wide ? 'flex-start' : 'stretch' }}>
              <Card style={wide ? { width: column * 2 + 24, padding: clamp(14, width * 0.025, 28) } : { padding: 14 }}>
                <VacancyCalendar />
              </Card>
              <View style={wide ? { width: column, gap: 12 } : { gap: 12 }}>
                <DayPanel onReserve={() => setTimeout(() => goTo('fluxo'), 50)} />
                <RejectionToggle />
              </View>
            </View>
          </View>
        </View>

        <View onLayout={(e) => track('fluxo', e)} style={[box, { paddingVertical: sectionPad, gap: wide ? 24 : 16 }]}>
          <SectionTitle
            title="Como funciona"
            sub="Reserve em poucos minutos pelo app ou pelo site. A gente avisa você em cada etapa."
            maxWidth={620}
          />
          {/* No celular os passos ficam empilhados, então o acompanhamento vem antes deles para ficar visível. */}
          {wide ? null : <BookingTracker />}
          <HowStepCards />
          {wide ? <BookingTracker /> : null}
        </View>

        <View
          style={[
            box,
            {
              paddingVertical: 40,
              gap: 16,
              flexDirection: wide ? 'row' : 'column',
              justifyContent: 'space-between',
              borderTopWidth: wide ? 0 : 1,
              borderTopColor: c.line,
            },
          ]}
        >
          <Txt weight="semibold" size={14} color="muted">
            © 2026 PetStay · Hotel e creche para pets
          </Txt>
          <Txt weight="semibold" size={14} color="muted">
            Disponível no app para iOS e Android
          </Txt>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function NavLink({ label, onPress }: { label: string; onPress: () => void }) {
  const { c } = useTheme();
  return (
    <Pressable
      accessibilityRole="link"
      onPress={onPress}
      style={({ pressed }) => ({
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: radius.pill,
        backgroundColor: pressed ? c.surface2 : 'transparent',
      })}
    >
      <Txt weight="bold" size={15} color="muted">
        {label}
      </Txt>
    </Pressable>
  );
}

function AccountButton() {
  const { user } = useStore();
  return user ? (
    <Button label="Minha área" variant="outline" onPress={() => router.navigate(HOME_BY_ROLE[user.role])} />
  ) : (
    <Button label="Entrar" variant="outline" onPress={() => router.navigate('/login')} />
  );
}

function Hero({ box, onVagas, onFluxo }: { box: StyleProp<ViewStyle>; onVagas: () => void; onFluxo: () => void }) {
  const { c } = useTheme();
  const { width, wide } = useLayout();
  const { day, availability } = useStore();
  const info = availability[day];
  const h1 = wide ? clamp(40, width * 0.06, 68) : 44;

  return (
    <View
      style={[
        box,
        wide
          ? { flexDirection: 'row', alignItems: 'center', gap: clamp(32, width * 0.05, 64), paddingVertical: clamp(40, width * 0.07, 88) }
          : { paddingTop: 32, paddingBottom: 16, gap: 32 },
      ]}
    >
      <View style={{ gap: 24, flex: wide ? 1 : undefined }}>
        <Pill label="Hotel e creche para cães e gatos" size={14} />
        {/* Largura limitada para imitar o text-wrap: balance do design ("para / o seu pet ficar"). */}
        <Title size={h1} style={{ lineHeight: h1 * 1.04, letterSpacing: -h1 * 0.02, maxWidth: wide ? h1 * 6.9 : undefined }}>
          Um lugar quentinho para o seu pet ficar.
        </Title>
        <Txt size={wide ? 20 : 18} color="muted" style={{ lineHeight: wide ? 31 : 28, maxWidth: 520 }}>
          Hospedagem, creche e cuidados diários. Reserve pelo app, acompanhe cada etapa e receba um aviso quando for hora de buscar.
        </Txt>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
          <Button label="Ver vagas disponíveis" size="lg" onPress={onVagas} />
          <Button label="Como funciona" size="lg" variant="outline" onPress={onFluxo} />
        </View>
      </View>

      <View style={{ flex: wide ? 1 : undefined, marginBottom: wide ? 0 : 40 }}>
        <Stripes label="foto: cão e gato no espaço do hotel" style={{ aspectRatio: 5 / 4, borderRadius: 36 }} />
        <View
          style={{
            position: 'absolute',
            left: wide ? -8 : -4,
            bottom: wide ? -24 : -40,
            minWidth: 230,
            backgroundColor: c.surface,
            borderWidth: 1,
            borderColor: c.line,
            borderRadius: 24,
            paddingVertical: 16,
            paddingHorizontal: 20,
            gap: 10,
            shadowColor: c.shadow,
            shadowOpacity: 0.25,
            shadowRadius: 18,
            shadowOffset: { width: 0, height: 12 },
            elevation: 6,
          }}
        >
          <Row style={{ gap: 16 }}>
            <Txt weight="bold" size={14} color="muted">
              Vagas em {shortDate(day)}
            </Txt>
            <Txt weight="bold" size={14} color="muted">
              {info ? `${info.booked}/${info.capacity}` : '–'}
            </Txt>
          </Row>
          <Title size={26}>{info ? vagas(info.remaining) : 'Carregando…'}</Title>
          <Progress pct={info?.capacity ? info.booked / info.capacity : 0} />
        </View>
      </View>
    </View>
  );
}
