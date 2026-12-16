import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Button } from '@/components/Button';
import { classImages } from '@/content/classImages';
import { costLabel, SessionItem, spotsLabel } from '@/domain/catalog';
import { formatTime, longDate } from '@/domain/time';
import { MyBooking } from '@/domain/bookings';
import { bookSession, fetchActiveBookingForSession } from '@/services/bookings';
import { fetchSession } from '@/services/classes';
import { es } from '@/strings/es';
import { colors, font, radius, spacing } from '@/theme';

export default function ClassDetail() {
  const router = useRouter();
  const { id, rec } = useLocalSearchParams<{ id: string; rec?: string }>();
  const [item, setItem] = useState<SessionItem | null>(null);
  const [booking, setBooking] = useState<MyBooking | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'error' | 'missing'>(
    'loading',
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<{
    message: string;
    needsCredits: boolean;
  } | null>(null);
  const [justBooked, setJustBooked] = useState(false);

  const apply = useCallback(
    (data: SessionItem | null | undefined, mine: MyBooking | null) => {
      if (data === undefined) return setState('error');
      setItem(data);
      setBooking(mine);
      setState(data ? 'ready' : 'missing');
    },
    [],
  );

  const load = useCallback(
    () =>
      Promise.all([
        fetchSession(String(id)),
        fetchActiveBookingForSession(String(id)),
      ]).then(([d, mine]) => ({ d, mine })),
    [id],
  );

  useEffect(() => {
    let alive = true;
    load().then(({ d, mine }) => alive && apply(d, mine));
    return () => {
      alive = false;
    };
  }, [load, apply]);

  function retry() {
    setState('loading');
    load().then(({ d, mine }) => apply(d, mine));
  }

  function askToBook() {
    if (!item || busy) return;
    Alert.alert(
      es.bookings.confirmTitle,
      `${item.name} · ${longDate(item.starts_at)}, ${formatTime(item.starts_at)}\n\nSe descontarán ${costLabel(item.cost_credits)} de tu saldo. ${es.bookings.refundNote}`,
      [
        { text: es.bookings.confirmCancel, style: 'cancel' },
        { text: es.bookings.reserve, onPress: book },
      ],
    );
  }

  async function book() {
    if (!item || busy) return;
    setBusy(true);
    setError(null);
    const result = await bookSession(item.id, rec === '1'); // rec=1: la clase llegó desde una sugerencia de Inicio
    if (!result.ok) {
      setBusy(false);
      setError({ message: result.message, needsCredits: result.needsCredits });
      // Si la clase se llenó o cambió, refresca los cupos.
      const fresh = await load();
      apply(fresh.d, fresh.mine);
      return;
    }
    const fresh = await load();
    apply(fresh.d, fresh.mine);
    setJustBooked(true);
    setBusy(false);
  }

  if (state === 'loading')
    return (
      <View style={styles.center}>
        <ActivityIndicator
          color={colors.primary}
          accessibilityLabel={es.common.loading}
        />
      </View>
    );
  if (state === 'error') {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{es.classes.loadError}</Text>
        <Button label={es.common.retry} variant="secondary" onPress={retry} />
      </View>
    );
  }
  if (!item)
    return (
      <View style={styles.center}>
        <Text style={styles.muted}>{es.classes.notFound}</Text>
      </View>
    );

  const full = item.free_spots <= 0;
  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.container}>
      <Stack.Screen options={{ title: item.name }} />
      <Image
        source={classImages[item.slug]}
        accessibilityLabel={`Clase de ${item.name}`}
        style={styles.image}
        resizeMode="cover"
      />
      <View style={styles.body}>
        <Text accessibilityRole="header" style={styles.title}>
          {item.name}
        </Text>
        <Text style={styles.tier}>
          {item.tier === 'premium' ? es.classes.premium : es.classes.standard} ·{' '}
          {costLabel(item.cost_credits)}
        </Text>
        <Text style={styles.when}>
          {longDate(item.starts_at)}, {formatTime(item.starts_at)}
        </Text>
        <Text style={styles.text}>{item.description}</Text>
        <View style={styles.facts}>
          <Fact
            label={es.classes.duration}
            value={`${item.duration_min} min`}
          />
          <Fact label={es.classes.instructor} value={item.instructor} />
          <Fact
            label={es.classes.spots}
            value={spotsLabel(item.free_spots)}
            danger={full}
          />
        </View>

        {justBooked ? (
          <Text accessibilityLiveRegion="polite" style={styles.success}>
            {es.bookings.success}
          </Text>
        ) : null}
        {booking && !justBooked ? (
          <Text style={styles.success}>{es.bookings.alreadyBooked}</Text>
        ) : null}
        {error ? (
          <Text accessibilityLiveRegion="polite" style={styles.error}>
            {error.message}
          </Text>
        ) : null}
        {error?.needsCredits ? (
          <Button
            label={es.credits.buy}
            variant="secondary"
            onPress={() => router.push('/comprar-creditos')}
          />
        ) : null}

        {booking ? (
          <Button
            label={es.bookings.seeBookings}
            onPress={() => router.push('/(tabs)/bookings')}
          />
        ) : full ? (
          <Text style={styles.error}>{es.classes.full}</Text>
        ) : (
          <Button
            label={
              busy
                ? es.common.loading
                : `${es.bookings.reserve} · ${costLabel(item.cost_credits)}`
            }
            onPress={askToBook}
            disabled={busy}
          />
        )}
      </View>
    </ScrollView>
  );
}

function Fact({
  label,
  value,
  danger,
}: {
  label: string;
  value: string;
  danger?: boolean;
}) {
  return (
    <View style={styles.fact}>
      <Text style={styles.factLabel}>{label}</Text>
      <Text style={[styles.factValue, danger && styles.error]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.bg },
  container: { paddingBottom: spacing.xl * 2 },
  center: {
    flex: 1,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    padding: spacing.lg,
  },
  image: { width: '100%', height: 320 },
  body: { padding: spacing.lg, gap: spacing.sm },
  title: { color: colors.text, fontSize: font.title, fontWeight: '800' },
  tier: { color: colors.primary, fontSize: font.body, fontWeight: '800' },
  when: { color: colors.text, fontSize: font.body },
  text: {
    color: colors.textMuted,
    fontSize: font.body,
    lineHeight: 23,
    marginTop: spacing.xs,
  },
  facts: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  fact: { flexDirection: 'row', justifyContent: 'space-between' },
  factLabel: { color: colors.textMuted, fontSize: font.body },
  factValue: { color: colors.text, fontSize: font.body, fontWeight: '700' },
  error: { color: colors.error, fontSize: font.body, fontWeight: '700' },
  success: { color: colors.success, fontSize: font.body, fontWeight: '800' },
  muted: { color: colors.textMuted, fontSize: font.body },
});
