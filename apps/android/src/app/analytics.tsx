import { useQuery } from '@tanstack/react-query';
import { StyleSheet, Text, useColorScheme, View } from 'react-native';

import { Badge, Card, EmptyView, ErrorView, LoadingView, Section } from '@/components/ui';
import { ScreenShell } from '@/components/ScreenShell';
import { colorsFor } from '@/constants/theme';
import { api } from '@/services/api';

export default function AnalyticsScreen() {
  const colors = colorsFor(useColorScheme());
  const mastery = useQuery({ queryKey: ['mastery'], queryFn: api.masteryList });
  const weak = useQuery({ queryKey: ['weak-topics'], queryFn: api.weakTopics });
  const dashboard = useQuery({ queryKey: ['dashboard'], queryFn: api.dashboard });

  return (
    <ScreenShell title="Knowledge Analytics" subtitle="Evidence-based mastery and weak topics">
      {mastery.isLoading || weak.isLoading ? <LoadingView /> : null}
      {mastery.isError ? <ErrorView message={mastery.error.message} /> : null}

      <Section title="Mastery by topic">
        <Card>
          {mastery.data?.length === 0 ? <EmptyView message="Complete lessons and tests to build evidence." /> : null}
          {(mastery.data ?? []).map((item) => (
            <View key={item.topic_id} style={styles.row}>
              <Text style={{ color: colors.text, flex: 1 }}>{item.title}</Text>
              <Badge
                text={`${item.score} (${item.evidence_count} evidence)`}
                tone={item.score >= 70 ? 'good' : item.score >= 40 ? 'warn' : 'bad'}
              />
            </View>
          ))}
        </Card>
      </Section>

      <Section title="Weak topics">
        <Card>
          {weak.data?.length === 0 ? <EmptyView message="No weak topics recorded." /> : null}
          {(weak.data ?? []).map((item) => (
            <View key={item.topic_id} style={styles.row}>
              <Text style={{ color: colors.text, flex: 1 }}>
                {item.title} · {item.mistake_count} mistake(s)
              </Text>
              <Badge text={`${item.score}`} tone="bad" />
            </View>
          ))}
        </Card>
      </Section>

      <Section title="Learning consistency">
        <Card>
          <Text style={{ color: colors.text }}>
            {dashboard.data?.revisions.length ?? 0} revision(s) scheduled
          </Text>
          <Text style={{ color: colors.textMuted }}>
            {dashboard.data?.pending_assessments ?? 0} pending assessments
          </Text>
        </Card>
      </Section>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({ row: { flexDirection: 'row', alignItems: 'center', gap: 8 } });
