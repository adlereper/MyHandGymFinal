import { Redirect } from 'expo-router';

import { useSession } from '@/hooks/useSession';

// Decide a dónde ir al abrir la app: pestañas si hay sesión, bienvenida si no (HU-02 CA4).
export default function Index() {
  const { session } = useSession();
  return <Redirect href={session ? '/(tabs)/home' : '/(auth)/welcome'} />;
}
