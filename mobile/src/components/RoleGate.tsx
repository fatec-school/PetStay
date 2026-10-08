import { Redirect } from 'expo-router';
import { type ReactNode } from 'react';

import type { Role } from '../data/mock';
import { useStore } from '../store/AppStore';

export const HOME_BY_ROLE = { client: '/client', employee: '/employee', admin: '/admin' } as const;

// Área restrita: sem login vai para /login; com role diferente vai para a home da própria role.
export function RoleGate({ role, children }: { role: Role; children: ReactNode }) {
  const { user } = useStore();
  if (!user) return <Redirect href="/login" />;
  if (user.role !== role) return <Redirect href={HOME_BY_ROLE[user.role]} />;
  return children;
}
