import type { BookingStatus, CancellationReason, PetSize, ServiceCategory, Species, StayStage } from '../api';
import type { Role } from '../store/AppStore';
import type { Tone } from './ui';

export const STATUS: Record<BookingStatus, { label: string; tone: Tone }> = {
  PENDING: { label: 'Pendente', tone: 'amber' },
  CONFIRMED: { label: 'Confirmada', tone: 'green' },
  CANCELLED: { label: 'Cancelada', tone: 'red' },
};

export const STAGE: Record<StayStage, { label: string; tone: Tone; action: string }> = {
  WAITING: { label: 'Aguardando', tone: 'amber', action: 'Check-in' },
  CHECKED_IN: { label: 'Hospedado', tone: 'green', action: 'Check-out' },
  CHECKED_OUT: { label: 'Retirado', tone: 'neutral', action: 'Concluído' },
};

export const CANCELLATION: Record<CancellationReason, string> = {
  PAYMENT_REJECTED: 'pagamento recusado',
  CANCELLED_BY_CLIENT: 'cancelada por você',
  CANCELLED_BY_ADMIN: 'cancelada pelo hotel',
};

export const ROLE: Record<Role, { label: string; tone: Tone }> = {
  client: { label: 'Cliente', tone: 'soft' },
  employee: { label: 'Funcionário', tone: 'amber' },
  admin: { label: 'Administrador', tone: 'green' },
};

export const CATEGORY: Record<ServiceCategory, { label: string; kind: string; unit: string }> = {
  BOARDING: { label: 'Hospedagem', kind: 'Estadia', unit: ' / diária' },
  DAYCARE: { label: 'Creche', kind: 'Estadia', unit: ' / dia' },
  ADDON: { label: 'Adicional', kind: 'Adicional', unit: '' },
};

export const SPECIES: Record<Species, string> = { DOG: 'Cão', CAT: 'Gato' };

export const SIZE: Record<PetSize, string> = { SMALL: 'Pequeno', MEDIUM: 'Médio', LARGE: 'Grande' };

export const vagas = (n: number) => (n === 0 ? 'Esgotado' : `${n} vaga${n > 1 ? 's' : ''} livre${n > 1 ? 's' : ''}`);
