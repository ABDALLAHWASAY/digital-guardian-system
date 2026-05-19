import { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  Image,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../src/api';
import { dummyEvents } from '../../src/dummy';
import { colors, spacing, radius, type, shadows, images } from '../../src/theme';

type EventItem = {
  user_id: number;
  type: string;
  description: string;
  zone: string;
  severity: string;
  time: string;
};

function severityStyle(sev: string) {
  if (sev === 'HIGH') return { bg: colors.emergencyLight, fg: colors.emergency };
  if (sev === 'MEDIUM') return { bg: colors.amberLight, fg: colors.amber };
  return { bg: colors.safetyLight, fg: colors.safety };
}

function typeIcon(t: string) {
  if (t === 'SOS') return 'alert-circle';
  if (t === 'ZONE') return 'pin';
  if (t === 'ANOMALY') return 'pulse';
  return 'information-circle';
}

export default function Alerts() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [isDemo, setIsDemo] = useState(false);

  const load = useCallback(async () => {
    try {
      setError(null);
      const data = await api.listEvents();
      if (!data || data.length === 0) {
        setEvents(dummyEvents);
        setIsDemo(true);
      } else {
        setEvents(data);
        setIsDemo(false);
      }
    } catch (e: any) {
      setError(e.message || String(e));
      setEvents(dummyEvents);
      setIsDemo(true);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const onRefresh = () => {
    setRefreshing(true);
    load();
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Alerts</Text>
        <Text style={styles.subtitle}>
          {events.length} event{events.length !== 1 ? 's' : ''} {isDemo ? '· showing demo' : 'recorded'}
        </Text>
      </View>
      {isDemo && (
        <View style={styles.demoBanner}>
          <Ionicons name="flask-outline" size={14} color={colors.amber} />
          <Text style={styles.demoText}>
            No real events yet — showing demo data. Trigger SOS or send a location to see real alerts.
          </Text>
        </View>
      )}

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.trust} />
        </View>
      ) : (
        <FlatList
          testID="alerts-list"
          data={events}
          keyExtractor={(_, i) => `evt-${i}`}
          contentContainerStyle={{ padding: spacing.screen, paddingBottom: spacing.xxl }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Image source={{ uri: images.emptyState }} style={styles.emptyImg} />
              <Text style={styles.emptyTitle}>{error ? 'Could not load alerts' : 'All clear'}</Text>
              <Text style={styles.emptyText}>
                {error || 'No safety events yet. Stay aware and travel safe.'}
              </Text>
            </View>
          }
          renderItem={({ item }) => {
            const sev = severityStyle(item.severity);
            return (
              <View style={styles.card}>
                <View style={[styles.iconWrap, { backgroundColor: sev.bg }]}>
                  <Ionicons name={typeIcon(item.type) as any} size={20} color={sev.fg} />
                </View>
                <View style={{ flex: 1 }}>
                  <View style={styles.row}>
                    <Text style={styles.cardTitle}>{item.type}</Text>
                    <View style={[styles.badge, { backgroundColor: sev.bg }]}>
                      <Text style={[styles.badgeText, { color: sev.fg }]}>{item.severity}</Text>
                    </View>
                  </View>
                  <Text style={styles.cardDesc}>{item.description}</Text>
                  <View style={styles.metaRow}>
                    <Ionicons name="time-outline" size={12} color={colors.text.tertiary} />
                    <Text style={styles.meta}>{item.time}</Text>
                    <View style={styles.dot} />
                    <Ionicons name="location-outline" size={12} color={colors.text.tertiary} />
                    <Text style={styles.meta}>{item.zone}</Text>
                  </View>
                </View>
              </View>
            );
          }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface.subtle },
  header: { paddingHorizontal: spacing.screen, paddingTop: spacing.sm, paddingBottom: spacing.md },
  title: { ...type.h1, color: colors.text.primary },
  subtitle: { ...type.caption, color: colors.text.secondary, marginTop: 2 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  empty: { alignItems: 'center', paddingTop: spacing.xxl },
  emptyImg: { width: 220, height: 140, borderRadius: radius.lg, marginBottom: spacing.lg },
  emptyTitle: { ...type.h3, color: colors.text.primary },
  emptyText: { ...type.body, color: colors.text.secondary, marginTop: 4, textAlign: 'center', paddingHorizontal: 32 },
  card: {
    flexDirection: 'row',
    backgroundColor: colors.surface.default,
    padding: spacing.md,
    borderRadius: radius.lg,
    marginBottom: 12,
    gap: 12,
    ...shadows.soft,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cardTitle: { ...type.bodyM, color: colors.text.primary, fontWeight: '700' },
  cardDesc: { ...type.caption, color: colors.text.secondary, marginTop: 2 },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: radius.pill },
  badgeText: { ...type.overline, fontSize: 10 },
  metaRow: { flexDirection: 'row', gap: 4, alignItems: 'center', marginTop: 6 },
  meta: { ...type.caption, color: colors.text.tertiary, fontSize: 12 },
  dot: { width: 3, height: 3, borderRadius: 1.5, backgroundColor: colors.text.tertiary, marginHorizontal: 4 },
  demoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginHorizontal: spacing.screen,
    marginBottom: spacing.sm,
    padding: 10,
    borderRadius: radius.md,
    backgroundColor: colors.amberLight,
  },
  demoText: { flex: 1, ...type.caption, fontSize: 12, color: colors.amber },
});
