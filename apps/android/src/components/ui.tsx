import type { ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  useColorScheme,
  View,
} from 'react-native';

import { colorsFor, palette } from '@/constants/theme';

export function Card({ children }: { children: ReactNode }) {
  const colors = colorsFor(useColorScheme());
  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      {children}
    </View>
  );
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  const colors = colorsFor(useColorScheme());
  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: colors.text }]}>{title}</Text>
      {children}
    </View>
  );
}

export function PrimaryButton({
  title,
  onPress,
  loading = false,
  disabled = false,
}: {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.button,
        { opacity: disabled || loading ? 0.5 : pressed ? 0.8 : 1 },
      ]}>
      {loading ? (
        <ActivityIndicator color={palette.white} />
      ) : (
        <Text style={styles.buttonText}>{title}</Text>
      )}
    </Pressable>
  );
}

export function TextField({
  label,
  value,
  onChangeText,
  placeholder,
  secure = false,
  multiline = false,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  secure?: boolean;
  multiline?: boolean;
}) {
  const colors = colorsFor(useColorScheme());
  return (
    <View style={styles.field}>
      <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        secureTextEntry={secure}
        multiline={multiline}
        style={[
          styles.input,
          {
            color: colors.text,
            borderColor: colors.border,
            backgroundColor: colors.background,
            minHeight: multiline ? 90 : 44,
          },
        ]}
      />
    </View>
  );
}

export function LoadingView() {
  const colors = colorsFor(useColorScheme());
  return (
    <View style={styles.state}>
      <ActivityIndicator color={palette.primary} />
      <Text style={{ color: colors.textMuted }}>Loading…</Text>
    </View>
  );
}

export function ErrorView({ message, retry }: { message: string; retry?: () => void }) {
  const colors = colorsFor(useColorScheme());
  return (
    <Card>
      <Text style={[styles.errorTitle, { color: palette.danger }]}>Something went wrong</Text>
      <Text style={{ color: colors.text }}>{message}</Text>
      {retry ? <PrimaryButton title="Try again" onPress={retry} /> : null}
    </Card>
  );
}

export function EmptyView({ message }: { message: string }) {
  const colors = colorsFor(useColorScheme());
  return (
    <Card>
      <Text style={{ color: colors.textMuted }}>{message}</Text>
    </Card>
  );
}

export function Badge({ text, tone = 'neutral' }: { text: string; tone?: 'neutral' | 'good' | 'warn' | 'bad' }) {
  const color =
    tone === 'good' ? palette.success : tone === 'warn' ? palette.warning : tone === 'bad' ? palette.danger : palette.primary;
  return <Text style={[styles.badge, { color }]}>{text}</Text>;
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: 12, padding: 14, gap: 8 },
  section: { gap: 10 },
  sectionTitle: { fontSize: 18, fontWeight: '700' },
  button: {
    backgroundColor: palette.primary,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  buttonText: { color: palette.white, fontWeight: '600', fontSize: 15 },
  field: { gap: 6 },
  label: { fontWeight: '600' },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    textAlignVertical: 'top',
  },
  state: { alignItems: 'center', gap: 10, padding: 24 },
  errorTitle: { fontWeight: '700' },
  badge: { fontSize: 12, fontWeight: '700', letterSpacing: 0.4 },
});
