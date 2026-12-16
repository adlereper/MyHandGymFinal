import { Pressable, StyleSheet, Text, View } from 'react-native';

import { dayTile } from '@/domain/time';
import { colors, font, radius } from '@/theme';

type Props = { days: string[]; nowMs: number; selected: string | null; onSelect: (day: string | null) => void };

// Tira fija de fechas (sin desplazamiento horizontal). Tocar el día elegido otra vez lo quita y vuelve a mostrar todos.
export function DayStrip({ days, nowMs, selected, onSelect }: Props) {
  return (
    <View style={styles.row}>
      {days.map((key) => {
        const t = dayTile(key, nowMs);
        const on = selected === key;
        return (
          <Pressable
            key={key}
            accessibilityRole="button"
            accessibilityLabel={t.a11y}
            accessibilityState={{ selected: on }}
            onPress={() => onSelect(on ? null : key)}
            style={[styles.tile, on && styles.tileOn]}>
            <Text style={[styles.top, on && styles.onText]}>{t.top}</Text>
            <Text style={[styles.number, on && styles.onText]}>{t.number}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 6 },
  tile: { flex: 1, minHeight: 56, borderRadius: radius.md, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center', gap: 2 },
  tileOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  top: { color: colors.textMuted, fontSize: 12, fontWeight: '600' },
  number: { color: colors.text, fontSize: font.subtitle, fontWeight: '800' },
  onText: { color: colors.onPrimary },
});
