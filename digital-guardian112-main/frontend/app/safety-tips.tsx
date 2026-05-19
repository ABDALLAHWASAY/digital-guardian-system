import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { colors, spacing, radius, type, shadows } from '../src/theme';

const TIPS = [
  {
    id: 'share',
    icon: 'share-social-outline',
    color: colors.trust,
    title: 'Share your live location',
    text:
      'Before heading out, share your Tracking link with a trusted contact. Auto-stream updates them every 15s inside the app.',
  },
  {
    id: 'zones',
    icon: 'shield-outline',
    color: colors.safety,
    title: 'Respect zone colors',
    text:
      'Green = safe. Yellow = cautious, avoid alone after dark. Red = avoid entirely. Digital Guardian will notify you on zone entry.',
  },
  {
    id: 'night',
    icon: 'moon-outline',
    color: colors.primary.base,
    title: 'Travel smart at night',
    text:
      'Prefer metro / registered cabs after 10 PM. Keep cash split across pockets. Screenshot cab number plates before boarding.',
  },
  {
    id: 'data',
    icon: 'document-lock-outline',
    color: colors.amber,
    title: 'Keep a digital backup',
    text:
      'Photograph your passport, ID, and travel insurance. Mail them to yourself so you can recover from anywhere.',
  },
  {
    id: 'crowds',
    icon: 'people-outline',
    color: colors.emergency,
    title: 'Crowd awareness',
    text:
      'At Charminar, stations, and religious sites — keep wallets front-pocket, phone strap-secured. Avoid visible jewellery.',
  },
  {
    id: 'water',
    icon: 'water-outline',
    color: colors.trust,
    title: 'Hydrate & eat wisely',
    text:
      'Drink sealed bottled water only. Street food is iconic but pick stalls with long local queues and visible cooking.',
  },
  {
    id: 'sos',
    icon: 'alert-circle-outline',
    color: colors.emergency,
    title: 'Know your SOS',
    text:
      'One tap on the SOS button on Home instantly alerts patrol units with your current zone and GPS.',
  },
];

const CHECKLIST = [
  'ID card / Digital Guardian CITY-ID on you',
  'Phone ≥ 40% battery + power bank',
  'Emergency contacts saved',
  'Cash backup + card',
  'Water bottle',
];

export default function SafetyTips() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity testID="tips-back" onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.text.primary} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Safety Tips</Text>
          <Text style={styles.subtitle}>Small habits. Big peace of mind.</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={{ padding: spacing.screen, paddingBottom: spacing.xxl }}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero */}
        <View style={styles.hero}>
          <Image
            source={{
              uri: 'https://images.pexels.com/photos/25865508/pexels-photo-25865508.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940',
            }}
            style={styles.heroImg}
          />
          <View style={styles.heroOverlay}>
            <Text style={styles.heroKicker}>TOURIST SAFETY</Text>
            <Text style={styles.heroTitle}>Explore bold.{'\n'}Stay aware.</Text>
          </View>
        </View>

        {/* Checklist */}
        <Text style={styles.sectionTitle}>Before You Step Out</Text>
        <View style={styles.checklist}>
          {CHECKLIST.map((c, i) => (
            <View key={i} style={styles.checkRow}>
              <View style={styles.checkDot}>
                <Ionicons name="checkmark" size={12} color="#fff" />
              </View>
              <Text style={styles.checkText}>{c}</Text>
            </View>
          ))}
        </View>

        {/* Tips grid */}
        <Text style={styles.sectionTitle}>Essential Tips</Text>
        {TIPS.map((t) => (
          <View key={t.id} testID={`tip-${t.id}`} style={styles.card}>
            <View style={[styles.iconWrap, { backgroundColor: `${t.color}15` }]}>
              <Ionicons name={t.icon as any} size={22} color={t.color} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>{t.title}</Text>
              <Text style={styles.cardText}>{t.text}</Text>
            </View>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface.subtle },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: spacing.screen,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surface.default,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.soft,
  },
  title: { ...type.h2, color: colors.text.primary },
  subtitle: { ...type.caption, color: colors.text.secondary },
  hero: { height: 180, borderRadius: radius.xl, overflow: 'hidden', backgroundColor: colors.primary.base },
  heroImg: { ...StyleSheet.absoluteFillObject },
  heroOverlay: { flex: 1, padding: spacing.lg, justifyContent: 'flex-end', backgroundColor: 'rgba(11,27,61,0.55)' },
  heroKicker: { color: 'rgba(255,255,255,0.8)', fontSize: 11, fontWeight: '700', letterSpacing: 1.4 },
  heroTitle: { color: '#fff', fontSize: 26, fontWeight: '800', marginTop: 4 },
  sectionTitle: { ...type.h3, color: colors.text.primary, marginTop: spacing.xl, marginBottom: spacing.sm },
  checklist: {
    backgroundColor: colors.surface.default,
    padding: spacing.md,
    borderRadius: radius.lg,
    ...shadows.soft,
  },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 },
  checkDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.safety,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkText: { flex: 1, ...type.body, color: colors.text.primary },
  card: {
    flexDirection: 'row',
    gap: 14,
    backgroundColor: colors.surface.default,
    padding: spacing.md,
    borderRadius: radius.lg,
    marginBottom: 10,
    ...shadows.soft,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: { ...type.bodyM, color: colors.text.primary, fontWeight: '700' },
  cardText: { ...type.caption, color: colors.text.secondary, marginTop: 2 },
});
