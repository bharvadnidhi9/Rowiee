import { useState } from 'react';
import { StyleSheet, Text, useColorScheme, View } from 'react-native';
import { router } from 'expo-router';
import { useMutation } from '@tanstack/react-query';

import { Card, ErrorView, PrimaryButton, TextField } from '@/components/ui';
import { colorsFor, palette } from '@/constants/theme';
import { api } from '@/services/api';
import { useAuth } from '@/store/auth';

/** Real registration/login. No provider keys or fake demo account. */
export default function OnboardingScreen() {
  const colors = colorsFor(useColorScheme());
  const signIn = useAuth((state) => state.signIn);
  const [mode, setMode] = useState<'register' | 'login'>('register');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [goals, setGoals] = useState('');

  const mutation = useMutation({
    mutationFn: async () => {
      if (mode === 'register') {
        return api.register({
          email,
          password,
          display_name: displayName || email.split('@')[0],
          learning_goals: goals.split(',').map((item) => item.trim()).filter(Boolean),
        });
      }
      return api.login(email, password);
    },
    onSuccess: async (result) => {
      await signIn(result.access_token);
      router.replace('/');
    },
  });

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.title, { color: colors.text }]}>Rowiee</Text>
      <Text style={[styles.subtitle, { color: colors.textMuted }]}>
        Your personal AI teacher. Set up your profile to begin.
      </Text>

      <Card>
        <View style={styles.toggle}>
          <PrimaryButton
            title="Create account"
            onPress={() => setMode('register')}
            disabled={mode === 'register'}
          />
          <PrimaryButton
            title="Sign in"
            onPress={() => setMode('login')}
            disabled={mode === 'login'}
          />
        </View>

        <TextField label="Email" value={email} onChangeText={setEmail} placeholder="you@example.com" />
        <TextField label="Password" value={password} onChangeText={setPassword} secure />
        {mode === 'register' ? (
          <>
            <TextField label="Display name" value={displayName} onChangeText={setDisplayName} />
            <TextField
              label="Learning goals (comma separated)"
              value={goals}
              onChangeText={setGoals}
              multiline
            />
          </>
        ) : null}

        <PrimaryButton
          title={mode === 'register' ? 'Create my profile' : 'Sign in'}
          onPress={() => mutation.mutate()}
          loading={mutation.isPending}
          disabled={!email || password.length < 8}
        />
        {mutation.isError ? <ErrorView message={mutation.error.message} /> : null}
      </Card>

      <Text style={[styles.note, { color: colors.textMuted }]}>
        Your session token is stored securely on the device. AI provider keys stay on the backend.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, gap: 16, justifyContent: 'center' },
  title: { fontSize: 34, fontWeight: '800', textAlign: 'center', color: palette.primary },
  subtitle: { textAlign: 'center', lineHeight: 22 },
  toggle: { flexDirection: 'row', gap: 8 },
  note: { fontSize: 12, textAlign: 'center', lineHeight: 18 },
});
