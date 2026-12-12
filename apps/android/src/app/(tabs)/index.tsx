import { Link } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, useColorScheme, View } from 'react-native';

import { PlannedFeature } from '@/components/PlannedFeature';
import { ScreenShell } from '@/components/ScreenShell';
import { colorsFor, palette } from '@/constants/theme';
import { getHealth } from '@/services/api';

type BackendState = 'checking' | 'online' | 'offline';

/** Dashboard: real backend health check plus clearly labelled planned modules. */
export default function DashboardScreen() {
  const colors = colorsFor(useColorScheme());
  const [backend, setBackend] = useState<BackendState>('checking');

  useEffect(() => {
    let active = true;
    getHealth()
      .then(() => active && setBackend('online'))
      .catch(() => active && setBackend('offline'));
    return () => {
      active = false;
    };
  }, []);

  const statusText =
    backend === 'checking'
      ? 'Checking local API…'
      : backend === 'online'
        ? 'Backend online (health endpoint)'
        : 'Backend offline — start uvicorn to connect';

  return (
    <ScreenShell
      title="Welcome to Rowiee"
      subtitle="Your personal AI teacher. Current build: Phase 0 foundation.">
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>System status</Text>
        <Text
          style={[
            styles.status,
            {
              color:
                backend === 'online' ? palette.success : backend === 'offline' ? palette.danger : palette.warning,
            },
          ]}>
          {statusText}
        </Text>
      </View>

      <PlannedFeature
        phase="Phase 2"
        points={['Learning profile and subject management', 'Saved progress and authentication']}
      />
      <PlannedFeature
        phase="Phases 3–5"
        points={['Structured lessons from the AI teacher', 'Quizzes, tests and result analysis']}
      />
      <PlannedFeature
        phase="Phases 6–7"
        points={['Mastery estimates and revision planning', 'Challenge of the Week']}
      />

      <View style={styles.links}>
        <Link href="/syllabus" style={{ color: palette.primary }}>
          Syllabus Manager →
        </Link>
        <Link href="/challenge" style={{ color: palette.primary }}>
          Weekly Challenge →
        </Link>
        <Link href="/analytics" style={{ color: palette.primary }}>
          Knowledge Analytics →
        </Link>
      </View>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: 12, padding: 16, gap: 8 },
  cardTitle: { fontSize: 17, fontWeight: '600' },
  status: { fontSize: 14, lineHeight: 20 },
  links: { gap: 10, paddingTop: 8 },
});
