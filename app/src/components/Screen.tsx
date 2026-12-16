import { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, font, spacing } from '@/theme';
import { es } from '@/strings/es';

type Props = { title: string; children?: ReactNode };

export function Screen({ title, children }: Props) {
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.container}>
        <Text accessibilityRole="header" style={styles.title}>{title}</Text>
        {children ?? <Text style={styles.muted}>{es.placeholder.soon}</Text>}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { flex: 1, padding: spacing.md, gap: spacing.md },
  title: { color: colors.text, fontSize: font.title, fontWeight: '700' },
  muted: { color: colors.textMuted, fontSize: font.body },
});
