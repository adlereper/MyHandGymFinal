import { Link, useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { es } from '@/strings/es';
import { colors, font, spacing } from '@/theme';

export default function Welcome() {
  const router = useRouter();
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.hero}>
        <Text style={styles.logo}>{es.appName}</Text>
        <Text style={styles.tagline}>{es.welcome.tagline}</Text>
      </View>
      <View style={styles.actions}>
        <Button
          label={es.welcome.createAccount}
          onPress={() => router.push('/(auth)/sign-up')}
        />
        <Button
          label={es.welcome.signIn}
          variant="secondary"
          onPress={() => router.push('/(auth)/sign-in')}
        />
        <Text style={styles.notice}>{es.common.academicNotice}</Text>
        <Text style={styles.notice}>
          <Link href="/documento/terminos" style={styles.link}>
            {es.auth.terms}
          </Link>
          {'  ·  '}
          <Link href="/documento/privacidad" style={styles.link}>
            {es.auth.privacy}
          </Link>
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
    padding: spacing.lg,
    justifyContent: 'space-between',
  },
  hero: { flex: 1, justifyContent: 'center', gap: spacing.sm },
  logo: { color: colors.primary, fontSize: 40, fontWeight: '800' },
  tagline: { color: colors.text, fontSize: font.subtitle },
  actions: { gap: spacing.md },
  link: {
    color: colors.primary,
    textDecorationLine: 'underline',
    fontWeight: '700',
  },
  notice: {
    color: colors.textMuted,
    fontSize: font.small,
    textAlign: 'center',
  },
});
