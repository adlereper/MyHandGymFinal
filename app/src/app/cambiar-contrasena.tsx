import { useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';

import { Button } from '@/components/Button';
import { TextField } from '@/components/TextField';
import { passwordProblems } from '@/domain/validation';
import { useSession } from '@/hooks/useSession';
import { changePassword } from '@/services/auth';
import { es } from '@/strings/es';
import { colors, font, spacing } from '@/theme';

export default function ChangePassword() {
  const { session } = useSession();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [repeat, setRepeat] = useState('');
  const [errors, setErrors] = useState<{ current?: string; next?: string; repeat?: string; form?: string }>({});
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  async function save() {
    if (busy) return;
    setDone(false);
    const e: typeof errors = {};
    if (current === '') e.current = es.auth.errors.needPassword;
    const problems = passwordProblems(next);
    if (problems.length > 0) e.next = problems.join(' · ');
    else if (next !== repeat) e.repeat = es.changePassword.mismatch;
    setErrors(e);
    if (Object.keys(e).length > 0) return;

    setBusy(true);
    const result = await changePassword(session?.user.email ?? '', current, next);
    setBusy(false);
    if (!result.ok) return setErrors({ form: result.message });
    setCurrent('');
    setNext('');
    setRepeat('');
    setDone(true);
  }

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <TextField label={es.changePassword.current} value={current} onChangeText={setCurrent} secure autoCapitalize="none" autoComplete="current-password" error={errors.current} />
      <TextField label={es.changePassword.next} value={next} onChangeText={setNext} secure autoCapitalize="none" autoComplete="new-password" error={errors.next} />
      <TextField label={es.changePassword.repeat} value={repeat} onChangeText={setRepeat} secure autoCapitalize="none" autoComplete="new-password" error={errors.repeat} />
      {errors.form ? <Text accessibilityLiveRegion="polite" style={styles.error}>{errors.form}</Text> : null}
      {done ? <Text accessibilityLiveRegion="polite" style={styles.success}>{es.changePassword.success}</Text> : null}
      <Button label={busy ? es.common.loading : es.changePassword.save} onPress={save} disabled={busy} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.bg },
  container: { padding: spacing.lg, gap: spacing.md },
  error: { color: colors.error, fontSize: font.small },
  success: { color: colors.success, fontSize: font.body, fontWeight: '700' },
});
