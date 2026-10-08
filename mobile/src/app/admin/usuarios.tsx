import { View } from 'react-native';

import { AppHeader } from '../../components/AppHeader';
import { ROLE } from '../../components/status';
import { Button, Card, Divider, Pill, Row, Screen, Title, Txt } from '../../components/ui';
import { USERS } from '../../data/mock';
import { useLayout } from '../../theme/layout';

export default function AdminUsers() {
  const { wide } = useLayout();
  return (
    <Screen>
      <AppHeader title="Usuários" />
      <Card style={{ gap: 0 }}>
        <View style={wide ? { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 } : { gap: 12, marginBottom: 12 }}>
          <Title>Equipe e clientes</Title>
          <Button label="+ Convidar funcionário" variant="outline" size="sm" style={{ alignSelf: 'flex-start' }} />
        </View>
        {USERS.map((u) => {
          const who = (
            <View style={{ flex: 1, gap: 2 }}>
              <Txt weight="extrabold">{u.name}</Txt>
              <Txt size={14} color="muted">
                {u.email}
              </Txt>
            </View>
          );
          const actions = (
            <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
              <Pill label={ROLE[u.role].label} tone={ROLE[u.role].tone} style={{ alignSelf: 'center' }} />
              <Button label="Editar" variant="outline" size="xs" />
            </View>
          );
          return (
            <View key={u.email}>
              <Divider />
              {wide ? (
                <Row style={{ paddingVertical: 14 }}>
                  {who}
                  {actions}
                </Row>
              ) : (
                <View style={{ paddingVertical: 14, gap: 10 }}>
                  {who}
                  {actions}
                </View>
              )}
            </View>
          );
        })}
      </Card>
    </Screen>
  );
}
