import { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Image,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { api, DGUser, getUser } from '../../src/api';
import { colors, spacing, radius, type, shadows, images } from '../../src/theme';

type ZoneStatus = { zone: string; activity: string; description: string; severity: string } | null;

const CATEGORIES = [
  { key: 'tourist', label: 'Tourist Spots', icon: 'camera-outline', color: colors.trust },
  { key: 'safety', label: 'Safety Tips', icon: 'shield-outline', color: colors.safety },
  { key: 'emergency', label: 'Emergency', icon: 'alert-circle-outline', color: colors.emergency },
  { key: 'patrol', label: 'Patrol Units', icon: 'shield-checkmark-outline', color: colors.amber },
];

const TIPS = [
  {
    title: 'Stay in Safe Zones',
    description: 'Avoid red-marked areas after sunset.',
    image: images.safeCity,
    severity: 'safe',
  },
  {
    title: 'Share Your Trip',
    description: 'Send your live location to a trusted contact.',
    image: images.hero,
    severity: 'safe',
  },
  {
    title: 'Quick SOS Access',
    description: 'Press the red button anytime for help.',
    image: images.emptyState,
    severity: 'warn',
  },
];

function zoneColor(zone: string) {
  if (zone === 'RED') return colors.emergency;
  if (zone === 'YELLOW') return colors.amber;
  return colors.safety;
}

function activityColor(activity: string) {
  if (activity === 'ANOMALY') return colors.emergency;
  if (activity === 'WARNING') return colors.amber;
  return colors.safety;
}

export default function Home() {
  const router = useRouter();
  const [user, setU] = useState<DGUser | null>(null);
  const [status, setStatus] = useState<ZoneStatus>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [sosLoading, setSosLoading] = useState(false);

  const load = useCallback(async () => {
    const u = await getUser();
    setU(u);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const onSos = async () => {
    if (!user) return;
    Alert.alert('Trigger SOS?', 'This will alert nearby patrol units immediately.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Send SOS',
        style: 'destructive',
        onPress: async () => {
          setSosLoading(true);
          try {
            try { await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning); } catch {}
            await api.triggerSos(user.user_id);
            Alert.alert('SOS Sent', 'Help is on the way. Stay where you are.');
          } catch (e: any) {
            Alert.alert('Failed', e.message || String(e));
          } finally {
            setSosLoading(false);
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <View style={styles.locationRow}>
              <Ionicons name="location" size={16} color={colors.trust} />
              <Text style={styles.locationLabel}>Current Zone</Text>
            </View>
            <Text style={styles.greeting}>
              Hello, <Text style={{ color: colors.trust }}>{user?.name?.split(' ')[0] || 'Guardian'}</Text>
            </Text>
          </View>
          <TouchableOpacity
            testID="home-settings-icon"
            style={styles.headerIcon}
            onPress={() => router.push('/settings')}
          >
            <Ionicons name="settings-outline" size={20} color={colors.text.primary} />
          </TouchableOpacity>
        </View>

        {/* Status Card */}
        <View style={[styles.statusCard, { borderLeftColor: zoneColor(status?.zone || 'SAFE') }]}>
          <View style={styles.statusRow}>
            <View>
              <Text style={styles.statusLabel}>Zone Status</Text>
              <Text style={[styles.statusValue, { color: zoneColor(status?.zone || 'SAFE') }]}>
                {status?.zone || 'SAFE'}
              </Text>
            </View>
            <View style={styles.divider} />
            <View>
              <Text style={styles.statusLabel}>AI Activity</Text>
              <Text style={[styles.statusValue, { color: activityColor(status?.activity || 'NORMAL') }]}>
                {status?.activity || 'NORMAL'}
              </Text>
            </View>
          </View>
          <Text style={styles.statusDesc}>
            {status?.description || 'Open Tracking tab to share live location and get real-time analysis.'}
          </Text>
        </View>

        {/* SOS Hero */}
        <TouchableOpacity
          testID="sos-emergency-button"
          activeOpacity={0.85}
          onPress={onSos}
          disabled={sosLoading || !user}
          style={[styles.sosCard, shadows.glowRed]}
        >
          <LinearGradient
            colors={['#DE3B40', '#B91C1C']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.sosGradient}
          >
            <View style={styles.sosLeft}>
              <View style={styles.sosBadge}>
                <Ionicons name="alert-circle" size={28} color="#fff" />
              </View>
              <View>
                <Text style={styles.sosTitle}>Emergency SOS</Text>
                <Text style={styles.sosSub}>Tap to alert patrol units</Text>
              </View>
            </View>
            <View style={styles.sosArrow}>
              <Ionicons name="arrow-forward" size={20} color="#fff" />
            </View>
          </LinearGradient>
        </TouchableOpacity>

        {/* Categories */}
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          {CATEGORIES.map((c) => (
            <TouchableOpacity
              key={c.key}
              testID={`category-chip-${c.key}`}
              style={styles.chip}
              onPress={() => {
                if (c.key === 'patrol') router.push('/(tabs)/units');
                else if (c.key === 'emergency') router.push('/emergency');
                else if (c.key === 'safety') router.push('/safety-tips');
                else router.push('/tourist-spots');
              }}
            >
              <View style={[styles.chipIcon, { backgroundColor: `${c.color}15` }]}>
                <Ionicons name={c.icon as any} size={20} color={c.color} />
              </View>
              <Text style={styles.chipLabel}>{c.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Hero Cards */}
        <Text style={styles.sectionTitle}>Tips & Routes</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: spacing.screen, paddingBottom: spacing.md }}
        >
          {TIPS.map((t, i) => (
            <View key={i} style={styles.heroCard}>
              <Image source={{ uri: t.image }} style={styles.heroImg} />
              <LinearGradient
                colors={['transparent', 'rgba(0,0,0,0.75)']}
                style={styles.heroOverlay}
              />
              <View style={styles.heroContent}>
                <View
                  style={[
                    styles.heroBadge,
                    {
                      backgroundColor: t.severity === 'safe' ? colors.safetyLight : colors.amberLight,
                    },
                  ]}
                >
                  <Text
                    style={{
                      ...type.overline,
                      color: t.severity === 'safe' ? colors.safety : colors.amber,
                    }}
                  >
                    {t.severity === 'safe' ? 'SAFE' : 'TIP'}
                  </Text>
                </View>
                <Text style={styles.heroTitle}>{t.title}</Text>
                <Text style={styles.heroDesc}>{t.description}</Text>
              </View>
            </View>
          ))}
        </ScrollView>

        {/* Footer */}
        <TouchableOpacity
          style={styles.footerBtn}
          onPress={() => router.push('/(tabs)/tracking')}
          testID="home-start-tracking"
        >
          <Ionicons name="play-circle" size={20} color={colors.trust} />
          <Text style={styles.footerBtnText}>Start Live Tracking</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface.subtle },
  scroll: { paddingBottom: spacing.xxl },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.screen,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
  },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  locationLabel: { ...type.caption, color: colors.text.secondary, fontWeight: '600' },
  greeting: { ...type.h2, color: colors.text.primary, marginTop: 2 },
  headerIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    backgroundColor: colors.surface.default,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.soft,
  },
  statusCard: {
    marginHorizontal: spacing.screen,
    backgroundColor: colors.surface.default,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderLeftWidth: 4,
    ...shadows.soft,
  },
  statusRow: { flexDirection: 'row', alignItems: 'center' },
  statusLabel: { ...type.caption, color: colors.text.secondary, fontWeight: '600' },
  statusValue: { ...type.h3, marginTop: 2 },
  divider: {
    width: 1,
    height: 36,
    backgroundColor: colors.border,
    marginHorizontal: spacing.lg,
  },
  statusDesc: { ...type.caption, color: colors.text.secondary, marginTop: spacing.sm },
  sosCard: {
    marginHorizontal: spacing.screen,
    marginTop: spacing.lg,
    borderRadius: radius.xl,
    overflow: 'hidden',
  },
  sosGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
  },
  sosLeft: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  sosBadge: {
    width: 52,
    height: 52,
    borderRadius: radius.lg,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sosTitle: { color: '#fff', fontSize: 20, fontWeight: '800', letterSpacing: 0.3 },
  sosSub: { color: 'rgba(255,255,255,0.85)', fontSize: 13, marginTop: 2 },
  sosArrow: {
    width: 36,
    height: 36,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    ...type.h3,
    color: colors.text.primary,
    paddingHorizontal: spacing.screen,
    marginTop: spacing.xl,
    marginBottom: spacing.md,
  },
  chipsRow: { paddingHorizontal: spacing.screen, gap: 12, paddingBottom: 4 },
  chip: {
    backgroundColor: colors.surface.default,
    borderRadius: radius.lg,
    padding: spacing.md,
    alignItems: 'center',
    minWidth: 96,
    ...shadows.soft,
  },
  chipIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  chipLabel: { ...type.caption, color: colors.text.primary, fontWeight: '600' },
  heroCard: {
    width: 280,
    height: 170,
    borderRadius: radius.xl,
    overflow: 'hidden',
    marginRight: 14,
    backgroundColor: '#000',
  },
  heroImg: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  heroOverlay: { ...StyleSheet.absoluteFillObject },
  heroContent: { position: 'absolute', bottom: 14, left: 14, right: 14 },
  heroBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
    marginBottom: 6,
  },
  heroTitle: { color: '#fff', fontSize: 18, fontWeight: '700' },
  heroDesc: { color: 'rgba(255,255,255,0.85)', fontSize: 13, marginTop: 2 },
  footerBtn: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: spacing.screen,
    marginTop: spacing.lg,
    paddingVertical: 14,
    borderRadius: radius.pill,
    backgroundColor: colors.trustLight,
  },
  footerBtnText: { ...type.bodyM, color: colors.trust, fontWeight: '700' },
});
