import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ScrollView, StyleSheet, Text, useColorScheme, View } from 'react-native';

import { Badge, Card, EmptyView, ErrorView, LoadingView, PrimaryButton, TextField } from '@/components/ui';
import { ScreenShell } from '@/components/ScreenShell';
import { colorsFor, palette } from '@/constants/theme';
import { api } from '@/services/api';

/** Conversational teaching with persisted session history. */
export default function TeacherScreen() {
  const colors = colorsFor(useColorScheme());
  const queryClient = useQueryClient();
  const [message, setMessage] = useState('');
  const [sessionId, setSessionId] = useState<string | undefined>(undefined);

  const sessions = useQuery({ queryKey: ['sessions'], queryFn: api.sessions });
  const active = sessions.data?.find((session) => session.id === sessionId) ?? sessions.data?.[0];

  const send = useMutation({
    mutationFn: () =>
      api.chat({
        message,
        session_id: active?.id,
      }),
    onSuccess: (result) => {
      setMessage('');
      setSessionId(result.session_id);
      void queryClient.invalidateQueries({ queryKey: ['sessions'] });
    },
  });

  return (
    <ScreenShell title="AI Teacher" subtitle="Ask questions and get structured explanations">
      {sessions.isLoading ? <LoadingView /> : null}
      {sessions.isError ? <ErrorView message={sessions.error.message} /> : null}

      <Card>
        <Text style={{ color: colors.text, fontWeight: '700' }}>Conversation</Text>
        {!active || active.transcript.length === 0 ? (
          <EmptyView message="Ask your first question to start a teaching session." />
        ) : (
          <ScrollView style={styles.transcript}>
            {active.transcript.map((entry, index) => (
              <View
                key={`${index}-${entry.role}`}
                style={[
                  styles.message,
                  {
                    backgroundColor:
                      entry.role === 'learner' ? colors.surface : colors.background,
                    borderColor: colors.border,
                  },
                ]}>
                <Badge text={entry.role} tone={entry.role === 'teacher' ? 'good' : 'neutral'} />
                <Text style={{ color: colors.text }}>
                  {typeof entry.content === 'string'
                    ? entry.content
                    : JSON.stringify(entry.content)}
                </Text>
              </View>
            ))}
          </ScrollView>
        )}
      </Card>

      <Card>
        <TextField
          label="Your question"
          value={message}
          onChangeText={setMessage}
          placeholder="Explain this concept more simply"
          multiline
        />
        <PrimaryButton
          title="Ask teacher"
          onPress={() => send.mutate()}
          loading={send.isPending}
          disabled={message.trim().length === 0}
        />
        {send.isError ? <ErrorView message={send.error.message} /> : null}
        {send.data ? (
          <Badge text={`${send.data.provider} · ${send.data.model}`} />
        ) : null}
      </Card>

      <Card>
        <Text style={{ color: colors.text, fontWeight: '700' }}>Previous sessions</Text>
        {(sessions.data ?? []).slice(0, 8).map((session) => (
          <Text
            key={session.id}
            onPress={() => setSessionId(session.id)}
            style={{ color: session.id === active?.id ? palette.primary : colors.textMuted }}>
            {new Date(session.created_at).toLocaleString()} · {session.provider}
          </Text>
        ))}
      </Card>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  transcript: { maxHeight: 360 },
  message: { borderWidth: 1, borderRadius: 8, padding: 10, gap: 6, marginBottom: 8 },
});
