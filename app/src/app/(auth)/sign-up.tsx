import { Link, useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { Checkbox } from '@/components/Checkbox';
import { TextField } from '@/components/TextField';
import { isValidEmail, passwordProblems } from '@/domain/validation';
import { signUp } from '@/services/auth';
import { es } from '@/strings/es';
import { colors, font, spacing } from '@/theme';

type Errors = { name?: string; email?: string; password?: string; accept?: string; form?: string };

export default function SignUp() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [accepted, setAccepted] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [info, setInfo] = useState('');

  const missing = passwordProblems(password);

  async function submit() {
    if (busy) return;
    const next: Errors = {};
    if (name.trim() === '') next.name = es.auth.errors.nameRequired;
    if (!isValidEmail(email)) next.email = es.auth.errors.invalidEmail;
    if (missing.length > 0) next.password = missing.join(' · ');
    if (!accepted) next.accept = es.auth.errors.mustAccept;
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setBusy(true);
    const result = await signUp(name, email, password);
    setBusy(false);
    if (!result.ok) return setErrors({ form: result.message });
    if (result.needsConfirmation) setInfo(es.auth.confirmEmail);
    // Con sesión activa, el guardián de rutas del layout lleva a las pestañas.
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <Text accessibilityRole="header" style={styles.title}>{es.auth.signUpTitle}</Text>
          <TextField label={es.auth.name} value={name} onChangeText={setName} autoCapitalize="words" autoComplete="name" error={errors.name} />
          <TextField label={es.auth.email} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoComplete="email" error={errors.email} />
          <TextField label={es.auth.password} value={password} onChangeText={setPassword} secure autoCapitalize="none" autoComplete="new-password" error={errors.password} />
          {password.length > 0 && missing.length > 0 ? (
            <Text style={styles.hint}>{es.auth.rulesIntro} {missing.join(', ').toLowerCase()}</Text>
          ) : null}

          <View>
            <Checkbox checked={accepted} onChange={setAccepted} accessibilityLabel={`${es.auth.acceptPrefix}${es.auth.terms}${es.auth.and}${es.auth.privacy}`}>
              <Text style={styles.legal}>
                {es.auth.acceptPrefix}
                <Link href="/documento/terminos" style={styles.link}>{es.auth.terms}</Link>
                {es.auth.and}
                <Link href="/documento/privacidad" style={styles.link}>{es.auth.privacy}</Link>
              </Text>
            </Checkbox>
            {errors.accept ? <Text style={styles.error}>{errors.accept}</Text> : null}
          </View>

          {errors.form ? <Text accessibilityLiveRegion="polite" style={styles.error}>{errors.form}</Text> : null}
          {info ? <Text style={styles.info}>{info}</Text> : null}
          <Button label={busy ? es.common.loading : es.auth.signUpButton} onPress={submit} disabled={busy} />
          <Button label={es.auth.haveAccount} variant="secondary" onPress={() => router.replace('/(auth)/sign-in')} />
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
  hint: { color: colors.warning, fontSize: font.small },
  legal: { color: colors.text, fontSize: font.small, lineHeight: 20 },
  link: { color: colors.primary, textDecorationLine: 'underline', fontWeight: '700' },
  error: { color: colors.error, fontSize: font.small },
  info: { color: colors.success, fontSize: font.small },
});
