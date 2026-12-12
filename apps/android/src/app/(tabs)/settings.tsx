import { useEffect, useState } from 'react';
import { router } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Alert, StyleSheet, Text, useColorScheme, View } from 'react-native';

import { Badge, Card, ErrorView, LoadingView, PrimaryButton, Section, TextField } from '@/components/ui';
import { PlannedFeature } from '@/components/PlannedFeature';
import { ScreenShell } from '@/components/ScreenShell';
import { colorsFor } from '@/constants/theme';
import { api } from '@/services/api';
import { useAuth } from '@/store/auth';

/** Provider capabilities and preferences; keys are never handled here. */
export default function SettingsScreen() {
  const colors = colorsFor(useColorScheme());
  const signOut = useAuth((state) => state.signOut);
  const queryClient = useQueryClient();
  const [goals, setGoals] = useState('');
  const [minutes, setMinutes] = useState('30');
  const [style, setStyle] = useState('text');

  const providers = useQuery({ queryKey: ['providers'], queryFn: api.providers });
  const preferences = useQuery({ queryKey: ['preferences'], queryFn: api.preferences });

  useEffect(() => {
    const data = preferences.data;
    if (!data) return;
    // One-time hydration of the form from server state.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setGoals(data.learning_goals.join(', '));
    setMinutes(String(data.daily_minutes));
    setStyle(data.preferred_style);
  }, [preferences.data]);

  const update = useMutation({
    mutationFn: () =>
      api.updatePreferences({
        learning_goals: goals.split(',').map((item) => item.trim()).filter(Boolean),
        daily_minutes: Math.max(5, Math.min(480, Number(minutes) || 30)),
        preferred_style: style,
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['preferences'] });
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });

  return (
    <ScreenShell title="Settings" subtitle="Learning preferences and AI provider status">
      <Section title="AI providers">
        <Card>
          {providers.isLoading ? <LoadingView /> : null}
          {(providers.data ?? []).map((provider) => (
            <View key={provider.name} style={styles.row}>
              <Text style={{ color: colors.text, flex: 1 }}>{provider.display_name}</Text>
              <Badge
                text={provider.enabled ? 'Available' : 'Unavailable'}
                tone={provider.enabled ? 'good' : 'warn'}
              />
            </View>
          ))}
          <Text style={{ color: colors.textMuted, fontSize: 12 }}>
            Keys are configured on the backend. The app only receives capabilities.
          </Text>
        </Card>
      </Section>

      <Section title="Learning preferences">
        <Card>
          {preferences.isLoading ? <LoadingView /> : null}
          <TextField label="Goals (comma separated)" value={goals} onChangeText={setGoals} multiline />
          <TextField label="Daily minutes" value={minutes} onChangeText={setMinutes} />
          <TextField label="Preferred style" value={style} onChangeText={setStyle} />
          <PrimaryButton
            title="Save preferences"
            onPress={() => update.mutate()}
            loading={update.isPending}
          />
          {update.isError ? <ErrorView message={update.error.message} /> : null}
        </Card>
      </Section>

      <Section title="Account">
        <Card>
          <PrimaryButton
            title="Sign out"
            onPress={async () => {
              await signOut();
              router.replace('/onboarding');
            }}
          />
        </Card>
      </Section>

      <Section title="Data management">
        <Card>
          <PrimaryButton
            title="Delete my account and data"
            onPress={() =>
              Alert.alert('Delete account', 'This permanently removes your data. Continue?', [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Delete',
                  style: 'destructive',
                  onPress: async () => {
                    await api.deleteAccount();
                    await signOut();
                    router.replace('/onboarding');
                  },
                },
              ])
            }
          />
          <Text style={{ color: colors.textMuted, fontSize: 12 }}>
            Export is available through GET /api/v1/account/export; the backend endpoints are protected by your session token.
          </Text>
        </Card>
      </Section>

      <PlannedFeature phase="V1.x" points={['Notification settings']} />
    </ScreenShell>
  );
}

const styles = StyleSheet.create({ row: { flexDirection: 'row', alignItems: 'center', gap: 8 } });
