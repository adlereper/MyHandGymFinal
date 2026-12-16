import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { classImages } from '@/content/classImages';
import { costLabel, SessionItem, spotsLabel } from '@/domain/catalog';
import { formatTime } from '@/domain/time';
import { colors, font, radius, spacing } from '@/theme';

type Props = { item: SessionItem; onPress: () => void };

export function ClassCard({ item, onPress }: Props) {
  const full = item.free_spots <= 0;
  const spots = spotsLabel(item.free_spots);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${item.name}, ${formatTime(item.starts_at)}, ${costLabel(item.cost_credits)}, ${spots}`}
      onPress={onPress}
      style={styles.card}>
      <Image source={classImages[item.slug]} accessibilityLabel={`Clase de ${item.name}`} style={styles.image} resizeMode="cover" />
      <View style={styles.body}>
        <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
        <Text style={styles.time}>{formatTime(item.starts_at)} · {item.duration_min} min</Text>
        <View style={styles.row}>
          <Text style={styles.cost}>{costLabel(item.cost_credits)}</Text>
          <Text style={[styles.spots, full && styles.full]}>{spots}</Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', backgroundColor: colors.surface, borderRadius: radius.md, overflow: 'hidden', borderWidth: 1, borderColor: colors.border },
  image: { width: 92, height: 115 },
  body: { flex: 1, padding: spacing.md, gap: spacing.xs, justifyContent: 'center' },
  name: { color: colors.text, fontSize: font.subtitle, fontWeight: '700' },
  time: { color: colors.textMuted, fontSize: font.small },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.xs },
  cost: { color: colors.primary, fontSize: font.small, fontWeight: '800' },
  spots: { color: colors.success, fontSize: font.small, fontWeight: '700' },
  full: { color: colors.error },
});
