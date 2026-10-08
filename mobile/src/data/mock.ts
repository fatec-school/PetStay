// Dados de demonstração. Serão substituídos pelas respostas dos microsserviços via Gateway.

export type Role = 'client' | 'employee' | 'admin';

export type User = { name: string; email: string; role: Role };

export type BookingStatus = 'PENDING' | 'CONFIRMED' | 'CANCELLED';

// Pets já reservados em cada dia de dezembro (índice 0 = dia 1).
export const BOOKED = [
  18, 22, 25, 20, 31, 36, 34, 19, 21, 24, 27, 33, 38, 37, 22, 26, 28, 32, 39, 40, 40, 39, 38, 40, 40, 35, 30,
  34, 38, 40, 40,
];

export const WEEKDAYS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

// 1º de dezembro de 2026 cai numa terça-feira.
export const FIRST_WEEKDAY = 2;

export const TODAY_LABEL = 'Quarta, 23 de dezembro';

export const SERVICES = [
  { kind: 'Estadia', name: 'Hospedagem', desc: 'Pernoite com passeios, brincadeiras e acompanhamento da equipe.', price: 'R$ 120 / diária' },
  { kind: 'Estadia', name: 'Creche', desc: 'Das 7h às 19h, com socialização em grupos por porte.', price: 'R$ 85 / dia' },
  { kind: 'Adicional', name: 'Banho', desc: 'Shampoo neutro e secagem, pronto para a retirada.', price: 'R$ 60' },
  { kind: 'Adicional', name: 'Tosa', desc: 'Higiênica ou completa, conforme a raça.', price: 'R$ 80' },
  { kind: 'Adicional', name: 'Passeio', desc: '30 minutos ao ar livre, individual.', price: 'R$ 35' },
];

export const HOW_STEPS = [
  { num: '1', name: 'Escolha a data', desc: 'Veja no calendário quantas vagas restam em cada dia.' },
  { num: '2', name: 'Monte a estadia', desc: 'Hospedagem ou creche, com banho, tosa e passeio se quiser.' },
  { num: '3', name: 'Pague pelo app', desc: 'Sua vaga fica separada enquanto o pagamento é aprovado.' },
  { num: '4', name: 'Acompanhe e busque', desc: 'Receba avisos da equipe e quando o pet estiver pronto.' },
];

export const PETS = [
  { name: 'Thor', sp: 'Cão · Golden Retriever', porte: 'Grande', vac: 'Vacinas em dia', obs: 'Alergia a frango' },
  { name: 'Luna', sp: 'Gata · SRD', porte: 'Pequeno', vac: 'V4 vence em jan/27', obs: 'Tímida com outros gatos' },
  { name: 'Paçoca', sp: 'Cão · Shih-tzu', porte: 'Pequeno', vac: 'Vacinas em dia', obs: 'Remédio às 8h' },
];

export const FIXED_BOOKINGS: { title: string; sub: string; status: BookingStatus }[] = [
  { title: 'Thor · Hospedagem', sub: '18 a 20/12 · Banho', status: 'CONFIRMED' },
  { title: 'Luna · Creche', sub: '05/12', status: 'CONFIRMED' },
  { title: 'Paçoca · Hospedagem', sub: '31/12 · Passeio', status: 'CANCELLED' },
];

export const USERS: User[] = [
  { name: 'Marina Souza', email: 'marina@email.com', role: 'client' },
  { name: 'Rafael Torres', email: 'rafael@email.com', role: 'client' },
  { name: 'Júlia Lima', email: 'equipe@petstay.com', role: 'employee' },
  { name: 'Diego Alves', email: 'diego@petstay.com', role: 'employee' },
  { name: 'Paula Reis', email: 'admin@petstay.com', role: 'admin' },
];

export const DEMO_ACCOUNTS = [
  { label: 'Cliente', email: 'marina@email.com' },
  { label: 'Funcionário', email: 'equipe@petstay.com' },
  { label: 'Admin', email: 'admin@petstay.com' },
];

export type AgendaItem = { pet: string; dono: string; tipo: string; st: 0 | 1 | 2; svcs: string[] };

export const AGENDA: AgendaItem[] = [
  { pet: 'Thor', dono: 'Marina S.', tipo: 'Hospedagem até 28/12', st: 0, svcs: ['Passeio'] },
  { pet: 'Bidu', dono: 'Rafael T.', tipo: 'Creche', st: 1, svcs: ['Banho'] },
  { pet: 'Mel', dono: 'Ana P.', tipo: 'Creche', st: 0, svcs: ['Banho', 'Tosa'] },
  { pet: 'Luna', dono: 'Marina S.', tipo: 'Hospedagem até 26/12', st: 1, svcs: [] },
  { pet: 'Frida', dono: 'Carlos M.', tipo: 'Creche', st: 2, svcs: ['Passeio'] },
];
