import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, useColorScheme, View } from 'react-native';

import { colorsFor } from '@/constants/theme';

interface ScreenShellProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
}

/** Common page frame: background, heading and scrollable content. */
export function ScreenShell({ title, subtitle, children }: ScreenShellProps) {
  const colors = colorsFor(useColorScheme());

  return (
    <ScrollView
      style={[styles.scroll, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}>
      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
      {subtitle ? (
        <Text style={[styles.subtitle, { color: colors.textMuted }]}>{subtitle}</Text>
      ) : null}
      <View style={styles.body}>{children}</View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: { padding: 20, paddingBottom: 32 },
  title: { fontSize: 26, fontWeight: '700' },
  subtitle: { fontSize: 14, marginTop: 6, lineHeight: 20 },
  body: { marginTop: 20, gap: 12 },
});
