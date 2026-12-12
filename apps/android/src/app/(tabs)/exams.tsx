import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ScrollView, StyleSheet, Text, useColorScheme, View } from 'react-native';

import { Badge, Card, EmptyView, ErrorView, LoadingView, PrimaryButton, Section, TextField } from '@/components/ui';
import { ScreenShell } from '@/components/ScreenShell';
import { colorsFor, palette } from '@/constants/theme';
import { api } from '@/services/api';
import type { Attempt } from '@/types/api';

/** Assessment generation, quiz taking and stored results. */
export default function ExamsScreen() {
  const colors = colorsFor(useColorScheme());
  const queryClient = useQueryClient();
  const [topicId, setTopicId] = useState('');
  const [count, setCount] = useState('3');
  const [activeId, setActiveId] = useState('');
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<Attempt | null>(null);

  const assessments = useQuery({ queryKey: ['assessments'], queryFn: api.assessments });
  const weak = useQuery({ queryKey: ['weak-topics'], queryFn: api.weakTopics });
  const active = assessments.data?.find((item) => item.id === activeId);

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ['assessments'] });
    void queryClient.invalidateQueries({ queryKey: ['weak-topics'] });
    void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
  };

  const generate = useMutation({
    mutationFn: () =>
      api.generateAssessment({
        topic_id: topicId || undefined,
        count: Math.max(1, Math.min(20, Number(count) || 3)),
        level: 'concept',
      }),
    onSuccess: (assessment) => {
      setActiveId(assessment.id);
      setAnswers({});
      setResult(null);
      invalidate();
    },
  });

  const submit = useMutation({
    mutationFn: () =>
      api.submitAttempt(
        activeId,
        Object.entries(answers).map(([question_id, response]) => ({
          question_id,
          response,
          time_seconds: 0,
        })),
      ),
    onSuccess: (attempt) => {
      setResult(attempt);
      invalidate();
    },
  });

  return (
    <ScreenShell title="Examination Centre" subtitle="Generate, attempt and review assessments">
      <Section title="New assessment">
        <Card>
          <TextField
            label="Topic ID (optional)"
            value={topicId}
            onChangeText={setTopicId}
            placeholder="Leave blank for all topics"
          />
          <TextField label="Number of questions" value={count} onChangeText={setCount} />
          <PrimaryButton
            title="Generate quiz"
            onPress={() => generate.mutate()}
            loading={generate.isPending}
          />
          {generate.isError ? <ErrorView message={generate.error.message} /> : null}
        </Card>
      </Section>

      <Section title="Available assessments">
        <Card>
          {assessments.isLoading ? <LoadingView /> : null}
          {assessments.data?.length === 0 ? <EmptyView message="No assessments yet." /> : null}
          <ScrollView>
            {(assessments.data ?? []).map((assessment) => (
              <Text
                key={assessment.id}
                onPress={() => {
                  setActiveId(assessment.id);
                  setAnswers({});
                  setResult(null);
                }}
                style={[
                  styles.listItem,
                  { color: assessment.id === activeId ? palette.primary : colors.text },
                ]}>
                {assessment.title} · {assessment.questions.length} questions
              </Text>
            ))}
          </ScrollView>
        </Card>
      </Section>

      {active ? (
        <Section title="Quiz">
          <Card>
            {active.questions.map((question, index) => (
              <View key={question.id} style={styles.question}>
                <Text style={{ color: colors.text, fontWeight: '600' }}>
                  {index + 1}. {question.prompt}
                </Text>
                {(question.options ?? []).map((option, optionIndex) => (
                  <Text
                    key={option}
                    onPress={() =>
                      setAnswers((current) => ({ ...current, [question.id]: option }))
                    }
                    style={[
                      styles.option,
                      {
                        borderColor:
                          answers[question.id] === option ? palette.primary : colors.border,
                        color: colors.text,
                      },
                    ]}>
                    {optionIndex + 1}. {option}
                  </Text>
                ))}
              </View>
            ))}
            <PrimaryButton
              title="Submit answers"
              onPress={() => submit.mutate()}
              loading={submit.isPending}
              disabled={Object.keys(answers).length !== active.questions.length}
            />
            {submit.isError ? <ErrorView message={submit.error.message} /> : null}
          </Card>
        </Section>
      ) : null}

      {result ? (
        <Card>
          <Text style={[styles.result, { color: colors.text }]}>
            Score: {result.total_score}/{result.max_score}
          </Text>
          {result.feedback.map((item) => (
            <View key={item.question_id} style={styles.row}>
              <Badge
                text={item.is_correct ? 'Correct' : 'Review'}
                tone={item.is_correct ? 'good' : 'bad'}
              />
              <Text style={{ color: colors.text, flex: 1 }}>{item.feedback}</Text>
            </View>
          ))}
        </Card>
      ) : null}

      <Section title="Weak topics">
        <Card>
          {weak.data?.length === 0 ? <EmptyView message="No weak topics recorded." /> : null}
          {(weak.data ?? []).map((item) => (
            <Text key={item.topic_id} style={{ color: colors.text }}>
              {item.title} · score {item.score} · {item.mistake_count} mistake(s)
            </Text>
          ))}
        </Card>
      </Section>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  listItem: { paddingVertical: 8, fontSize: 14 },
  question: { gap: 6, marginBottom: 14 },
  option: { borderWidth: 1, borderRadius: 8, padding: 8, marginTop: 4 },
  result: { fontSize: 18, fontWeight: '700' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
