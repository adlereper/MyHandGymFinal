import { StyleSheet, Text, View } from 'react-native';

import { parseMarkdown, splitBold } from '@/domain/markdown';
import { colors, font, radius, spacing } from '@/theme';

function Inline({ text, style }: { text: string; style?: object }) {
  return (
    <Text style={style}>
      {splitBold(text).map((s, i) =>
        s.bold ? (
          <Text key={i} style={styles.bold}>
            {s.text}
          </Text>
        ) : (
          s.text
        ),
      )}
    </Text>
  );
}

export function MarkdownText({ source }: { source: string }) {
  return (
    <View style={styles.wrap}>
      {parseMarkdown(source).map((b, i) => {
        switch (b.type) {
          case 'h1':
            return <Inline key={i} text={b.text} style={styles.h1} />;
          case 'h2':
            return <Inline key={i} text={b.text} style={styles.h2} />;
          case 'h3':
            return <Inline key={i} text={b.text} style={styles.h3} />;
          case 'quote':
            return (
              <View key={i} style={styles.quote}>
                <Inline text={b.text} style={styles.quoteText} />
              </View>
            );
          case 'bullet':
            return <Inline key={i} text={`•  ${b.text}`} style={styles.p} />;
          case 'row':
            return <Inline key={i} text={b.text} style={styles.row} />;
          default:
            return <Inline key={i} text={b.text} style={styles.p} />;
        }
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  h1: { color: colors.text, fontSize: font.title, fontWeight: '800' },
  h2: {
    color: colors.primary,
    fontSize: font.subtitle,
    fontWeight: '700',
    marginTop: spacing.sm,
  },
  h3: { color: colors.text, fontSize: font.body, fontWeight: '700' },
  p: { color: colors.text, fontSize: font.body, lineHeight: 23 },
  row: {
    color: colors.text,
    fontSize: font.small,
    lineHeight: 20,
    backgroundColor: colors.surface,
    padding: spacing.sm,
    borderRadius: radius.sm,
  },
  bold: { fontWeight: '700' },
  quote: {
    backgroundColor: colors.brand,
    padding: spacing.md,
    borderRadius: radius.md,
  },
  quoteText: { color: colors.onBrand, fontSize: font.small, lineHeight: 20 },
});
