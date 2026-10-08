import type { Role } from '../data/mock';
import type { SimStatus } from '../store/AppStore';
import type { Tone } from './ui';

export const STATUS: Record<SimStatus | 'DONE', { label: string; tone: Tone }> = {
  idle: { label: '', tone: 'neutral' },
  PENDING: { label: 'Pendente', tone: 'amber' },
  CONFIRMED: { label: 'Confirmada', tone: 'green' },
  CANCELLED: { label: 'Cancelada', tone: 'red' },
  FULL: { label: 'Esgotado', tone: 'red' },
  DONE: { label: 'Retirado', tone: 'neutral' },
};

export const ROLE: Record<Role, { label: string; tone: Tone }> = {
  client: { label: 'Cliente', tone: 'soft' },
  employee: { label: 'Funcionário', tone: 'amber' },
  admin: { label: 'Administrador', tone: 'green' },
};

export const vagas = (n: number) => (n === 0 ? 'Esgotado' : `${n} vaga${n > 1 ? 's' : ''} livre${n > 1 ? 's' : ''}`);
