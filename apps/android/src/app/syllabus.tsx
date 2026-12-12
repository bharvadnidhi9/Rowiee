import { useState } from 'react';
import * as DocumentPicker from 'expo-document-picker';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ScrollView, StyleSheet, Text, useColorScheme, View } from 'react-native';

import { Badge, Card, EmptyView, ErrorView, PrimaryButton, Section, TextField } from '@/components/ui';
import { ScreenShell } from '@/components/ScreenShell';
import { colorsFor } from '@/constants/theme';
import { api } from '@/services/api';

export default function SyllabusScreen() {
  const colors = colorsFor(useColorScheme());
  const queryClient = useQueryClient();
  const [subjectId, setSubjectId] = useState('');
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [syllabusId, setSyllabusId] = useState('');

  const subjects = useQuery({ queryKey: ['subjects'], queryFn: api.subjects });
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
    void queryClient.invalidateQueries({ queryKey: ['syllabuses'] });
    void queryClient.invalidateQueries({ queryKey: ['roadmap'] });
    void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
  };

  const create = useMutation({
    mutationFn: () =>
      api.createSyllabus({ subject_id: subjectId, title, source_type: 'manual', text }),
    onSuccess: (result) => {
      setSyllabusId(result.id);
      setText('');
      invalidate();
    },
  });

  const upload = useMutation({
    mutationFn: async () => {
      const picked = await DocumentPicker.getDocumentAsync({
        type: ['text/plain', 'application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
      });
      if (picked.canceled || !picked.assets?.[0]) throw new Error('No file selected');
      const asset = picked.assets[0];
      return api.uploadSyllabus(subjectId, title || asset.name, {
        uri: asset.uri,
        name: asset.name,
        type: asset.mimeType,
      });
    },
    onSuccess: (result) => {
      setSyllabusId(result.id);
      invalidate();
    },
  });

  const approve = useMutation({
    mutationFn: () => api.approveRoadmap(syllabusId),
    onSuccess: () => invalidate(),
  });

  return (
    <ScreenShell title="Syllabus Manager" subtitle="Import a syllabus and review the extracted roadmap">
      <Section title="1. Choose a subject">
        <Card>
          {(subjects.data ?? []).map((subject) => (
            <Text
              key={subject.id}
              onPress={() => setSubjectId(subject.id)}
              style={{
                color: subject.id === subjectId ? '#2563EB' : colors.text,
                paddingVertical: 6,
              }}>
              {subject.name}
            </Text>
          ))}
          {subjects.data?.length === 0 ? <EmptyView message="Create a subject in My Learning first." /> : null}
        </Card>
      </Section>

      {subjectId ? (
        <Section title="2. Add a syllabus">
          <Card>
            <TextField label="Title" value={title} onChangeText={setTitle} />
            <TextField
              label="Paste syllabus text (Unit / Chapter / Topic lines)"
              value={text}
              onChangeText={setText}
              multiline
            />
            <PrimaryButton
              title="Create from text"
              onPress={() => create.mutate()}
              loading={create.isPending}
              disabled={!title || !text}
            />
            <PrimaryButton
              title="Upload PDF / DOCX / TXT"
              onPress={() => upload.mutate()}
              loading={upload.isPending}
              disabled={!title}
            />
            {create.isError ? <ErrorView message={create.error.message} /> : null}
            {upload.isError ? <ErrorView message={upload.error.message} /> : null}
          </Card>
        </Section>
      ) : null}

      <Section title="3. Review and approve">
        <Card>
          <ScrollView horizontal>
            {(syllabuses.data ?? []).map((syllabus) => (
              <Text
                key={syllabus.id}
                onPress={() => setSyllabusId(syllabus.id)}
                style={{
                  color: syllabus.id === syllabusId ? '#2563EB' : colors.text,
                  padding: 8,
                }}>
                {syllabus.title} ({syllabus.status})
              </Text>
            ))}
          </ScrollView>
          {roadmap.data ? (
            <View style={styles.roadmap}>
              <Text style={{ color: colors.text, fontWeight: '700' }}>
                {roadmap.data.coverage.total_topics} topics · {roadmap.data.coverage.coverage_percent}% mastered
              </Text>
              {roadmap.data.units.map((unit) => (
                <View key={unit.id}>
                  <Badge text={unit.title} />
                  {unit.chapters.map((chapter) => (
                    <View key={chapter.id} style={styles.chapter}>
                      <Text style={{ color: colors.text }}>{chapter.title}</Text>
                      {chapter.topics.map((topic) => (
                        <Text key={topic.id} style={{ color: colors.textMuted }}>
                          · {topic.title} ({topic.mandatory ? 'mandatory' : 'supplementary'})
                        </Text>
                      ))}
                    </View>
                  ))}
                </View>
              ))}
              {roadmap.data.status === 'draft' ? (
                <PrimaryButton
                  title="Approve roadmap"
                  onPress={() => approve.mutate()}
                  loading={approve.isPending}
                />
              ) : (
                <Badge text="Approved" tone="good" />
              )}
            </View>
          ) : null}
          {roadmap.isError ? <ErrorView message={roadmap.error.message} /> : null}
        </Card>
      </Section>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({ roadmap: { gap: 10, marginTop: 8 }, chapter: { marginLeft: 8, gap: 2 } });
