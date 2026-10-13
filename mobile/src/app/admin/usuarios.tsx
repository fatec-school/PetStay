import { useState } from 'react';
import { View } from 'react-native';

import { api, errorMessage, type ApiRole, type UserResponse } from '../../api';
import { useResource } from '../../api/useResource';
import { AppHeader } from '../../components/AppHeader';
import { ROLE } from '../../components/status';
import { Button, Card, Chips, Divider, Empty, Field, Loading, Notice, Pill, Row, Screen, Title, Txt } from '../../components/ui';
import { toRole } from '../../store/AppStore';
import { useLayout } from '../../theme/layout';
import { useTheme } from '../../theme/ThemeProvider';

const ROLES: ApiRole[] = ['EMPLOYEE', 'ADMIN', 'CLIENT'];
const ROLE_OPTIONS = ROLES.map((r) => ({ value: r, label: ROLE[toRole(r)].label }));

// Usuários do Auth Service (GET/POST/PUT /users, restrito ao ADMIN).
export default function AdminUsers() {
  const { wide } = useLayout();
  const { data, error, loading, reload } = useResource(api.users.list);
  const [editing, setEditing] = useState<UserResponse | 'new' | null>(null);
  const order = { ADMIN: 0, EMPLOYEE: 1, CLIENT: 2 };
  const sorted = data ? [...data].sort((a, b) => order[a.role] - order[b.role] || a.name.localeCompare(b.name)) : null;

  const done = () => {
    setEditing(null);
    reload();
  };

  return (
    <Screen>
      <AppHeader title="Usuários" />
      <Card style={{ gap: 0 }}>
        <View style={wide ? { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 } : { gap: 12, marginBottom: 12 }}>
          <Title>Equipe e clientes</Title>
          {editing ? null : (
            <Button label="+ Cadastrar funcionário" variant="outline" size="sm" style={{ alignSelf: 'flex-start' }} onPress={() => setEditing('new')} />
          )}
        </View>
        {editing === 'new' ? <UserForm user={null} onDone={done} onCancel={() => setEditing(null)} /> : null}
        <Notice text={error} />
        {loading && !data ? <Loading /> : null}
        {sorted && sorted.length === 0 ? <Empty text="Nenhum usuário." /> : null}
        {sorted?.map((u) => {
          const role = ROLE[toRole(u.role)];
          if (editing !== 'new' && editing?.id === u.id) {
            return (
              <View key={u.id}>
                <Divider />
                <UserForm user={u} onDone={done} onCancel={() => setEditing(null)} />
              </View>
            );
          }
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
              <Pill label={role.label} tone={role.tone} style={{ alignSelf: 'center' }} />
              <Button label="Editar" variant="outline" size="xs" onPress={() => setEditing(u)} />
            </View>
          );
          return (
            <View key={u.id}>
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

// Cadastro (nome, e-mail, senha, perfil) ou edição (nome e perfil, como o PUT /users/{id} aceita).
function UserForm({ user, onDone, onCancel }: { user: UserResponse | null; onDone: () => void; onCancel: () => void }) {
  const { c } = useTheme();
  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<ApiRole>(user?.role ?? 'EMPLOYEE');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const save = async () => {
    setBusy(true);
    try {
      if (user) await api.users.update(user.id, { name: name.trim(), role });
      else await api.users.create({ name: name.trim(), email: email.trim().toLowerCase(), password, role });
      onDone();
    } catch (e) {
      setError(errorMessage(e));
      setBusy(false);
    }
  };

  return (
    <View style={{ gap: 14, padding: 16, marginVertical: 12, borderRadius: 22, borderWidth: 1, borderColor: c.line }}>
      <Txt weight="extrabold" size={16}>
        {user ? `Editar ${user.email}` : 'Novo usuário'}
      </Txt>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        <Field label="Nome" value={name} onChangeText={setName} placeholder="Júlia Lima" />
        {user ? null : (
          <>
            <Field label="E-mail" value={email} onChangeText={setEmail} placeholder="equipe@petstay.com" keyboardType="email-address" autoCapitalize="none" />
            <Field label="Senha inicial" value={password} onChangeText={setPassword} placeholder="mínimo 6 caracteres" secureTextEntry />
          </>
        )}
      </View>
      <Chips<ApiRole> label="Perfil" options={ROLE_OPTIONS} selected={[role]} onToggle={setRole} />
      <Notice text={error} />
      <Row style={{ justifyContent: 'flex-end' }}>
        <Button label="Cancelar" variant="outline" onPress={onCancel} />
        <Button label={busy ? 'Salvando…' : 'Salvar'} disabled={busy} onPress={save} />
      </Row>
    </View>
  );
}
