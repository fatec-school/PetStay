import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { AGENDA, BOOKED, USERS, type AgendaItem, type BookingStatus, type User } from '../data/mock';

// Estado local que simula o backend. Cada ação aqui corresponde a uma chamada futura ao Gateway:
// login -> Auth Service, reserve -> Booking Service (+ eventos RabbitMQ), agenda -> Booking Service, etc.

export type SimStatus = 'idle' | 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'FULL';

export type Sim = { status: SimStatus; stage: number; day: number | null };

export type MyBooking = { id: number; day: number; status: BookingStatus };

type LoginResult = { ok: true; user: User } | { ok: false; error: string };

type Store = {
  user: User | null;
  login: (email: string, password: string) => LoginResult;
  logout: () => void;

  cap: number;
  setCap: (fn: (cap: number) => number) => void;
  booked: (day: number) => number;
  remaining: (day: number) => number;

  day: number;
  setDay: (day: number) => void;
  sim: Sim;
  mine: MyBooking[];
  simulateRejection: boolean;
  setSimulateRejection: (v: boolean) => void;
  reserve: () => void;

  agenda: AgendaItem[];
  advanceAgenda: (index: number) => void;
  doneSvcs: Record<string, boolean>;
  toggleSvc: (key: string) => void;
};

const StoreContext = createContext<Store | null>(null);

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [cap, setCapState] = useState(40);
  const [taken, setTaken] = useState<Record<number, number>>({});
  const [day, setDay] = useState(23);
  const [sim, setSim] = useState<Sim>({ status: 'idle', stage: 0, day: null });
  const [mine, setMine] = useState<MyBooking[]>([]);
  const [simulateRejection, setSimulateRejection] = useState(false);
  const [agenda, setAgenda] = useState<AgendaItem[]>(AGENDA);
  const [doneSvcs, setDoneSvcs] = useState<Record<string, boolean>>({ '1-Banho': true });
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const booked = useCallback((d: number) => Math.min(cap, BOOKED[d - 1] + (taken[d] ?? 0)), [cap, taken]);
  const remaining = useCallback((d: number) => Math.max(0, cap - BOOKED[d - 1] - (taken[d] ?? 0)), [cap, taken]);

  const login = useCallback((email: string, password: string): LoginResult => {
    const e = email.trim().toLowerCase();
    if (!e || !password) return { ok: false, error: 'Informe e-mail e senha.' };
    const u = USERS.find((x) => x.email === e);
    if (!u) return { ok: false, error: 'E-mail ou senha incorretos.' };
    setUser(u);
    return { ok: true, user: u };
  }, []);

  const logout = useCallback(() => setUser(null), []);

  const setCap = useCallback((fn: (c: number) => number) => setCapState((c) => Math.min(80, Math.max(20, fn(c)))), []);

  const reserve = useCallback(() => {
    if (sim.status === 'PENDING') return;
    const d = day;
    if (remaining(d) <= 0) {
      setSim({ status: 'FULL', stage: 1, day: d });
      return;
    }
    const id = Date.now();
    const reject = simulateRejection;
    const updMine = (status: BookingStatus) => setMine((m) => m.map((x) => (x.id === id ? { ...x, status } : x)));

    // 1. Booking Service: vaga garantida na transação, resposta imediata ao app (PENDING).
    setTaken((t) => ({ ...t, [d]: (t[d] ?? 0) + 1 }));
    setMine((m) => [{ id, day: d, status: 'PENDING' }, ...m]);
    setSim({ status: 'PENDING', stage: 1, day: d });

    timers.current.forEach(clearTimeout);
    timers.current = [
      // 2. Payment Service consome BookingCreatedEvent.
      setTimeout(() => setSim((s) => ({ ...s, stage: 3 })), 1500),
      // 3. Booking Service consome PaymentApproved/RejectedEvent (compensação libera a vaga).
      setTimeout(() => {
        if (reject) setTaken((t) => ({ ...t, [d]: (t[d] ?? 1) - 1 }));
        updMine(reject ? 'CANCELLED' : 'CONFIRMED');
        setSim((s) => ({ ...s, stage: 4, status: reject ? 'CANCELLED' : 'CONFIRMED' }));
      }, 3000),
      // 4. Notification Service avisa o cliente.
      setTimeout(() => setSim((s) => ({ ...s, stage: 5 })), 4000),
    ];
  }, [day, remaining, sim.status, simulateRejection]);

  const advanceAgenda = useCallback(
    (i: number) =>
      setAgenda((a) => a.map((x, j) => (j === i ? { ...x, st: Math.min(2, x.st + 1) as AgendaItem['st'] } : x))),
    [],
  );

  const toggleSvc = useCallback((key: string) => setDoneSvcs((d) => ({ ...d, [key]: !d[key] })), []);

  const value = useMemo<Store>(
    () => ({
      user,
      login,
      logout,
      cap,
      setCap,
      booked,
      remaining,
      day,
      setDay,
      sim,
      mine,
      simulateRejection,
      setSimulateRejection,
      reserve,
      agenda,
      advanceAgenda,
      doneSvcs,
      toggleSvc,
    }),
    [user, login, logout, cap, setCap, booked, remaining, day, sim, mine, simulateRejection, reserve, agenda, advanceAgenda, doneSvcs, toggleSvc],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore precisa estar dentro de <AppStoreProvider>');
  return ctx;
}
