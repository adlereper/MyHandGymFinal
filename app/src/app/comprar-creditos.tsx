import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { PackageCard } from '@/components/PackageCard';
import { newIdempotencyKey, PackageItem } from '@/domain/credits';
import { shortDate } from '@/domain/time';
import { fetchPackages, purchasePackage } from '@/services/credits';
import { es } from '@/strings/es';
import { colors, font, radius, spacing } from '@/theme';

export default function BuyCredits() {
  const router = useRouter();
  const [packages, setPackages] = useState<PackageItem[]>([]);
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [selected, setSelected] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState<{ credits: number; expiresAt: string } | null>(null);
  const keyRef = useRef(newIdempotencyKey());

  useEffect(() => {
    let alive = true;
    fetchPackages().then((p) => {
      if (!alive) return;
      if (p) setPackages(p);
      setState(p ? 'ready' : 'error');
    });
    return () => {
      alive = false;
    };
  }, []);

  function retry() {
    setState('loading');
    fetchPackages().then((p) => {
      if (p) setPackages(p);
      setState(p ? 'ready' : 'error');
    });
  }

  function choose(id: string) {
    setSelected(id);
    setError('');
    keyRef.current = newIdempotencyKey(); // otro paquete = otra compra
  }

  async function confirm() {
    if (busy || !selected) return;
    setBusy(true);
    setError('');
    // Si falla y se reintenta, se reutiliza la misma clave: el servidor no duplica la compra.
    const result = await purchasePackage(selected, keyRef.current);
    setBusy(false);
    if (!result.ok) return setError(result.message);
    setDone({ credits: result.credits, expiresAt: result.expiresAt });
    keyRef.current = newIdempotencyKey();
  }

  if (done) {
    return (
      <View style={styles.center}>
        <Text accessibilityLiveRegion="polite" style={styles.successTitle}>{es.credits.success}</Text>
        <Text style={styles.successText}>+{done.credits} {es.credits.total.split(' ')[0]} · {es.credits.expiresOn} {shortDate(done.expiresAt)}</Text>
        <Button label={es.credits.seeBalance} onPress={() => router.replace('/saldo')} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.container}>
      <View style={styles.notice}><Text style={styles.noticeText}>{es.credits.simulatedNotice}</Text></View>
      {state === 'loading' ? <ActivityIndicator color={colors.primary} accessibilityLabel={es.common.loading} /> : null}
      {state === 'error' ? (
        <View style={styles.gap}>
          <Text style={styles.error}>{es.credits.packagesError}</Text>
          <Button label={es.common.retry} variant="secondary" onPress={retry} />
        </View>
      ) : null}
      {state === 'ready' ? (
        <View style={styles.gap} accessibilityRole="radiogroup">
          {packages.map((p) => (
            <PackageCard key={p.id} item={p} selected={selected === p.id} onPress={() => choose(p.id)} />
          ))}
        </View>
      ) : null}
      {error ? <Text accessibilityLiveRegion="polite" style={styles.error}>{error}</Text> : null}
      {state === 'ready' ? <Button label={busy ? es.common.loading : selected ? es.credits.confirm : es.credits.choose} onPress={confirm} disabled={busy || !selected} /> : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.bg },
  container: { padding: spacing.lg, gap: spacing.md },
  center: { flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center', gap: spacing.md, padding: spacing.lg },
  gap: { gap: spacing.sm },
  notice: { backgroundColor: colors.brand, borderRadius: radius.md, padding: spacing.md },
  noticeText: { color: colors.onBrand, fontSize: font.small, fontWeight: '700', textAlign: 'center' },
  error: { color: colors.error, fontSize: font.small },
  successTitle: { color: colors.success, fontSize: font.title, fontWeight: '800', textAlign: 'center' },
  successText: { color: colors.text, fontSize: font.body, textAlign: 'center' },
});
