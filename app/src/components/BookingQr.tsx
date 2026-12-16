import { StyleSheet, Text, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';

import { qrPayload, shortCode } from '@/domain/qr';
import { es } from '@/strings/es';
import { colors, font, radius, spacing } from '@/theme';

// El QR va en negro sobre blanco con margen, que es lo que mejor leen las cámaras.
export function BookingQr({ token }: { token: string }) {
  const code = shortCode(token);
  return (
    <View style={styles.wrap}>
      <Text accessibilityRole="header" style={styles.title}>
        {es.qr.title}
      </Text>
      <View
        accessible
        accessibilityLabel={`${es.qr.title}. ${es.qr.code} ${code}`}
        style={styles.box}
      >
        <QRCode
          value={qrPayload(token)}
          size={190}
          color="#000000"
          backgroundColor="#FFFFFF"
        />
      </View>
      <Text style={styles.code}>
        {es.qr.code}: {code}
      </Text>
      <Text style={styles.hint}>{es.qr.hint}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginTop: spacing.sm,
  },
  title: { color: colors.text, fontSize: font.subtitle, fontWeight: '800' },
  box: {
    backgroundColor: '#FFFFFF',
    padding: spacing.md,
    borderRadius: radius.md,
  },
  code: {
    color: colors.text,
    fontSize: font.body,
    fontWeight: '800',
    letterSpacing: 2,
  },
  hint: { color: colors.textMuted, fontSize: font.small, textAlign: 'center' },
});
