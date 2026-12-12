import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { StyleSheet, Text, useColorScheme, View } from 'react-native';

import { Badge, Card, EmptyView, ErrorView, LoadingView, PrimaryButton, Section, TextField } from '@/components/ui';
import { ScreenShell } from '@/components/ScreenShell';
import { colorsFor, palette } from '@/constants/theme';
import { api } from '@/services/api';

export default function ChallengeScreen() {
  const colors = colorsFor(useColorScheme());
  const queryClient = useQueryClient();
  const [activeId, setActiveId] = useState('');
  const [submission, setSubmission] = useState('');

  const challenges = useQuery({ queryKey: ['challenges'], queryFn: api.challenges });
  const active = challenges.data?.find((item) => item.id === activeId) ?? challenges.data?.[0];

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ['challenges'] });
    void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
  };

  const generate = useMutation({
    mutationFn: api.generateChallenge,
    onSuccess: (result) => {
      setActiveId(result.id);
      invalidate();
    },
  });
  const accept = useMutation({
    mutationFn: () => api.acceptChallenge(active!.id),
    onSuccess: () => invalidate(),
  });
  const complete = useMutation({
    mutationFn: (taskId: string) => api.completeTask(active!.id, taskId),
    onSuccess: () => invalidate(),
  });
  const submit = useMutation({
    mutationFn: () => api.submitChallenge(active!.id, submission),
    onSuccess: () => {
      setSubmission('');
      invalidate();
    },
  });

  return (
    <ScreenShell title="Challenge of the Week" subtitle="A challenge derived from your learning progress">
      <Card>
        <PrimaryButton
          title="Generate this week's challenge"
          onPress={() => generate.mutate()}
          loading={generate.isPending}
        />
        {generate.isError ? <ErrorView message={generate.error.message} /> : null}
      </Card>

      {challenges.isLoading ? <LoadingView /> : null}
      {challenges.data?.length === 0 ? <EmptyView message="No challenges yet." /> : null}

      {active ? (
        <>
          <Section title={active.title}>
            <Card>
              <Badge text={active.status} tone={active.status === 'completed' ? 'good' : 'warn'} />
              <Text style={{ color: colors.text }}>{active.description}</Text>
              <Text style={{ color: colors.textMuted }}>
                Deadline: {new Date(active.deadline).toLocaleString()} · {active.estimated_minutes} min
              </Text>
              {active.status === 'proposed' ? (
                <PrimaryButton
                  title="Accept challenge"
                  onPress={() => accept.mutate()}
                  loading={accept.isPending}
                />
              ) : null}
              {active.objectives.map((objective) => (
                <Text key={objective} style={{ color: colors.text }}>
                  Goal: {objective}
                </Text>
              ))}
            </Card>
          </Section>

          <Section title="Tasks">
            <Card>
              {active.tasks.map((task) => (
                <View key={task.id} style={styles.row}>
                  <Badge text={task.is_complete ? 'Done' : 'To do'} tone={task.is_complete ? 'good' : 'neutral'} />
                  <Text
                    onPress={() => active.status === 'accepted' && complete.mutate(task.id)}
                    style={[styles.task, { color: task.is_complete ? colors.textMuted : palette.primary }]}>
                    {task.title}
                  </Text>
                </View>
              ))}
            </Card>
          </Section>

          {active.status === 'accepted' ? (
            <Card>
              <TextField
                label="Submission"
                value={submission}
                onChangeText={setSubmission}
                multiline
              />
              <PrimaryButton
                title="Submit and evaluate"
                onPress={() => submit.mutate()}
                loading={submit.isPending}
                disabled={submission.length < 10}
              />
              {submit.isError ? <ErrorView message={submit.error.message} /> : null}
              {submit.data ? (
                <Badge
                  text={`Score ${submit.data.score}/${submit.data.max_score} (${submit.data.evaluation_type})`}
                  tone="warn"
                />
              ) : null}
              {submit.data ? <Text style={{ color: colors.text }}>{submit.data.feedback}</Text> : null}
            </Card>
          ) : null}
        </>
      ) : null}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({ row: { flexDirection: 'row', alignItems: 'center', gap: 10 }, task: { flex: 1 } });
