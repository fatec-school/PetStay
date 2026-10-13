import { Tabs } from 'expo-router';

import type { Role } from '../store/AppStore';
import { useLayout } from '../theme/layout';
import { RoleGate } from './RoleGate';
import { RoleNav } from './RoleNav';

// Área de uma role: rota protegida + navegação (menu lateral no computador, abas no celular).
export function RoleTabs({ role, screens }: { role: Role; screens: [name: string, title: string][] }) {
  const { wide } = useLayout();
  return (
    <RoleGate role={role}>
      <Tabs
        tabBar={(props) => <RoleNav {...props} />}
        screenOptions={{ headerShown: false, tabBarPosition: wide ? 'left' : 'bottom' }}
      >
        {screens.map(([name, title]) => (
          <Tabs.Screen key={name} name={name} options={{ title }} />
        ))}
      </Tabs>
    </RoleGate>
  );
}
