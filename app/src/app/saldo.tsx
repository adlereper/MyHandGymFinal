import { useRouter, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { expiryText, Lot, summarizeBalance } from '@/domain/credits';
import { fetchActiveLots } from '@/services/credits';
import { es } from '@/strings/es';
import { colors, font, radius, spacing } from '@/theme';

export default function Balance() {
  const router = useRouter();
  const [lots, setLots] = useState<Lot[]>([]);
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [now, setNow] = useState(() => Date.now());

  const load = useCallback(() => {
    const t = Date.now();
    fetchActiveLots(t).then((l) => {
      if (l) setLots(l);
      setNow(t);
      setState(l ? 'ready' : 'error');
    });
  }, []);

  // Se recarga cada vez que la pantalla vuelve a estar visible (por ejemplo, después de comprar).
  useFocusEffect(load);

  function retry() {
    setState('loading');
    load();
  }

  const { total, lots: valid } = summarizeBalance(lots, now);

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.container}>
      {state === 'loading' ? <ActivityIndicator color={colors.primary} accessibilityLabel={es.common.loading} /> : null}
      {state === 'error' ? (
        <View style={styles.gap}>
          <Text style={styles.error}>{es.credits.loadError}</Text>
          <Button label={es.common.retry} variant="secondary" onPress={retry} />
        </View>
      ) : null}
      {state === 'ready' ? (
        <>
          <View style={styles.total} accessibilityLabel={`${total} ${es.credits.total}`}>
            <Text style={styles.totalNumber}>{total}</Text>
            <Text style={styles.totalLabel}>{es.credits.total}</Text>
          </View>
          {valid.length === 0 ? <Text style={styles.muted}>{es.credits.noCredits}</Text> : null}
          {valid.map((l) => (
            <View key={l.id} style={styles.lot}>
              <Text style={styles.lotCredits}>{l.credits_remaining} {l.credits_remaining === 1 ? 'crédito' : 'créditos'}</Text>
              <Text style={styles.lotExpiry}>{expiryText(l.expires_at, now)}</Text>
            </View>
          ))}
          <Button label={es.credits.buy} onPress={() => router.push('/comprar-creditos')} />
        </>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.bg },
  container: { padding: spacing.lg, gap: spacing.md },
  gap: { gap: spacing.sm },
  total: { backgroundColor: colors.brand, borderRadius: radius.lg, padding: spacing.lg, alignItems: 'center' },
  totalNumber: { color: colors.onBrand, fontSize: 56, fontWeight: '800' },
  totalLabel: { color: colors.onBrand, fontSize: font.body },
  lot: { backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md, gap: 2, borderWidth: 1, borderColor: colors.border },
  lotCredits: { color: colors.text, fontSize: font.subtitle, fontWeight: '700' },
  lotExpiry: { color: colors.textMuted, fontSize: font.small },
  muted: { color: colors.textMuted, fontSize: font.body, textAlign: 'center' },
  error: { color: colors.error, fontSize: font.body },
});
