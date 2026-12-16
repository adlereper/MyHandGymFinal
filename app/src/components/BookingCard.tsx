import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { classImages } from '@/content/classImages';
import { bookingStatusLabel, MyBooking } from '@/domain/bookings';
import { costLabel } from '@/domain/catalog';
import { formatTime, longDate } from '@/domain/time';
import { colors, font, radius, spacing } from '@/theme';

type Props = { item: MyBooking; nowMs: number; onPress?: () => void };

export function BookingCard({ item, nowMs, onPress }: Props) {
  const status = bookingStatusLabel(item, nowMs);
  const cancelled = item.status === 'cancelled';
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      accessibilityLabel={`${item.name}, ${longDate(item.starts_at)}, ${formatTime(item.starts_at)}, ${status}`}
      style={styles.card}
    >
      <Image
        source={classImages[item.slug]}
        accessibilityLabel={`Clase de ${item.name}`}
        style={styles.image}
        resizeMode="cover"
      />
      <View style={styles.body}>
        <Text style={styles.name} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={styles.when}>
          {longDate(item.starts_at)} · {formatTime(item.starts_at)}
        </Text>
        <View style={styles.row}>
          <Text style={styles.cost}>{costLabel(item.cost_credits)}</Text>
          <Text style={[styles.status, cancelled && styles.cancelled]}>
            {status}
          </Text>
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
  image: { width: 80, height: 100 },
  body: {
    flex: 1,
    padding: spacing.md,
    gap: spacing.xs,
    justifyContent: 'center',
  },
  name: { color: colors.text, fontSize: font.subtitle, fontWeight: '700' },
  when: { color: colors.textMuted, fontSize: font.small },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  cost: { color: colors.primary, fontSize: font.small, fontWeight: '800' },
  status: { color: colors.success, fontSize: font.small, fontWeight: '700' },
  cancelled: { color: colors.error },
});
