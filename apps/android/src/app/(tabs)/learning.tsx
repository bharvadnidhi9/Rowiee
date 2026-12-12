import { useState } from 'react';
import { Link } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { StyleSheet, Text, useColorScheme, View } from 'react-native';

import { Badge, Card, EmptyView, ErrorView, LoadingView, PrimaryButton, Section, TextField } from '@/components/ui';
import { ScreenShell } from '@/components/ScreenShell';
import { colorsFor, palette } from '@/constants/theme';
import { api, topicsOf } from '@/services/api';

/** Subjects, syllabuses, roadmap review and lesson entry points. */
export default function LearningScreen() {
  const colors = colorsFor(useColorScheme());
  const queryClient = useQueryClient();
  const [departmentId, setDepartmentId] = useState<string>('');
  const [newSubject, setNewSubject] = useState('');
  const [requestText, setRequestText] = useState('');

  const subjects = useQuery({ queryKey: ['subjects'], queryFn: api.subjects });
  const departments = useQuery({ queryKey: ['departments'], queryFn: api.departments });
  const [subjectId, setSubjectId] = useState<string>('');
  const [syllabusId, setSyllabusId] = useState<string>('');

  const syllabuses = useQuery({
    queryKey: ['syllabuses', subjectId],
    queryFn: () => api.syllabuses(subjectId),
    enabled: Boolean(subjectId),
  });
  const roadmap = useQuery({
    queryKey: ['roadmap', syllabusId],
    queryFn: () => api.roadmap(syllabusId),
    enabled: Boolean(syllabusId),
  });

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ['subjects'] });
    void queryClient.invalidateQueries({ queryKey: ['syllabuses'] });
    void queryClient.invalidateQueries({ queryKey: ['roadmap'] });
    void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
  };

  const createSubject = useMutation({
    mutationFn: () =>
      api.createSubject({ department_id: departmentId, name: newSubject }),
    onSuccess: (subject) => {
      setNewSubject('');
      setSubjectId(subject.id);
      invalidate();
    },
  });
  const generate = useMutation({
    mutationFn: () => {
      if (!subjectId) throw new Error('Select a subject first');
      return api.generateCurriculum({ subject_id: subjectId, request: requestText });
    },
    onSuccess: (syllabus) => {
      setRequestText('');
      setSyllabusId(syllabus.id);
      invalidate();
    },
  });
  const approve = useMutation({
    mutationFn: () => api.approveRoadmap(syllabusId),
    onSuccess: () => invalidate(),
  });

  return (
    <ScreenShell title="My Learning" subtitle="Subjects, roadmaps and topics">
      <Section title="Add a subject">
        <Card>
          {departments.isLoading ? <LoadingView /> : null}
          <View style={styles.chips}>
            {(departments.data ?? []).map((department) => (
              <PressableChip
                key={department.id}
                label={department.name}
                active={departmentId === department.id}
                onPress={() => setDepartmentId(department.id)}
              />
            ))}
          </View>
          <TextField label="Subject name" value={newSubject} onChangeText={setNewSubject} />
          <PrimaryButton
            title="Create subject"
            onPress={() => createSubject.mutate()}
            loading={createSubject.isPending}
            disabled={!departmentId || !newSubject}
          />
          {createSubject.isError ? <ErrorView message={createSubject.error.message} /> : null}
        </Card>
      </Section>

      <Section title="Your subjects">
        <Card>
          {subjects.isLoading ? <LoadingView /> : null}
          {subjects.data?.length === 0 ? <EmptyView message="No subjects yet." /> : null}
          <View style={styles.chips}>
            {(subjects.data ?? []).map((subject) => (
              <PressableChip
                key={subject.id}
                label={subject.name}
                active={subjectId === subject.id}
                onPress={() => {
                  setSubjectId(subject.id);
                  setSyllabusId('');
                }}
              />
            ))}
          </View>
        </Card>
      </Section>

      {subjectId ? (
        <Section title="Learning roadmap">
          <Card>
            <TextField
              label="Generate a curriculum (e.g. 'Machine Learning from beginner to advanced')"
              value={requestText}
              onChangeText={setRequestText}
              multiline
            />
            <PrimaryButton
              title="Generate draft roadmap"
              onPress={() => generate.mutate()}
              loading={generate.isPending}
              disabled={requestText.length < 3}
            />
            {generate.isError ? <ErrorView message={generate.error.message} /> : null}

            {(syllabuses.data ?? []).map((syllabus) => (
              <PressableChip
                key={syllabus.id}
                label={`${syllabus.title} (${syllabus.status})`}
                active={syllabusId === syllabus.id}
                onPress={() => setSyllabusId(syllabus.id)}
              />
            ))}
          </Card>
        </Section>
      ) : null}

      {roadmap.data ? (
        <Section title="Topics">
          <Card>
            <Text style={{ color: colors.text }}>
              Coverage: {roadmap.data.coverage.coverage_percent}% ({roadmap.data.coverage.mastered_topics}/
              {roadmap.data.coverage.total_topics} mastered)
            </Text>
            {roadmap.data.status === 'draft' ? (
              <PrimaryButton
                title="Approve this roadmap"
                onPress={() => approve.mutate()}
                loading={approve.isPending}
              />
            ) : (
              <Badge text="Approved" tone="good" />
            )}
            {topicsOf(roadmap.data).map((topic) => (
              <Link
                key={topic.id}
                href={`/lesson/${topic.id}`}
                style={[styles.topic, { color: palette.primary }]}>
                {topic.title} · {topic.status} →
              </Link>
            ))}
            {topicsOf(roadmap.data).length === 0 ? (
              <EmptyView message="No topics in this roadmap yet." />
            ) : null}
          </Card>
        </Section>
      ) : null}
      {roadmap.isError ? <ErrorView message={roadmap.error.message} /> : null}
    </ScreenShell>
  );
}

function PressableChip({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  const colors = colorsFor(useColorScheme());
  return (
    <Text
      onPress={onPress}
      style={[
        styles.chip,
        {
          borderColor: active ? palette.primary : colors.border,
          color: active ? palette.primary : colors.text,
        },
      ]}>
      {label}
    </Text>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
    fontSize: 13,
  },
  topic: { paddingVertical: 6, fontSize: 14 },
});
