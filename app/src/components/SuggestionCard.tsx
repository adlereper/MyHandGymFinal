import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { classImages } from '@/content/classImages';
import { costLabel, spotsLabel } from '@/domain/catalog';
import {
  capitalizeFirst,
  Recommendation,
  whenLabel,
} from '@/domain/recommendations';
import { es } from '@/strings/es';
import { colors, font, radius, spacing } from '@/theme';

type Props = {
  item: Recommendation;
  nowMs: number;
  showAiLabel: boolean;
  onPress: () => void;
};

export function SuggestionCard({ item, nowMs, showAiLabel, onPress }: Props) {
  const when = whenLabel(item.starts_at, nowMs);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${showAiLabel ? `${es.recs.aiLabel}. ` : ''}${item.name}, ${when}, ${costLabel(item.cost_credits)}. ${capitalizeFirst(item.reason)}`}
      onPress={onPress}
      style={styles.card}
    >
      <Image
        source={classImages[item.slug]}
        accessibilityLabel={`Clase de ${item.name}`}
        style={styles.image}
        resizeMode="cover"
      />
      <View style={styles.body}>
        {showAiLabel ? (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{es.recs.aiLabel}</Text>
          </View>
        ) : null}
        <Text style={styles.name} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={styles.when}>
          {when} · {costLabel(item.cost_credits)}
        </Text>
        <Text style={styles.reason}>{capitalizeFirst(item.reason)}</Text>
        <View style={styles.row}>
          <Text style={styles.spots}>{spotsLabel(item.free_spots)}</Text>
          {!item.affordable ? (
            <Text style={styles.need}>{es.recs.needCredits}</Text>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  image: { width: 96, minHeight: 130, alignSelf: 'stretch' },
  body: { flex: 1, padding: spacing.md, gap: 3, justifyContent: 'center' },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.brand,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    marginBottom: 2,
  },
  badgeText: { color: colors.onBrand, fontSize: 12, fontWeight: '800' },
  name: { color: colors.text, fontSize: font.subtitle, fontWeight: '700' },
  when: { color: colors.primary, fontSize: font.small, fontWeight: '700' },
  reason: {
    color: colors.textMuted,
    fontSize: font.small,
    fontStyle: 'italic',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 2,
  },
  spots: { color: colors.success, fontSize: font.small, fontWeight: '700' },
  need: { color: colors.warning, fontSize: 12, fontWeight: '700' },
});
