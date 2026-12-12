import { useEffect } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { useMutation } from '@tanstack/react-query';
import { StyleSheet, Text, useColorScheme } from 'react-native';

import { Badge, Card, ErrorView, LoadingView, PrimaryButton, Section } from '@/components/ui';
import { ScreenShell } from '@/components/ScreenShell';
import { colorsFor } from '@/constants/theme';
import { api } from '@/services/api';
import type { Lesson } from '@/types/api';

export default function LessonScreen() {
  const colors = colorsFor(useColorScheme());
  const { topicId } = useLocalSearchParams<{ topicId: string }>();

  const lesson = useMutation({
    mutationFn: () => api.generateLesson(topicId),
  });
  const quiz = useMutation({
    mutationFn: () =>
      api.generateAssessment({ topic_id: topicId, count: 3, level: 'concept' }),
    onSuccess: (assessment) => router.push(`/quiz/${assessment.id}`),
  });

  useEffect(() => {
    if (topicId && !lesson.data && !lesson.isPending && !lesson.isError) {
      lesson.mutate();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topicId]);

  const content: Lesson['content'] | undefined = lesson.data?.content;

  return (
    <ScreenShell title={content?.title ?? 'Lesson'} subtitle="Structured teaching with examples and checks">
      {lesson.isPending ? <LoadingView /> : null}
      {lesson.isError ? (
        <ErrorView message={lesson.error.message} retry={() => lesson.mutate()} />
      ) : null}
      {content ? (
        <>
          <Card>
            <Badge text={`${lesson.data!.provider} · ${lesson.data!.model}`} />
            <Text style={{ color: colors.text }}>{content.summary}</Text>
          </Card>
          <Section title="Steps">
            <Card>
              {content.steps.map((step, index) => (
                <Text key={step} style={styles.line}>
                  {index + 1}. {step}
                </Text>
              ))}
            </Card>
          </Section>
          {content.examples.length ? (
            <Section title="Examples">
              <Card>
                {content.examples.map((example) => (
                  <Text key={example} style={styles.line}>
                    · {example}
                  </Text>
                ))}
              </Card>
            </Section>
          ) : null}
          {content.comprehension_questions.length ? (
            <Section title="Check your understanding">
              <Card>
                {content.comprehension_questions.map((question) => (
                  <Text key={question} style={styles.line}>
                    ? {question}
                  </Text>
                ))}
              </Card>
            </Section>
          ) : null}
          <Card>
            <PrimaryButton
              title="Generate a quiz for this topic"
              onPress={() => quiz.mutate()}
              loading={quiz.isPending}
            />
            {quiz.isError ? <ErrorView message={quiz.error.message} /> : null}
          </Card>
        </>
      ) : null}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({ line: { color: '#64748B', lineHeight: 22 } });
