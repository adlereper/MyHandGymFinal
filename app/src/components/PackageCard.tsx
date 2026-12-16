import { Pressable, StyleSheet, Text, View } from 'react-native';

import { formatPrice, PackageItem, pricePerCredit } from '@/domain/credits';
import { es } from '@/strings/es';
import { colors, font, radius, spacing } from '@/theme';

type Props = { item: PackageItem; selected: boolean; onPress: () => void };

export function PackageCard({ item, selected, onPress }: Props) {
  const per = pricePerCredit(item.price_cents, item.credits);
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={`${item.name}, ${formatPrice(item.price_cents)}, ${per} ${es.credits.perCredit}, ${es.credits.validity} ${item.valid_days} ${es.credits.days}`}
      onPress={onPress}
      style={[styles.card, selected && styles.selected]}>
      <View style={[styles.radio, selected && styles.radioOn]}>{selected ? <View style={styles.dot} /> : null}</View>
      <View style={styles.info}>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.meta}>{per} {es.credits.perCredit} · {es.credits.validity} {item.valid_days} {es.credits.days}</Text>
      </View>
      <Text style={styles.price}>{formatPrice(item.price_cents)}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 72, padding: spacing.md, borderRadius: radius.md, backgroundColor: colors.surface, borderWidth: 1.5, borderColor: colors.border },
  selected: { borderColor: colors.primary },
  radio: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: colors.textMuted, alignItems: 'center', justifyContent: 'center' },
  radioOn: { borderColor: colors.primary },
  dot: { width: 12, height: 12, borderRadius: 6, backgroundColor: colors.primary },
  info: { flex: 1, gap: 2 },
  name: { color: colors.text, fontSize: font.subtitle, fontWeight: '700' },
  meta: { color: colors.textMuted, fontSize: font.small },
  price: { color: colors.primary, fontSize: font.subtitle, fontWeight: '800' },
});
