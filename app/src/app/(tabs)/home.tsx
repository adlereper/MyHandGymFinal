import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { ClassCard } from '@/components/ClassCard';
import { SuggestionCard } from '@/components/SuggestionCard';
import { SessionItem } from '@/domain/catalog';
import { fallbackSessions, Recommendation } from '@/domain/recommendations';
import { fetchUpcomingSessions } from '@/services/classes';
import { fetchRecommendations } from '@/services/recommendations';
import { expiringSoon, Lot, summarizeBalance } from '@/domain/credits';
import { shortDate } from '@/domain/time';
import { getProfile } from '@/services/auth';
import { fetchActiveLots } from '@/services/credits';
import { es } from '@/strings/es';
import { colors, font, radius, spacing } from '@/theme';

type RecState =
  | { status: 'loading' }
  | { status: 'ready'; personalized: boolean; items: Recommendation[] }
  | { status: 'fallback'; items: SessionItem[] }
  | { status: 'none' };

export default function HomeScreen() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [lots, setLots] = useState<Lot[] | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [recs, setRecs] = useState<RecState>({ status: 'loading' });

  const load = useCallback(() => {
    const t = Date.now();
    fetchActiveLots(t).then((l) => {
      setLots(l);
      setNow(t);
    });
    getProfile().then((p) => setName(p?.full_name.split(' ')[0] ?? ''));
    // Si el recomendador falla, Inicio se carga igual con las próximas clases, sin etiqueta de IA (HU-12 CA4).
    fetchRecommendations().then((r) => {
      if (r)
        return setRecs({
          status: 'ready',
          personalized: r.personalized,
          items: r.items,
        });
      fetchUpcomingSessions(t).then((list) =>
        setRecs(
          list
            ? { status: 'fallback', items: fallbackSessions(list) }
            : { status: 'none' },
        ),
      );
    });
  }, []);
  useFocusEffect(load);

  const { total } = summarizeBalance(lots ?? [], now);
  const soon = lots ? expiringSoon(lots, now) : null;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text accessibilityRole="header" style={styles.title}>
          {name ? `${es.credits.hello}, ${name}` : es.tabs.home}
        </Text>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${es.credits.yourBalance}: ${total} ${es.credits.total}`}
          onPress={() => router.push('/saldo')}
          style={styles.balance}
        >
          <Text style={styles.balanceLabel}>{es.credits.yourBalance}</Text>
          <Text style={styles.balanceNumber}>
            {lots === null ? '…' : total}
          </Text>
          <Text style={styles.balanceLabel}>{es.credits.total}</Text>
        </Pressable>

        {soon ? (
          <View style={styles.warning} accessibilityRole="alert">
            <Text style={styles.warningTitle}>{es.credits.expiringSoon}</Text>
            <Text style={styles.warningText}>
              {soon.credits} {soon.credits === 1 ? 'crédito' : 'créditos'}{' '}
              {es.credits.expiresOn} {shortDate(soon.firstExpiresAt)}
            </Text>
          </View>
        ) : null}

        <Button
          label={es.credits.buy}
          onPress={() => router.push('/comprar-creditos')}
        />

        {recs.status === 'loading' ? (
          <ActivityIndicator
            color={colors.primary}
            accessibilityLabel={es.common.loading}
          />
        ) : null}

        {recs.status === 'ready' ? (
          <View style={styles.section}>
            <Text accessibilityRole="header" style={styles.sectionTitle}>
              {recs.personalized ? es.recs.titleAi : es.recs.titlePopular}
            </Text>
            {!recs.personalized ? (
              <Text style={styles.hint}>{es.recs.popularHint}</Text>
            ) : null}
            {recs.items.length === 0 ? (
              <Text style={styles.hint}>{es.recs.none}</Text>
            ) : null}
            {recs.items.map((r) => (
              <SuggestionCard
                key={r.session_id}
                item={r}
                nowMs={now}
                showAiLabel={recs.personalized}
                onPress={() =>
                  router.push({
                    pathname: '/clase/[id]',
                    params: { id: r.session_id, rec: '1' },
                  })
                }
              />
            ))}
          </View>
        ) : null}

        {recs.status === 'fallback' && recs.items.length > 0 ? (
          <View style={styles.section}>
            <Text accessibilityRole="header" style={styles.sectionTitle}>
              {es.recs.titleFallback}
            </Text>
            {recs.items.map((c) => (
              <ClassCard
                key={c.id}
                item={c}
                onPress={() =>
                  router.push({ pathname: '/clase/[id]', params: { id: c.id } })
                }
              />
            ))}
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { padding: spacing.md, gap: spacing.md },
  title: { color: colors.text, fontSize: font.title, fontWeight: '700' },
  balance: {
    backgroundColor: colors.brand,
    borderRadius: radius.lg,
    padding: spacing.lg,
    alignItems: 'center',
    minHeight: 44,
  },
  balanceLabel: { color: colors.onBrand, fontSize: font.body },
  balanceNumber: { color: colors.onBrand, fontSize: 56, fontWeight: '800' },
  warning: {
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.warning,
    padding: spacing.md,
    gap: 2,
    backgroundColor: colors.surface,
  },
  section: { gap: spacing.sm, marginTop: spacing.sm },
  sectionTitle: {
    color: colors.text,
    fontSize: font.subtitle,
    fontWeight: '800',
  },
  hint: { color: colors.textMuted, fontSize: font.small },
  warningTitle: {
    color: colors.warning,
    fontSize: font.body,
    fontWeight: '800',
  },
  warningText: { color: colors.text, fontSize: font.body },
});
