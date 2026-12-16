import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { getProfile, Profile, signOut } from '@/services/auth';
import { es } from '@/strings/es';
import { colors, font, radius, spacing } from '@/theme';

export default function ProfileScreen() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');

  const apply = useCallback((p: Profile | null) => {
    setProfile(p);
    setState(p ? 'ready' : 'error');
  }, []);

  useEffect(() => {
    let alive = true;
    getProfile().then((p) => alive && apply(p));
    return () => {
      alive = false;
    };
  }, [apply]);

  function retry() {
    setState('loading');
    getProfile().then(apply);
  }

  async function logout() {
    await signOut(); // AuthRedirect (layout raíz) lleva a la bienvenida al cambiar la sesión
  }

  return (
    <Screen title={es.tabs.profile}>
      {state === 'loading' ? (
        <Text style={styles.muted}>{es.common.loading}</Text>
      ) : null}
      {state === 'error' ? (
        <View style={styles.gap}>
          <Text style={styles.error}>{es.profile.loadError}</Text>
          <Button label={es.common.retry} variant="secondary" onPress={retry} />
        </View>
      ) : null}
      {profile ? (
        <View style={styles.card}>
          <Text style={styles.name}>{profile.full_name}</Text>
          <Text style={styles.muted}>{profile.email}</Text>
        </View>
      ) : null}
      <Button
        label={es.profile.info}
        variant="secondary"
        onPress={() => router.push('/informacion')}
      />
      <Button
        label={es.profile.changePassword}
        variant="secondary"
        onPress={() => router.push('/cambiar-contrasena')}
      />
      <Button label={es.profile.signOut} onPress={logout} />
      <View style={styles.danger}>
        <Button
          label={es.account.deleteButton}
          variant="danger"
          onPress={() => router.push('/eliminar-cuenta')}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  gap: { gap: spacing.sm },
  danger: { marginTop: spacing.lg },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: spacing.xs,
  },
  name: { color: colors.text, fontSize: font.subtitle, fontWeight: '700' },
  muted: { color: colors.textMuted, fontSize: font.body },
  error: { color: colors.error, fontSize: font.body },
});
