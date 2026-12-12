import { StyleSheet, Text, useColorScheme, View } from 'react-native';

import { colorsFor, palette } from '@/constants/theme';

interface PlannedFeatureProps {
  phase: string;
  points: string[];
}

/**
 * Honest placeholder: it reports planned work instead of pretending a feature
 * is implemented. Replace with real UI during the corresponding phase.
 */
export function PlannedFeature({ phase, points }: PlannedFeatureProps) {
  const colors = colorsFor(useColorScheme());

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.surface, borderColor: colors.border },
      ]}>
      <Text style={[styles.badge, { color: palette.warning }]}>PLANNED · {phase}</Text>
      {points.map((point) => (
        <Text key={point} style={[styles.point, { color: colors.text }]}>
          • {point}
        </Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: 12, padding: 16, gap: 8 },
  badge: { fontSize: 12, fontWeight: '700', letterSpacing: 0.6 },
  point: { fontSize: 15, lineHeight: 22 },
});
