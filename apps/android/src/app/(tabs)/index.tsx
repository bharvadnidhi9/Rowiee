import { Link } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { StyleSheet, Text, useColorScheme, View } from 'react-native';

import { Badge, Card, EmptyView, ErrorView, LoadingView, Section } from '@/components/ui';
import { ScreenShell } from '@/components/ScreenShell';
import { colorsFor, palette } from '@/constants/theme';
import { api } from '@/services/api';

/** Dashboard reads the real daily plan from the backend. */
export default function DashboardScreen() {
  const colors = colorsFor(useColorScheme());
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['dashboard'],
    queryFn: api.dashboard,
  });

  return (
    <ScreenShell
      title={data ? data.greeting.replace('Welcome back, ', 'Welcome, ') : 'Dashboard'}
      subtitle="Today's plan, progress and reminders">
      {isLoading ? <LoadingView /> : null}
      {isError ? <ErrorView message={error.message} retry={() => void refetch()} /> : null}
      {data ? (
        <>
          <Card>
            <Text style={[styles.cardTitle, { color: colors.text }]}>Today&apos;s plan</Text>
            {data.plan.length === 0 ? (
              <EmptyView message="Create a subject and syllabus to get a learning plan." />
            ) : (
              data.plan.map((item) => (
                <View key={`${item.topic_id}-${item.action}`} style={styles.row}>
                  <Badge text={item.action} />
                  <View style={styles.rowBody}>
                    <Text style={{ color: colors.text }}>{item.title}</Text>
                    <Text style={{ color: colors.textMuted, fontSize: 12 }}>{item.reason}</Text>
                  </View>
                </View>
              ))
            )}
          </Card>

          <Section title="Progress">
            <Card>
              {data.subject_progress.length === 0 ? (
                <Text style={{ color: colors.textMuted }}>No subjects yet.</Text>
              ) : (
                data.subject_progress.map((subject) => (
                  <View key={subject.subject_id} style={styles.row}>
                    <Text style={{ color: colors.text, flex: 1 }}>{subject.name}</Text>
                    <Text style={{ color: colors.textMuted }}>
                      {subject.mastered_topics}/{subject.total_topics} mastered
                    </Text>
                  </View>
                ))
              )}
            </Card>
          </Section>

          <Card>
            <Text style={[styles.cardTitle, { color: colors.text }]}>Tests & revision</Text>
            <Text style={{ color: colors.text }}>
              {data.pending_assessments} pending assessment(s)
            </Text>
            <Text style={{ color: colors.textMuted }}>
              {data.revisions.length} topic(s) on the revision schedule
            </Text>
          </Card>

          <Card>
            <Text style={[styles.cardTitle, { color: colors.text }]}>Challenge of the Week</Text>
            {data.challenge ? (
              <>
                <Text style={{ color: colors.text }}>{data.challenge.title}</Text>
                <Badge text={data.challenge.status} tone="warn" />
                <Link href="/challenge" style={{ color: palette.primary }}>
                  Open challenge →
                </Link>
              </>
            ) : (
              <Link href="/challenge" style={{ color: palette.primary }}>
                Generate a challenge →
              </Link>
            )}
          </Card>

          <View style={styles.links}>
            <Link href="/syllabus" style={{ color: palette.primary }}>
              Syllabus Manager →
            </Link>
            <Link href="/analytics" style={{ color: palette.primary }}>
              Knowledge Analytics →
            </Link>
          </View>
        </>
      ) : null}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  cardTitle: { fontSize: 17, fontWeight: '700' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  rowBody: { flex: 1 },
  links: { flexDirection: 'row', gap: 16, flexWrap: 'wrap' },
});
