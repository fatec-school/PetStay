import { Redirect } from 'expo-router';
import { type ReactNode } from 'react';

import { useStore, type Role } from '../store/AppStore';

export const HOME_BY_ROLE = { client: '/client', employee: '/employee', admin: '/admin' } as const;

// Área restrita: sem login vai para /login; com role diferente vai para a home da própria role.
export function RoleGate({ role, children }: { role: Role; children: ReactNode }) {
  const { ready, user } = useStore();
  // Enquanto a sessão salva é validada, não redireciona (evita cair no login ao recarregar a página).
  if (!ready) return null;
  if (!user) return <Redirect href="/login" />;
  if (user.role !== role) return <Redirect href={HOME_BY_ROLE[user.role]} />;
  return children;
}
