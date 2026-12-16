import { Stack, useRouter } from 'expo-router';
import { useEffect, useRef } from 'react';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { SessionProvider, useSession } from '@/hooks/useSession';
import { supabaseConfigured } from '@/services/supabase';
import { es } from '@/strings/es';
import { colors, font, spacing } from '@/theme';

const headerOptions = {
  headerShown: true,
  headerStyle: { backgroundColor: colors.surface },
  headerTintColor: colors.text,
  headerShadowVisible: false,
} as const;

// Lleva al cliente a la pantalla correcta cuando su sesión cambia (iniciar o cerrar sesión).
// No actúa en el primer render: ahí decide la ruta de inicio (src/app/index.tsx).
function AuthRedirect() {
  const { session } = useSession();
  const router = useRouter();
  const hadSession = useRef<boolean | null>(null);
  useEffect(() => {
    const has = session !== null;
    if (hadSession.current !== null && hadSession.current !== has) {
      router.replace(has ? '/(tabs)/home' : '/(auth)/welcome');
    }
    hadSession.current = has;
  }, [session, router]);
  return null;
}

function Navigator() {
  const { session, loading } = useSession();

  if (!supabaseConfigured) {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>{es.setup.title}</Text>
        <Text style={styles.body}>{es.setup.body}</Text>
      </View>
    );
  }
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator
          color={colors.primary}
          accessibilityLabel={es.common.loading}
        />
      </View>
    );
  }

  return (
    <>
      <AuthRedirect />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.bg },
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Protected guard={!session}>
          <Stack.Screen name="(auth)" />
        </Stack.Protected>
        <Stack.Protected guard={!!session}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen
            name="clase/[id]"
            options={{ ...headerOptions, title: '' }}
          />
          <Stack.Screen
            name="reserva/[id]"
            options={{ ...headerOptions, title: '' }}
          />
          <Stack.Screen
            name="informacion"
            options={{ ...headerOptions, title: es.info.title }}
          />
          <Stack.Screen
            name="eliminar-cuenta"
            options={{ ...headerOptions, title: es.account.title }}
          />
          <Stack.Screen
            name="comprar-creditos"
            options={{ ...headerOptions, title: es.credits.buyTitle }}
          />
          <Stack.Screen
            name="saldo"
            options={{ ...headerOptions, title: es.credits.balanceTitle }}
          />
          <Stack.Screen
            name="cambiar-contrasena"
            options={{ ...headerOptions, title: es.changePassword.title }}
          />
        </Stack.Protected>
        <Stack.Screen
          name="documento/[slug]"
          options={{ ...headerOptions, title: '' }}
        />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <SessionProvider>
      <StatusBar style="light" />
      <Navigator />
    </SessionProvider>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
    gap: spacing.md,
  },
  title: {
    color: colors.text,
    fontSize: font.title,
    fontWeight: '700',
    textAlign: 'center',
  },
  body: { color: colors.textMuted, fontSize: font.body, textAlign: 'center' },
});
