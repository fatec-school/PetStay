import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Platform } from 'react-native';

import {
  api,
  errorMessage,
  setToken,
  setUnauthorizedHandler,
  type ApiRole,
  type Booking,
  type BookingRequest,
  type CatalogItem,
  type DayAvailability,
  type SessionResponse,
  type UserResponse,
} from '../api';
import { currentMonth, monthRange, todayIso, toIso, type Month } from '../utils/format';

// Estado compartilhado do app: sessão (Auth Service), catálogo e vagas (Booking Service) e o
// acompanhamento da reserva recém-criada pelo fluxo assíncrono Booking -> Payment -> Booking -> Notification.

export type Role = 'client' | 'employee' | 'admin';

export type User = { id: string; name: string; email: string; role: Role };

export const toRole = (r: ApiRole) => r.toLowerCase() as Role;

const toUser = (u: UserResponse): User => ({ id: u.id, name: u.name, email: u.email, role: toRole(u.role) });

type AuthResult = { ok: true; user: User } | { ok: false; error: string };

export type Tracked = { booking: Booking; notified: boolean };

type NewBooking = Omit<BookingRequest, 'simulateRejection'>;

type Store = {
  ready: boolean;
  user: User | null;
  login: (email: string, password: string) => Promise<AuthResult>;
  register: (name: string, email: string, password: string) => Promise<AuthResult>;
  logout: () => void;

  services: CatalogItem[];
  servicesError: string;
  reloadServices: () => Promise<void>;

  month: Month;
  setMonth: (m: Month) => void;
  availability: Record<string, DayAvailability>;
  availabilityError: string;
  reloadAvailability: () => Promise<void>;
  day: string;
  setDay: (iso: string) => void;

  simulateRejection: boolean;
  setSimulateRejection: (v: boolean) => void;
  tracked: Tracked | null;
  reserve: (req: NewBooking) => Promise<{ ok: true } | { ok: false; error: string }>;
};

const StoreContext = createContext<Store | null>(null);

const SESSION_KEY = 'petstay.session';
const POLL_MS = 1500;

// No navegador a sessão sobrevive ao recarregar a página; no celular ela fica só em memória.
const storage = {
  read(): SessionResponse | null {
    if (Platform.OS !== 'web') return null;
    try {
      const raw = globalThis.localStorage?.getItem(SESSION_KEY);
      return raw ? (JSON.parse(raw) as SessionResponse) : null;
    } catch {
      return null;
    }
  },
  write(session: SessionResponse | null) {
    if (Platform.OS !== 'web') return;
    try {
      if (session) globalThis.localStorage?.setItem(SESSION_KEY, JSON.stringify(session));
      else globalThis.localStorage?.removeItem(SESSION_KEY);
    } catch {
      // Armazenamento indisponível (aba anônima, etc.): segue só com a sessão em memória.
    }
  },
};

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [saved] = useState(storage.read);
  const [ready, setReady] = useState(!saved);
  const [user, setUser] = useState<User | null>(null);

  const [services, setServices] = useState<CatalogItem[]>([]);
  const [servicesError, setServicesError] = useState('');

  const [month, setMonthState] = useState<Month>(currentMonth);
  const [availability, setAvailability] = useState<Record<string, DayAvailability>>({});
  const [availabilityError, setAvailabilityError] = useState('');
  const [day, setDay] = useState(todayIso);

  const [simulateRejection, setSimulateRejection] = useState(false);
  const [tracked, setTracked] = useState<Tracked | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const logout = useCallback(() => {
    setToken(null);
    storage.write(null);
    setUser(null);
    setTracked(null);
  }, []);

  const startSession = useCallback((session: SessionResponse) => {
    setToken(session.token);
    storage.write(session);
    const u = toUser(session.user);
    setUser(u);
    return u;
  }, []);

  // Restaura a sessão salva e confirma no Auth Service que o token ainda vale.
  useEffect(() => {
    setUnauthorizedHandler(logout);
    if (saved) {
      setToken(saved.token);
      api.auth
        .me()
        .then((me) => startSession({ token: saved.token, user: me }))
        .catch(logout)
        .finally(() => setReady(true));
    }
    return () => setUnauthorizedHandler(null);
  }, [saved, logout, startSession]);

  const authenticate = useCallback(
    async (call: () => Promise<SessionResponse>): Promise<AuthResult> => {
      try {
        return { ok: true, user: startSession(await call()) };
      } catch (e) {
        return { ok: false, error: errorMessage(e) };
      }
    },
    [startSession],
  );

  const login = useCallback(
    (email: string, password: string) => {
      if (!email.trim() || !password) return Promise.resolve<AuthResult>({ ok: false, error: 'Informe e-mail e senha.' });
      return authenticate(() => api.auth.login(email.trim().toLowerCase(), password));
    },
    [authenticate],
  );

  const register = useCallback(
    (name: string, email: string, password: string) =>
      authenticate(() => api.auth.register(name.trim(), email.trim().toLowerCase(), password)),
    [authenticate],
  );

  const reloadServices = useCallback(
    () =>
      api.services.list().then(
        (list) => {
          setServices(list);
          setServicesError('');
        },
        (e) => setServicesError(errorMessage(e)),
      ),
    [],
  );

  const reloadAvailability = useCallback(() => {
    const { start, end } = monthRange(month);
    return api.availability(start, end).then(
      (days) => {
        setAvailability((prev) => ({ ...prev, ...Object.fromEntries(days.map((d) => [d.date, d])) }));
        setAvailabilityError('');
      },
      (e) => setAvailabilityError(errorMessage(e)),
    );
  }, [month]);

  useEffect(() => {
    reloadServices();
  }, [reloadServices]);

  useEffect(() => {
    reloadAvailability();
  }, [reloadAvailability]);

  // Ao trocar de mês, seleciona o primeiro dia que ainda pode ser reservado.
  const setMonth = useCallback((m: Month) => {
    setMonthState(m);
    const first = toIso(new Date(m.year, m.month, 1));
    const today = todayIso();
    setDay(first < today ? today : first);
  }, []);

  const reserve = useCallback(
    async (req: NewBooking) => {
      try {
        const booking = await api.bookings.create({ ...req, simulateRejection });
        setTracked({ booking, notified: false });
        reloadAvailability();
        return { ok: true as const };
      } catch (e) {
        reloadAvailability();
        return { ok: false as const, error: errorMessage(e) };
      }
    },
    [simulateRejection, reloadAvailability],
  );

  // Enquanto a reserva estiver PENDING, consulta o Booking Service; depois espera o aviso do Notification Service.
  const trackedId = tracked?.booking.id;
  const trackedStatus = tracked?.booking.status;
  const trackedNotified = tracked?.notified;
  useEffect(() => {
    if (!trackedId || trackedNotified) return;
    let attempts = 0;
    const tick = async () => {
      attempts += 1;
      try {
        if (trackedStatus === 'PENDING') {
          const booking = await api.bookings.find(trackedId);
          if (booking.status !== 'PENDING') {
            setTracked((t) => (t && t.booking.id === trackedId ? { ...t, booking } : t));
            reloadAvailability();
            return;
          }
        } else {
          const notes = await api.notifications.list();
          if (notes.some((n) => n.bookingId === trackedId)) {
            setTracked((t) => (t && t.booking.id === trackedId ? { ...t, notified: true } : t));
            return;
          }
        }
      } catch {
        // Falha pontual de rede: tenta de novo no próximo ciclo.
      }
      if (attempts < 40) timer.current = setTimeout(tick, POLL_MS);
    };
    timer.current = setTimeout(tick, POLL_MS);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [trackedId, trackedStatus, trackedNotified, reloadAvailability]);

  const value = useMemo<Store>(
    () => ({
      ready,
      user,
      login,
      register,
      logout,
      services,
      servicesError,
      reloadServices,
      month,
      setMonth,
      availability,
      availabilityError,
      reloadAvailability,
      day,
      setDay,
      simulateRejection,
      setSimulateRejection,
      tracked,
      reserve,
    }),
    [
      ready,
      user,
      login,
      register,
      logout,
      services,
      servicesError,
      reloadServices,
      month,
      setMonth,
      availability,
      availabilityError,
      reloadAvailability,
      day,
      simulateRejection,
      tracked,
      reserve,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore precisa estar dentro de <AppStoreProvider>');
  return ctx;
}
