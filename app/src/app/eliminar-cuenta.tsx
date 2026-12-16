import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { TextField } from '@/components/TextField';
import { isDeleteConfirmed } from '@/domain/account';
import { splitBookings } from '@/domain/bookings';
import { summarizeBalance } from '@/domain/credits';
import { deleteMyAccount } from '@/services/account';
import { fetchMyBookings } from '@/services/bookings';
import { fetchActiveLots } from '@/services/credits';
import { es } from '@/strings/es';
import { colors, font, radius, spacing } from '@/theme';

export default function DeleteAccount() {
  const [word, setWord] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [loss, setLoss] = useState<{
    credits: number;
    bookings: number;
  } | null>(null);

  // Muestra lo que se perdería; si no se puede consultar, solo se omite ese detalle.
  useEffect(() => {
    let alive = true;
    const now = Date.now();
    Promise.all([fetchActiveLots(now), fetchMyBookings()]).then(
      ([lots, bookings]) => {
        if (!alive || !lots || !bookings) return;
        setLoss({
          credits: summarizeBalance(lots, now).total,
          bookings: splitBookings(bookings, now).upcoming.length,
        });
      },
    );
    return () => {
      alive = false;
    };
  }, []);

  async function remove() {
    if (busy || !isDeleteConfirmed(word)) return;
    setBusy(true);
    setError('');
    const result = await deleteMyAccount();
    setBusy(false);
    // Si salió bien, la sesión local se cerró y la app vuelve sola a la bienvenida.
    if (!result.ok) setError(result.message);
  }

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.warning} accessibilityRole="alert">
        <Text style={styles.warningTitle}>{es.account.warningTitle}</Text>
        <Text style={styles.text}>{es.account.willDelete}</Text>
        {loss && (loss.credits > 0 || loss.bookings > 0) ? (
          <Text style={styles.loss}>
            {es.account.youWillLose} {loss.credits}{' '}
            {loss.credits === 1 ? 'crédito' : 'créditos'} y {loss.bookings}{' '}
            {loss.bookings === 1 ? 'reserva próxima' : 'reservas próximas'}.
          </Text>
        ) : null}
      </View>

      <TextField
        label={es.account.typeWord}
        value={word}
        onChangeText={setWord}
        autoCapitalize="characters"
      />
      {error ? (
        <Text accessibilityLiveRegion="polite" style={styles.error}>
          {error}
        </Text>
      ) : null}
      <Button
        label={
          busy
            ? es.common.loading
            : error
              ? es.account.retry
              : es.account.confirmButton
        }
        variant="danger"
        onPress={remove}
        disabled={busy || !isDeleteConfirmed(word)}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.bg },
  container: { padding: spacing.lg, gap: spacing.md },
  warning: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.error,
    padding: spacing.md,
    gap: spacing.sm,
  },
  warningTitle: {
    color: colors.error,
    fontSize: font.subtitle,
    fontWeight: '800',
  },
  text: { color: colors.text, fontSize: font.body },
  loss: { color: colors.warning, fontSize: font.body, fontWeight: '700' },
  error: { color: colors.error, fontSize: font.small },
});
