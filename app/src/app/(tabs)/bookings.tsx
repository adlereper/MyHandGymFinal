import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BookingCard } from '@/components/BookingCard';
import { Button } from '@/components/Button';
import { MyBooking, splitBookings } from '@/domain/bookings';
import { fetchMyBookings } from '@/services/bookings';
import { es } from '@/strings/es';
import { colors, font, spacing } from '@/theme';

export default function BookingsScreen() {
  const router = useRouter();
  const [items, setItems] = useState<MyBooking[]>([]);
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [now, setNow] = useState(() => Date.now());

  const load = useCallback(() => {
    const t = Date.now();
    fetchMyBookings().then((b) => {
      if (b) setItems(b);
      setNow(t);
      setState(b ? 'ready' : 'error');
    });
  }, []);
  useFocusEffect(load);

  function retry() {
    setState('loading');
    load();
  }

  const { upcoming, history } = splitBookings(items, now);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text accessibilityRole="header" style={styles.title}>{es.bookings.title}</Text>
        {state === 'loading' ? <ActivityIndicator color={colors.primary} accessibilityLabel={es.common.loading} /> : null}
        {state === 'error' ? (
          <View style={styles.gap}>
            <Text style={styles.error}>{es.bookings.loadError}</Text>
            <Button label={es.common.retry} variant="secondary" onPress={retry} />
          </View>
        ) : null}
        {state === 'ready' && items.length === 0 ? (
          <View style={styles.gap}>
            <Text style={styles.muted}>{es.bookings.empty}</Text>
            <Button label={es.bookings.seeClasses} onPress={() => router.push('/(tabs)/classes')} />
          </View>
        ) : null}
        {state === 'ready' && upcoming.length > 0 ? (
          <View style={styles.gap}>
            <Text accessibilityRole="header" style={styles.section}>{es.bookings.upcoming}</Text>
            {upcoming.map((b) => <BookingCard key={b.booking_id} item={b} nowMs={now} onPress={() => router.push({ pathname: '/reserva/[id]', params: { id: b.booking_id } })} />)}
          </View>
        ) : null}
        {state === 'ready' && history.length > 0 ? (
          <View style={styles.gap}>
            <Text accessibilityRole="header" style={styles.section}>{es.bookings.history}</Text>
            {history.map((b) => <BookingCard key={b.booking_id} item={b} nowMs={now} onPress={() => router.push({ pathname: '/reserva/[id]', params: { id: b.booking_id } })} />)}
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { padding: spacing.md, gap: spacing.lg, paddingBottom: spacing.xl },
  title: { color: colors.text, fontSize: font.title, fontWeight: '700' },
  gap: { gap: spacing.sm },
  section: { color: colors.primary, fontSize: font.subtitle, fontWeight: '800' },
  muted: { color: colors.textMuted, fontSize: font.body },
  error: { color: colors.error, fontSize: font.body },
});
