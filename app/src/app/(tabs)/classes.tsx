import { useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, ScrollView, SectionList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { Chip } from '@/components/Chip';
import { ClassCard } from '@/components/ClassCard';
import { DayStrip } from '@/components/DayStrip';
import { filterSessions, groupByDay, SessionItem } from '@/domain/catalog';
import { dayLabel, nextDayKeys } from '@/domain/time';
import { CATALOG_DAYS, fetchUpcomingSessions } from '@/services/classes';
import { es } from '@/strings/es';
import { colors, font, spacing } from '@/theme';

export default function ClassesScreen() {
  const router = useRouter();
  const [items, setItems] = useState<SessionItem[]>([]);
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [slug, setSlug] = useState<string | null>(null);
  const [day, setDay] = useState<string | null>(null);
  const [now] = useState(() => Date.now());

  const apply = useCallback((data: SessionItem[] | null) => {
    if (data) setItems(data);
    setState(data ? 'ready' : 'error');
  }, []);

  useEffect(() => {
    let alive = true;
    fetchUpcomingSessions().then((d) => alive && apply(d));
    return () => {
      alive = false;
    };
  }, [apply]);

  function retry() {
    setState('loading');
    fetchUpcomingSessions().then(apply);
  }

  const days = useMemo(() => nextDayKeys(now, CATALOG_DAYS), [now]);
  const types = useMemo(() => {
    const seen = new Map<string, string>();
    items.forEach((s) => seen.set(s.slug, s.name));
    return [...seen.entries()];
  }, [items]);
  const sections = useMemo(
    () => groupByDay(filterSessions(items, { slug, day })).map((g) => ({ title: dayLabel(g.day, now), data: g.data })),
    [items, slug, day, now],
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <Text accessibilityRole="header" style={styles.title}>{es.classes.title}</Text>

      <View style={styles.filters}>
        <Text style={styles.caption}>{es.classes.dayFilter}</Text>
        <DayStrip days={days} nowMs={now} selected={day} onSelect={setDay} />
        <Text style={styles.hint}>{day === null ? es.classes.showingAll : es.classes.dayHint}</Text>

        <Text style={[styles.caption, styles.captionGap]}>{es.classes.typeFilter}</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chips} contentContainerStyle={styles.chipsContent} accessibilityLabel={es.classes.typeFilter}>
          <Chip label={es.classes.allTypes} selected={slug === null} onPress={() => setSlug(null)} />
          {types.map(([s, name]) => (
            <Chip key={s} label={name} selected={slug === s} onPress={() => setSlug(s)} />
          ))}
        </ScrollView>
      </View>
      <View style={styles.divider} />

      {state === 'loading' ? (
        <View style={styles.center}><ActivityIndicator color={colors.primary} accessibilityLabel={es.common.loading} /></View>
      ) : null}
      {state === 'error' ? (
        <View style={styles.center}>
          <Text style={styles.error}>{es.classes.loadError}</Text>
          <Button label={es.common.retry} variant="secondary" onPress={retry} />
        </View>
      ) : null}
      {state === 'ready' ? (
        <SectionList
          sections={sections}
          keyExtractor={(s) => s.id}
          contentContainerStyle={styles.list}
          stickySectionHeadersEnabled={false}
          ListEmptyComponent={<Text style={styles.empty}>{es.classes.empty}</Text>}
          renderSectionHeader={({ section }) => <Text accessibilityRole="header" style={styles.section}>{section.title}</Text>}
          renderItem={({ item }) => (
            <View style={styles.item}>
              <ClassCard item={item} onPress={() => router.push({ pathname: '/clase/[id]', params: { id: item.id } })} />
            </View>
          )}
        />
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  title: { color: colors.text, fontSize: font.title, fontWeight: '700', paddingHorizontal: spacing.md, paddingTop: spacing.md },
  filters: { paddingHorizontal: spacing.md, paddingTop: spacing.md },
  caption: { color: colors.textMuted, fontSize: font.small, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: spacing.sm },
  captionGap: { marginTop: spacing.md },
  hint: { color: colors.textMuted, fontSize: 12, marginTop: spacing.xs },
  chips: { flexGrow: 0 },
  chipsContent: { gap: spacing.sm, paddingRight: spacing.md },
  divider: { height: 1, backgroundColor: colors.border, marginTop: spacing.md },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md, padding: spacing.lg },
  list: { padding: spacing.md, paddingBottom: spacing.xl },
  section: { color: colors.primary, fontSize: font.subtitle, fontWeight: '800', marginTop: spacing.md, marginBottom: spacing.sm },
  item: { marginBottom: spacing.sm },
  empty: { color: colors.textMuted, fontSize: font.body, textAlign: 'center', marginTop: spacing.xl },
  error: { color: colors.error, fontSize: font.body, textAlign: 'center' },
});
