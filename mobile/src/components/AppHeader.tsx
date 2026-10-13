import { Pressable, View } from 'react-native';

import { useStore } from '../store/AppStore';
import { radius } from '../theme/colors';
import { useLayout } from '../theme/layout';
import { useTheme } from '../theme/ThemeProvider';
import { longDate, todayIso } from '../utils/format';
import { logoutAndLeave } from './RoleNav';
import { ROLE } from './status';
import { Button, Row, Title, Txt } from './ui';

export function ThemeToggle() {
  const { c, mode, toggle } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={toggle}
      style={{
        height: 40,
        paddingHorizontal: 14,
        borderRadius: radius.pill,
        borderWidth: 1,
        borderColor: c.line,
        backgroundColor: c.surface,
        justifyContent: 'center',
      }}
    >
      <Txt weight="bold" size={14}>
        {mode === 'light' ? 'Escuro' : 'Claro'}
      </Txt>
    </Pressable>
  );
}

type Action = { label: string; onPress: () => void };

export function AppHeader({ title, action }: { title: string; action?: Action }) {
  const { wide } = useLayout();
  const { user } = useStore();
  if (!user) return null;

  const heading = (
    <View style={{ flex: 1, gap: 2 }}>
      <Txt weight="bold" size={14} color="muted">
        {longDate(todayIso())}
      </Txt>
      <Title size={wide ? 34 : 30}>{title}</Title>
    </View>
  );

  if (wide) {
    return (
      <Row>
        {heading}
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <ThemeToggle />
          {action ? <Button label={action.label} onPress={action.onPress} /> : null}
        </View>
      </Row>
    );
  }

  return (
    <View style={{ gap: 16 }}>
      <MobileUserBar />
      <Row style={{ alignItems: 'flex-end' }}>
        {heading}
        {action ? <Button label={action.label} onPress={action.onPress} /> : null}
      </Row>
    </View>
  );
}

// No celular não há menu lateral, então o usuário e o "Sair" ficam no topo da tela.
function MobileUserBar() {
  const { c } = useTheme();
  const { user, logout } = useStore();
  if (!user) return null;

  return (
    <Row style={{ padding: 10, borderRadius: 20, backgroundColor: c.surface }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1, minWidth: 0 }}>
        <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: c.soft, alignItems: 'center', justifyContent: 'center' }}>
          <Txt weight="display" size={16} color="softInk">
            {user.name[0]}
          </Txt>
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Txt weight="extrabold" size={15} numberOfLines={1}>
            {user.name}
          </Txt>
          <Txt size={13} color="muted">
            {ROLE[user.role].label}
          </Txt>
        </View>
      </View>
      <ThemeToggle />
      <Button label="Sair" variant="outline" size="xs" onPress={() => logoutAndLeave(logout)} />
    </Row>
  );
}
