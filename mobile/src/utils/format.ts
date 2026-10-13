// Datas trafegam como "AAAA-MM-DD" (LocalDate do backend). Tudo aqui usa o fuso local, sem passar por UTC.

export const WEEKDAYS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

export const MONTHS = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
];

const pad = (n: number) => String(n).padStart(2, '0');

export const toIso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const fromIso = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const todayIso = () => toIso(new Date());

export const addDays = (iso: string, days: number) => {
  const d = fromIso(iso);
  d.setDate(d.getDate() + days);
  return toIso(d);
};

export const daysBetween = (start: string, end: string) =>
  Math.round((fromIso(end).getTime() - fromIso(start).getTime()) / 86_400_000) + 1;

// "13/10"
export const shortDate = (iso: string) => {
  const [, m, d] = iso.split('-');
  return `${d}/${m}`;
};

// "Terça, 13 de outubro"
export const longDate = (iso: string) => {
  const d = fromIso(iso);
  return `${WEEKDAYS[d.getDay()]}, ${d.getDate()} de ${MONTHS[d.getMonth()]}`;
};

// "13/10" ou "13 a 15/10"
export const period = (start: string, end: string) => {
  if (start === end) return shortDate(start);
  const [, sm, sd] = start.split('-');
  return sm === end.split('-')[1] ? `${sd} a ${shortDate(end)}` : `${shortDate(start)} a ${shortDate(end)}`;
};

export const money = (v: number) =>
  `R$ ${v.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`.replace(/,00$/, '');

export const relativeTime = (instant: string) => {
  const minutes = Math.round((Date.now() - new Date(instant).getTime()) / 60_000);
  if (minutes < 1) return 'agora';
  if (minutes < 60) return `há ${minutes} min`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `há ${hours} h`;
  const d = new Date(instant);
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}`;
};

export type Month = { year: number; month: number }; // month: 0-11

export const currentMonth = (): Month => {
  const d = new Date();
  return { year: d.getFullYear(), month: d.getMonth() };
};

export const shiftMonth = ({ year, month }: Month, delta: number): Month => {
  const d = new Date(year, month + delta, 1);
  return { year: d.getFullYear(), month: d.getMonth() };
};

export const monthRange = ({ year, month }: Month) => ({
  start: toIso(new Date(year, month, 1)),
  end: toIso(new Date(year, month + 1, 0)),
});
