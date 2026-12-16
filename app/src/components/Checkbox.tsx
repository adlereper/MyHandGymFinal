import { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, MIN_TOUCH, radius, spacing } from '@/theme';

type Props = { checked: boolean; onChange: (v: boolean) => void; accessibilityLabel: string; children: ReactNode };

export function Checkbox({ checked, onChange, accessibilityLabel, children }: Props) {
  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityLabel={accessibilityLabel}
        accessibilityState={{ checked }}
        onPress={() => onChange(!checked)}
        style={styles.hit}>
        <View style={[styles.box, checked && styles.boxChecked]}>{checked ? <Text style={styles.tick}>✓</Text> : null}</View>
      </Pressable>
      <View style={styles.text}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  hit: { width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' },
  box: { width: 24, height: 24, borderRadius: radius.sm / 2, borderWidth: 2, borderColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  boxChecked: { backgroundColor: colors.primary },
  tick: { color: colors.onPrimary, fontWeight: '800', fontSize: 16 },
  text: { flex: 1, paddingLeft: spacing.xs },
});
