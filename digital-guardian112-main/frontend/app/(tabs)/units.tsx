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
import { dummyUnits } from '../../src/dummy';
import { colors, spacing, radius, type, shadows, images } from '../../src/theme';

type Unit = {
  unit_id: string;
  name: string;
  type: string;
  status: string;
  location: string;
  officer: string;
};

export default function Units() {
  const [units, setUnits] = useState<Unit[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [isDemo, setIsDemo] = useState(false);

  const load = useCallback(async () => {
    try {
      setError(null);
      const data = await api.listUnits();
      if (!data || data.length === 0) {
        setUnits(dummyUnits);
        setIsDemo(true);
      } else {
        setUnits(data);
        setIsDemo(false);
      }
    } catch (e: any) {
      setError(e.message || String(e));
      setUnits(dummyUnits);
      setIsDemo(true);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const available = units.filter((u) => u.status === 'AVAILABLE').length;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Patrol Units</Text>
        <Text style={styles.subtitle}>
          {available} available now · {units.length} total{isDemo ? ' · showing demo' : ''}
        </Text>
      </View>
      {isDemo && (
        <View style={styles.demoBanner}>
          <Ionicons name="flask-outline" size={14} color={colors.amber} />
          <Text style={styles.demoText}>
            Backend returned no units — showing demo patrol units.
          </Text>
        </View>
      )}

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.trust} />
        </View>
      ) : (
        <FlatList
          testID="units-list"
          data={units}
          keyExtractor={(u) => u.unit_id}
          contentContainerStyle={{ padding: spacing.screen, paddingBottom: spacing.xxl }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                load();
              }}
            />
          }
          ListEmptyComponent={
            <View style={styles.empty}>
              <Image source={{ uri: images.patrol }} style={styles.emptyImg} />
              <Text style={styles.emptyTitle}>{error ? 'Could not load units' : 'No units online'}</Text>
              <Text style={styles.emptyText}>
                {error || 'No patrol units configured yet.'}
              </Text>
            </View>
          }
          renderItem={({ item }) => {
            const isAvailable = item.status === 'AVAILABLE';
            return (
              <View style={styles.card}>
                <View style={styles.cardLeft}>
                  <View style={styles.iconWrap}>
                    <Ionicons name="car-sport" size={22} color={colors.trust} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.unitName}>{item.name}</Text>
                    <Text style={styles.unitId}>
                      {item.unit_id} · {item.type}
                    </Text>
                    <View style={styles.metaRow}>
                      <Ionicons name="person-outline" size={12} color={colors.text.tertiary} />
                      <Text style={styles.meta}>{item.officer}</Text>
                      <View style={styles.dot} />
                      <Ionicons name="location-outline" size={12} color={colors.text.tertiary} />
                      <Text style={styles.meta}>{item.location}</Text>
                    </View>
                  </View>
                </View>
                <View
                  style={[
                    styles.badge,
                    {
                      backgroundColor: isAvailable ? colors.safetyLight : colors.amberLight,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.badgeDot,
                      { backgroundColor: isAvailable ? colors.safety : colors.amber },
                    ]}
                  />
                  <Text
                    style={[
                      styles.badgeText,
                      { color: isAvailable ? colors.safety : colors.amber },
                    ]}
                  >
                    {item.status}
                  </Text>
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
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface.default,
    padding: spacing.md,
    borderRadius: radius.lg,
    marginBottom: 12,
    ...shadows.soft,
  },
  cardLeft: { flexDirection: 'row', flex: 1, gap: 12, alignItems: 'center' },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.trustLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unitName: { ...type.bodyM, color: colors.text.primary, fontWeight: '700' },
  unitId: { ...type.caption, color: colors.text.secondary, marginTop: 2 },
  metaRow: { flexDirection: 'row', gap: 4, alignItems: 'center', marginTop: 4 },
  meta: { ...type.caption, color: colors.text.tertiary, fontSize: 12 },
  dot: { width: 3, height: 3, borderRadius: 1.5, backgroundColor: colors.text.tertiary, marginHorizontal: 4 },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
  },
  badgeDot: { width: 6, height: 6, borderRadius: 3 },
  badgeText: { ...type.overline, fontSize: 10 },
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
