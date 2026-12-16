import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { documents } from '@/content/documents';
import { es } from '@/strings/es';
import { colors, font, MIN_TOUCH, radius, spacing } from '@/theme';

// Lista de documentos informativos y legales (HU-15 CA1). Cada uno se abre en src/app/documento/[slug].tsx.
export default function Information() {
  const router = useRouter();
  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.container}>
      <View style={styles.notice}>
        <Text style={styles.noticeText}>{es.common.academicNotice}</Text>
      </View>
      {documents.map((d) => (
        <Pressable
          key={d.slug}
          accessibilityRole="button"
          accessibilityLabel={`${d.title}. ${d.summary}`}
          onPress={() =>
            router.push({
              pathname: '/documento/[slug]',
              params: { slug: d.slug },
            })
          }
          style={styles.row}
        >
          <View style={styles.rowText}>
            <Text style={styles.title}>{d.title}</Text>
            <Text style={styles.summary}>{d.summary}</Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.bg },
  container: {
    padding: spacing.lg,
    gap: spacing.sm,
    paddingBottom: spacing.xl * 2,
  },
  notice: {
    backgroundColor: colors.brand,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  noticeText: {
    color: colors.onBrand,
    fontSize: font.small,
    fontWeight: '700',
    textAlign: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: MIN_TOUCH + 20,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.md,
  },
  rowText: { flex: 1, gap: 2 },
  title: { color: colors.text, fontSize: font.body, fontWeight: '700' },
  summary: { color: colors.textMuted, fontSize: font.small },
  chevron: { color: colors.primary, fontSize: 28, fontWeight: '700' },
});
