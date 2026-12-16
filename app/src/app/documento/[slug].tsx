import { Stack, useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, Text } from 'react-native';

import { MarkdownText } from '@/components/MarkdownText';
import { getDocument } from '@/content/documents';
import { es } from '@/strings/es';
import { colors, font, spacing } from '@/theme';

// Documentos legales e informativos: se leen sin iniciar sesión (RN-27).
export default function DocumentScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const doc = getDocument(String(slug));
  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.container}>
      <Stack.Screen options={{ title: doc?.title ?? '' }} />
      {doc ? <MarkdownText source={doc.body} /> : <Text style={styles.text}>{es.common.notFound}</Text>}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.bg },
  container: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
  text: { color: colors.text, fontSize: font.body },
});
