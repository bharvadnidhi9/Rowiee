import { useState } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { useMutation, useQuery } from '@tanstack/react-query';
import { StyleSheet, Text, useColorScheme, View } from 'react-native';

import { Badge, Card, ErrorView, LoadingView, PrimaryButton, Section } from '@/components/ui';
import { ScreenShell } from '@/components/ScreenShell';
import { colorsFor } from '@/constants/theme';
import { api } from '@/services/api';
import type { Attempt } from '@/types/api';

export default function QuizScreen() {
  const colors = colorsFor(useColorScheme());
  const { assessmentId } = useLocalSearchParams<{ assessmentId: string }>();
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<Attempt | null>(null);

  const assessments = useQuery({ queryKey: ['assessments'], queryFn: api.assessments });
  const assessment = assessments.data?.find((item) => item.id === assessmentId);

  const submit = useMutation({
    mutationFn: () =>
      api.submitAttempt(
        assessmentId,
        Object.entries(answers).map(([question_id, response]) => ({
          question_id,
          response,
          time_seconds: 0,
        })),
      ),
    onSuccess: setResult,
  });

  return (
    <ScreenShell title={assessment?.title ?? 'Assessment'} subtitle="Answer all questions to submit">
      {assessments.isLoading ? <LoadingView /> : null}
      {!assessment && !assessments.isLoading ? <Card><Text style={{ color: colors.text }}>Assessment not found.</Text></Card> : null}
      {assessment ? (
        <>
          <Section title="Questions">
            <Card>
              {assessment.questions.map((question, index) => (
                <View key={question.id} style={styles.question}>
                  <Text style={{ color: colors.text, fontWeight: '600' }}>
                    {index + 1}. {question.prompt}
                  </Text>
                  {(question.options ?? []).map((option) => (
                    <Text
                      key={option}
                      onPress={() => setAnswers((current) => ({ ...current, [question.id]: option }))}
                      style={[
                        styles.option,
                        {
                          borderColor: answers[question.id] === option ? '#2563EB' : colors.border,
                          color: colors.text,
                        },
                      ]}>
                      {option}
                    </Text>
                  ))}
                </View>
              ))}
            </Card>
          </Section>
          <Card>
            <PrimaryButton
              title="Submit"
              onPress={() => submit.mutate()}
              loading={submit.isPending}
              disabled={Object.keys(answers).length !== assessment.questions.length}
            />
            {submit.isError ? <ErrorView message={submit.error.message} /> : null}
          </Card>
        </>
      ) : null}

      {result ? (
        <Card>
          <Text style={[styles.score, { color: colors.text }]}>
            Score: {result.total_score}/{result.max_score}
          </Text>
          {result.feedback.map((item) => (
            <View key={item.question_id} style={styles.row}>
              <Badge text={item.is_correct ? 'Correct' : 'Review'} tone={item.is_correct ? 'good' : 'bad'} />
              <Text style={{ color: colors.text, flex: 1 }}>{item.feedback}</Text>
            </View>
          ))}
        </Card>
      ) : null}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  question: { gap: 6, marginBottom: 12 },
  option: { borderWidth: 1, borderRadius: 8, padding: 8, marginTop: 4 },
  score: { fontSize: 18, fontWeight: '700' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
