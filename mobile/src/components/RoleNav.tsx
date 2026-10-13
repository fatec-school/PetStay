import { router } from 'expo-router';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Pressable, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useStore } from '../store/AppStore';
import { radius } from '../theme/colors';
import { useLayout } from '../theme/layout';
import { useTheme } from '../theme/ThemeProvider';
import { ROLE } from './status';
import { Button, Logo, Txt } from './ui';

type NavItem = { key: string; label: string; focused: boolean; onPress: () => void };

function items({ state, descriptors, navigation }: BottomTabBarProps): NavItem[] {
  return state.routes.map((route, index) => {
    const focused = state.index === index;
    const { options } = descriptors[route.key];
    return {
      key: route.key,
      label: options.title ?? route.name,
      focused,
      onPress: () => {
        const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
        if (!focused && !event.defaultPrevented) navigation.navigate(route.name, route.params);
      },
    };
  });
}

export function logoutAndLeave(logout: () => void) {
  logout();
  router.replace('/login');
}

// Menu lateral do painel no computador; barra de pílulas embaixo no celular.
export function RoleNav(props: BottomTabBarProps) {
  const { wide } = useLayout();
  return wide ? <Sidebar {...props} /> : <PillBar {...props} />;
}

function Sidebar(props: BottomTabBarProps) {
  const { c } = useTheme();
  const { user, logout } = useStore();
  if (!user) return null;

  return (
    <SafeAreaView
      edges={['top', 'bottom', 'left']}
      style={{ width: 262, backgroundColor: c.surface, borderRightWidth: 1, borderRightColor: c.line }}
    >
      <View style={{ flex: 1, padding: 20, gap: 20 }}>
        <Logo />
        <View style={{ gap: 4 }}>
          {items(props).map((it) => (
            <Pressable
              key={it.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: it.focused }}
              onPress={it.onPress}
              style={{
                height: 44,
                paddingHorizontal: 14,
                borderRadius: radius.sm,
                justifyContent: 'center',
                backgroundColor: it.focused ? c.soft : 'transparent',
              }}
            >
              <Txt weight="extrabold" size={15} style={{ color: it.focused ? c.softInk : c.muted }} numberOfLines={1}>
                {it.label}
              </Txt>
            </Pressable>
          ))}
        </View>
        <View style={{ marginTop: 'auto', flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 18, backgroundColor: c.bg }}>
          <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: c.soft, alignItems: 'center', justifyContent: 'center' }}>
            <Txt weight="display" size={16} color="softInk">
              {user.name[0]}
            </Txt>
          </View>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Txt weight="extrabold" size={15} numberOfLines={1}>
              {user.name}
            </Txt>
            <Txt size={13} color="muted" numberOfLines={1}>
              {ROLE[user.role].label}
            </Txt>
          </View>
          <Button label="Sair" variant="outline" size="xs" onPress={() => logoutAndLeave(logout)} />
        </View>
      </View>
    </SafeAreaView>
  );
}

function PillBar(props: BottomTabBarProps) {
  const { c } = useTheme();
  const list = items(props);
  if (list.length < 2) return null;

  return (
    <View
      style={{
        flexDirection: 'row',
        gap: 6,
        paddingHorizontal: 12,
        paddingTop: 10,
        paddingBottom: Math.max(props.insets.bottom, 12),
        backgroundColor: c.surface,
        borderTopWidth: 1,
        borderTopColor: c.line,
      }}
    >
      {list.map((it) => (
        <Pressable
          key={it.key}
          accessibilityRole="tab"
          accessibilityState={{ selected: it.focused }}
          onPress={it.onPress}
          style={{
            flex: 1,
            height: 44,
            borderRadius: radius.sm,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: it.focused ? c.soft : 'transparent',
          }}
        >
          <Txt weight="extrabold" size={15} style={{ color: it.focused ? c.softInk : c.muted }} numberOfLines={1}>
            {it.label}
          </Txt>
        </Pressable>
      ))}
    </View>
  );
}
