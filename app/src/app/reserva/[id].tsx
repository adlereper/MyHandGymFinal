import { Stack, useLocalSearchParams } from 'expo-router';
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

import { BookingQr } from '@/components/BookingQr';
import { Button } from '@/components/Button';
import { classImages } from '@/content/classImages';
import {
  bookingStatusLabel,
  MyBooking,
  refundDeadlineIso,
  refundStatus,
} from '@/domain/bookings';
import { costLabel } from '@/domain/catalog';
import { formatTime, longDate, shortDate } from '@/domain/time';
import { cancelBooking, fetchBooking } from '@/services/bookings';
import { es } from '@/strings/es';
import { colors, font, radius, spacing } from '@/theme';

export default function BookingDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [booking, setBooking] = useState<MyBooking | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'error' | 'missing'>(
    'loading',
  );
  const [now, setNow] = useState(() => Date.now());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState('');

  const apply = useCallback((b: MyBooking | null | undefined, t: number) => {
    setNow(t);
    if (b === undefined) return setState('error');
    setBooking(b);
    setState(b ? 'ready' : 'missing');
  }, []);

  const load = useCallback(() => {
    const t = Date.now();
    return fetchBooking(String(id)).then((b) => ({ b, t }));
  }, [id]);

  useEffect(() => {
    let alive = true;
    load().then(({ b, t }) => alive && apply(b, t));
    return () => {
      alive = false;
    };
  }, [load, apply]);

  function retry() {
    setState('loading');
    load().then(({ b, t }) => apply(b, t));
  }

  function askToCancel() {
    if (!booking || busy) return;
    const refundable = refundStatus(booking, now) === 'refundable';
    Alert.alert(
      refundable
        ? es.bookings.cancel.titleRefund
        : es.bookings.cancel.titleNoRefund,
      refundable
        ? `${booking.name} · ${longDate(booking.starts_at)}, ${formatTime(booking.starts_at)}\n\nRecibirás ${costLabel(booking.cost_credits)} de vuelta.`
        : `${booking.name} · ${longDate(booking.starts_at)}, ${formatTime(booking.starts_at)}\n\n${es.bookings.cancel.late}`,
      [
        { text: es.bookings.cancel.keep, style: 'cancel' },
        {
          text: es.bookings.cancel.confirmButton,
          style: 'destructive',
          onPress: doCancel,
        },
      ],
    );
  }

  async function doCancel() {
    if (!booking || busy) return;
    setBusy(true);
    setError('');
    const result = await cancelBooking(booking.booking_id);
    if (result.ok) {
      setDone(
        result.refunded
          ? `${es.bookings.cancel.doneRefund} ${costLabel(result.credits)}.`
          : es.bookings.cancel.doneNoRefund,
      );
    } else {
      setError(result.message);
    }
    const fresh = await load(); // muestra el estado real, también si algo falló
    apply(fresh.b, fresh.t);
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
        <Text style={styles.error}>{es.bookings.loadError}</Text>
        <Button label={es.common.retry} variant="secondary" onPress={retry} />
      </View>
    );
  }
  if (!booking)
    return (
      <View style={styles.center}>
        <Text style={styles.muted}>{es.bookings.detailNotFound}</Text>
      </View>
    );

  const status = refundStatus(booking, now);
  const deadline = refundDeadlineIso(booking.starts_at);
  const cancellable =
    status === 'refundable' || status === 'late' || status === 'noRefund';

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.container}>
      <Stack.Screen options={{ title: booking.name }} />
      <Image
        source={classImages[booking.slug]}
        accessibilityLabel={`Clase de ${booking.name}`}
        style={styles.image}
        resizeMode="cover"
      />
      <View style={styles.body}>
        <Text accessibilityRole="header" style={styles.title}>
          {booking.name}
        </Text>
        <Text
          style={[styles.status, status === 'cancelled' && styles.cancelled]}
        >
          {bookingStatusLabel(booking, now)}
        </Text>
        <Text style={styles.when}>
          {longDate(booking.starts_at)}, {formatTime(booking.starts_at)}
        </Text>
        <View style={styles.facts}>
          <Fact
            label={es.classes.duration}
            value={`${booking.duration_min} min`}
          />
          <Fact label={es.classes.instructor} value={booking.instructor} />
          <Fact
            label={es.classes.cost}
            value={costLabel(booking.cost_credits)}
          />
        </View>

        {cancellable ? <BookingQr token={booking.qr_token} /> : null}

        {done ? (
          <Text accessibilityLiveRegion="polite" style={styles.success}>
            {done}
          </Text>
        ) : null}
        {error ? (
          <Text accessibilityLiveRegion="polite" style={styles.error}>
            {error}
          </Text>
        ) : null}

        {status === 'refundable' ? (
          <Text style={styles.note}>
            {es.bookings.cancel.refundable} {shortDate(deadline)},{' '}
            {formatTime(deadline)}.
          </Text>
        ) : null}
        {status === 'late' ? (
          <Text style={styles.warning}>{es.bookings.cancel.late}</Text>
        ) : null}
        {status === 'noRefund' ? (
          <Text style={styles.warning}>{es.bookings.cancel.noRefund}</Text>
        ) : null}
        {status === 'started' ? (
          <Text style={styles.note}>{es.bookings.cancel.started}</Text>
        ) : null}
        {status === 'cancelled' && !done ? (
          <Text style={styles.note}>{es.bookings.cancel.cancelledInfo}</Text>
        ) : null}

        {cancellable ? (
          <Button
            label={busy ? es.common.loading : es.bookings.cancel.button}
            variant="danger"
            onPress={askToCancel}
            disabled={busy}
          />
        ) : null}
      </View>
    </ScrollView>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.fact}>
      <Text style={styles.factLabel}>{label}</Text>
      <Text style={styles.factValue}>{value}</Text>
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
  image: { width: '100%', height: 260 },
  body: { padding: spacing.lg, gap: spacing.sm },
  title: { color: colors.text, fontSize: font.title, fontWeight: '800' },
  status: { color: colors.success, fontSize: font.body, fontWeight: '800' },
  cancelled: { color: colors.error },
  when: { color: colors.text, fontSize: font.body },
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
  note: { color: colors.textMuted, fontSize: font.body },
  warning: { color: colors.warning, fontSize: font.body, fontWeight: '700' },
  success: { color: colors.success, fontSize: font.body, fontWeight: '800' },
  error: { color: colors.error, fontSize: font.body, fontWeight: '700' },
  muted: { color: colors.textMuted, fontSize: font.body },
});
