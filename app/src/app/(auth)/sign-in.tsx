import { useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { TextField } from '@/components/TextField';
import { isValidEmail } from '@/domain/validation';
import { signIn } from '@/services/auth';
import { es } from '@/strings/es';
import { colors, font, spacing } from '@/theme';

export default function SignIn() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({});
  const [busy, setBusy] = useState(false);

  async function submit() {
    if (busy) return;
    const next: typeof errors = {};
    if (!isValidEmail(email)) next.email = es.auth.errors.invalidEmail;
    if (password === '') next.password = es.auth.errors.needPassword;
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    setBusy(true);
    const result = await signIn(email, password);
    setBusy(false);
    if (!result.ok) setErrors({ form: result.message });
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <Text accessibilityRole="header" style={styles.title}>{es.auth.signInTitle}</Text>
          <TextField label={es.auth.email} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoComplete="email" error={errors.email} />
          <TextField label={es.auth.password} value={password} onChangeText={setPassword} secure autoCapitalize="none" autoComplete="current-password" error={errors.password} />
          {errors.form ? <Text accessibilityLiveRegion="polite" style={styles.error}>{errors.form}</Text> : null}
          <Button label={busy ? es.common.loading : es.auth.signInButton} onPress={submit} disabled={busy} />
          <Button label={es.auth.noAccount} variant="secondary" onPress={() => router.replace('/(auth)/sign-up')} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { padding: spacing.lg, gap: spacing.md },
  title: { color: colors.text, fontSize: font.title, fontWeight: '800' },
  error: { color: colors.error, fontSize: font.small },
});
