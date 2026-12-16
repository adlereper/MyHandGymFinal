import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';

import { es } from '@/strings/es';
import { colors, font, MIN_TOUCH, radius, spacing } from '@/theme';

type Props = Pick<TextInputProps, 'value' | 'onChangeText' | 'keyboardType' | 'autoCapitalize' | 'autoComplete' | 'textContentType'> & {
  label: string;
  error?: string;
  secure?: boolean;
};

export function TextField({ label, error, secure, ...input }: Props) {
  const [hidden, setHidden] = useState(!!secure);
  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.field, error ? styles.fieldError : null]}>
        <TextInput
          {...input}
          accessibilityLabel={label}
          secureTextEntry={hidden}
          placeholderTextColor={colors.textMuted}
          style={styles.input}
        />
        {secure ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={hidden ? es.auth.showPassword : es.auth.hidePassword}
            onPress={() => setHidden((h) => !h)}
            style={styles.toggle}>
            <Text style={styles.toggleText}>{hidden ? 'Ver' : 'Ocultar'}</Text>
          </Pressable>
        ) : null}
      </View>
      {error ? <Text accessibilityLiveRegion="polite" style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.xs },
  label: { color: colors.text, fontSize: font.small, fontWeight: '600' },
  field: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1.5, borderColor: colors.border },
  fieldError: { borderColor: colors.error },
  input: { flex: 1, minHeight: MIN_TOUCH, paddingHorizontal: spacing.md, color: colors.text, fontSize: font.body },
  toggle: { minHeight: MIN_TOUCH, minWidth: MIN_TOUCH, paddingHorizontal: spacing.md, justifyContent: 'center' },
  toggleText: { color: colors.primary, fontSize: font.small, fontWeight: '700' },
  error: { color: colors.error, fontSize: font.small },
});
