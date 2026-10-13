import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { HOME_BY_ROLE } from '../components/RoleGate';
import { Button, Logo, Stripes, Title, Txt } from '../components/ui';
import { useStore } from '../store/AppStore';
import { fonts, radius } from '../theme/colors';
import { useLayout } from '../theme/layout';
import { useTheme } from '../theme/ThemeProvider';

export default function Login() {
  const { c } = useTheme();
  const { wide } = useLayout();
  const { login, register } = useStore();
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [focused, setFocused] = useState<'name' | 'email' | 'password' | null>(null);

  const onSubmit = async () => {
    if (busy) return;
    if (creating && !name.trim()) {
      setError('Informe seu nome.');
      return;
    }
    setBusy(true);
    const res = creating ? await register(name, email, password) : await login(email, password);
    setBusy(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setPassword('');
    router.replace(HOME_BY_ROLE[res.user.role]);
  };

  const switchMode = () => {
    setCreating((v) => !v);
    setError('');
  };

  const input = (field: 'name' | 'email' | 'password') => ({
    height: 52,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: focused === field ? c.accent : c.line,
    backgroundColor: c.surface,
    color: c.ink,
    paddingHorizontal: 16,
    fontFamily: fonts.semibold,
    fontSize: 16,
  });

  const panel = (
    <Stripes style={wide ? { flex: 1, borderRadius: 36 } : { height: 260, borderRadius: 36 }}>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel="Voltar para a página inicial"
        onPress={() => router.navigate('/')}
        style={{
          position: 'absolute',
          top: 28,
          left: 28,
          backgroundColor: c.surface,
          borderRadius: radius.pill,
          paddingVertical: 6,
          paddingLeft: 6,
          paddingRight: 16,
        }}
      >
        <Logo size={30} nameSize={18} />
      </Pressable>
      <View style={{ backgroundColor: c.surface, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6 }}>
        <Txt weight="mono" size={13} color="muted">
          foto: pet sendo recebido na recepção
        </Txt>
      </View>
    </Stripes>
  );

  const form = (
    <View style={{ gap: 22, width: '100%', maxWidth: 400 }}>
      <View style={{ gap: 8 }}>
        <Title size={wide ? 42 : 38}>{creating ? 'Criar conta' : 'Entrar'}</Title>
        <Txt size={17} color="muted">
          {creating ? 'Cadastre-se para reservar a estadia do seu pet.' : 'Acompanhe suas reservas e os cuidados com o seu pet.'}
        </Txt>
      </View>

      {creating ? (
        <View style={{ gap: 8 }}>
          <Txt weight="extrabold" size={14}>
            Nome
          </Txt>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Seu nome"
            placeholderTextColor={c.muted}
            autoComplete="name"
            onFocus={() => setFocused('name')}
            onBlur={() => setFocused(null)}
            style={input('name')}
          />
        </View>
      ) : null}

      <View style={{ gap: 8 }}>
        <Txt weight="extrabold" size={14}>
          E-mail
        </Txt>
        <TextInput
          value={email}
          onChangeText={setEmail}
          placeholder="voce@email.com"
          placeholderTextColor={c.muted}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          onFocus={() => setFocused('email')}
          onBlur={() => setFocused(null)}
          style={input('email')}
        />
      </View>

      <View style={{ gap: 8 }}>
        <Txt weight="extrabold" size={14}>
          Senha{creating ? ' (mínimo 6 caracteres)' : ''}
        </Txt>
        <TextInput
          value={password}
          onChangeText={setPassword}
          placeholder="••••••••"
          placeholderTextColor={c.muted}
          secureTextEntry
          autoComplete={creating ? 'new-password' : 'password'}
          onFocus={() => setFocused('password')}
          onBlur={() => setFocused(null)}
          onSubmitEditing={onSubmit}
          style={input('password')}
        />
      </View>

      {error ? (
        <View style={{ backgroundColor: c.redSoft, borderRadius: radius.sm, padding: 14 }}>
          <Txt weight="bold" size={14} color="redInk">
            {error}
          </Txt>
        </View>
      ) : null}

      <Button label={busy ? 'Aguarde…' : creating ? 'Criar conta' : 'Entrar'} size="lg" disabled={busy} onPress={onSubmit} />

      <Txt weight="semibold" size={15} color="muted" style={{ textAlign: 'center' }}>
        {creating ? 'Já tem conta? ' : 'Novo por aqui? '}
        <Txt weight="extrabold" size={15} color="accent" accessibilityRole="link" onPress={switchMode}>
          {creating ? 'Entrar' : 'Criar conta'}
        </Txt>
      </Txt>

      <View style={{ borderTopWidth: 1, borderTopColor: c.line, paddingTop: 18, gap: 10 }}>
        <Txt weight="extrabold" size={13} color="muted">
          Administrador padrão (criado pelo Auth Service); a equipe é cadastrada por ele
        </Txt>
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          {[{ label: 'Preencher admin', email: 'admin@petstay.com' }].map((d) => (
            <Pressable
              key={d.email}
              accessibilityRole="button"
              onPress={() => {
                setCreating(false);
                setEmail(d.email);
                setPassword('petstay123');
                setError('');
              }}
              style={({ pressed }) => ({
                height: 36,
                paddingHorizontal: 14,
                borderRadius: radius.pill,
                borderWidth: 1.5,
                borderColor: c.line,
                justifyContent: 'center',
                backgroundColor: pressed ? c.surface2 : 'transparent',
              })}
            >
              <Txt weight="bold" size={13}>
                {d.label}
              </Txt>
            </Pressable>
          ))}
        </View>
      </View>
    </View>
  );

  if (wide) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: c.bg, flexDirection: 'row' }}>
        <View style={{ flex: 1, padding: 32 }}>{panel}</View>
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ flexGrow: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 64, paddingHorizontal: 40 }}
          keyboardShouldPersistTaps="handled"
        >
          {form}
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: 16, gap: 28, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
          {panel}
          <View style={{ paddingHorizontal: 4 }}>{form}</View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
