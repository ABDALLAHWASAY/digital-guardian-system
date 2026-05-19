import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { colors, spacing, radius, type, shadows } from '../src/theme';

const SPOTS = [
  {
    id: 'charminar',
    name: 'Charminar',
    area: 'Old City',
    tag: 'Historic · Iconic',
    rating: 4.6,
    safety: 'SAFE',
    distance: '0.0 km',
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Charminar-Pride_of_Hyderabad.jpg?width=940',
    about:
      'Built in 1591 by Quli Qutb Shah, the four 48m minarets symbolize Hyderabad. Best visited early morning or post-sunset. Laad Bazaar (bangles & pearls) is right beside it.',
  },
  {
    id: 'golconda',
    name: 'Golconda Fort',
    area: 'Ibrahim Bagh',
    tag: 'Heritage · Fort',
    rating: 4.5,
    safety: 'SAFE',
    distance: '11 km',
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Golconda_Fort_Hyderabad.jpg?width=940',
    about:
      'A majestic 13th-century fort with legendary acoustics — a clap at the Fateh Darwaza entrance echoes at the top pavilion 1 km away. Don\'t miss the evening Sound & Light show.',
  },
  {
    id: 'hussain',
    name: 'Hussain Sagar Lake',
    area: 'Tank Bund',
    tag: 'Lake · Sunset',
    rating: 4.3,
    safety: 'SAFE',
    distance: '4 km',
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/BuddhaStatueHussainSagar_0188.JPG?width=940',
    about:
      'Heart-shaped 1562 lake with the world\'s tallest monolithic Buddha (58 ft) on Gibraltar Rock. Enjoy boat rides to Lumbini Park and evening walks along Tank Bund & Necklace Road.',
  },
  {
    id: 'ramoji',
    name: 'Ramoji Film City',
    area: 'Anaspur',
    tag: 'Theme Park · Day Trip',
    rating: 4.4,
    safety: 'SAFE',
    distance: '25 km',
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Ramoji.jpg?width=940',
    about:
      'World\'s largest integrated film studio (2,000 acres) — a full-day experience with film sets, rides, themed gardens, stunts & live shows. Book tickets online in advance.',
  },
  {
    id: 'birla',
    name: 'Birla Mandir',
    area: 'Naubat Pahad',
    tag: 'Temple · Hilltop',
    rating: 4.5,
    safety: 'SAFE',
    distance: '5 km',
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Birla_Mandir_Hyderabad.jpg?width=940',
    about:
      'Pure white Rajasthani marble temple built in 1976 atop Kala Pahad hill. Panoramic city view + Hussain Sagar vista. Phones/cameras not allowed inside the main shrine.',
  },
  {
    id: 'salar-jung',
    name: 'Salar Jung Museum',
    area: 'Dar-ul-Shifa',
    tag: 'Museum · Art',
    rating: 4.4,
    safety: 'SAFE',
    distance: '3 km',
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Salar_Jung_Museum_2.jpg?width=940',
    about:
      'One of India\'s largest museums — 40+ galleries with the famed Veiled Rebecca marble sculpture, the double-faced wooden statue, and the spectacular 19th-century musical clock.',
  },
];

export default function TouristSpots() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity testID="spots-back" onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.text.primary} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Tourist Spots</Text>
          <Text style={styles.subtitle}>Hyderabad · Safe & curated</Text>
        </View>
        <View style={styles.badge}>
          <Ionicons name="shield-checkmark" size={14} color={colors.safety} />
          <Text style={styles.badgeText}>Verified Safe</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={{ padding: spacing.screen, paddingBottom: spacing.xxl }}
        showsVerticalScrollIndicator={false}
      >
        {SPOTS.map((s) => (
          <View key={s.id} testID={`spot-${s.id}`} style={styles.card}>
            <View style={styles.imgWrap}>
              <Image source={{ uri: s.image }} style={styles.img} />
              <LinearGradient
                colors={['transparent', 'rgba(0,0,0,0.6)']}
                style={styles.imgOverlay}
              />
              <View style={styles.distPill}>
                <Ionicons name="location-outline" size={11} color="#fff" />
                <Text style={styles.distText}>{s.distance}</Text>
              </View>
              <View style={styles.safeChip}>
                <View style={styles.safeDot} />
                <Text style={styles.safeTxt}>{s.safety}</Text>
              </View>
            </View>

            <View style={styles.body}>
              <View style={styles.row}>
                <Text style={styles.name}>{s.name}</Text>
                <View style={styles.ratingRow}>
                  <Ionicons name="star" size={12} color={colors.amber} />
                  <Text style={styles.rating}>{s.rating}</Text>
                </View>
              </View>
              <Text style={styles.area}>
                <Ionicons name="pin-outline" size={12} color={colors.text.secondary} /> {s.area} · {s.tag}
              </Text>
              <Text style={styles.about}>{s.about}</Text>
            </View>
          </View>
        ))}

        <View style={styles.footer}>
          <Ionicons name="information-circle-outline" size={16} color={colors.text.secondary} />
          <Text style={styles.footerText}>
            All listings are curated for safety. Report concerns from the Alerts tab.
          </Text>
        </View>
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
  badge: {
    flexDirection: 'row',
    gap: 4,
    alignItems: 'center',
    backgroundColor: colors.safetyLight,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  badgeText: { ...type.overline, fontSize: 10, color: colors.safety },
  card: {
    backgroundColor: colors.surface.default,
    borderRadius: radius.xl,
    overflow: 'hidden',
    marginBottom: spacing.md,
    ...shadows.soft,
  },
  imgWrap: { height: 180, backgroundColor: colors.primary.light },
  img: { ...StyleSheet.absoluteFillObject },
  imgOverlay: { ...StyleSheet.absoluteFillObject },
  distPill: {
    position: 'absolute',
    top: 10,
    left: 10,
    flexDirection: 'row',
    gap: 4,
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  distText: { color: '#fff', fontSize: 11, fontWeight: '600' },
  safeChip: {
    position: 'absolute',
    top: 10,
    right: 10,
    flexDirection: 'row',
    gap: 5,
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.95)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  safeDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.safety },
  safeTxt: { ...type.overline, fontSize: 10, color: colors.safety },
  body: { padding: spacing.md },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  name: { ...type.h3, color: colors.text.primary, flex: 1 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.amberLight, paddingHorizontal: 8, paddingVertical: 3, borderRadius: radius.pill },
  rating: { color: colors.amber, fontSize: 12, fontWeight: '700' },
  area: { ...type.caption, color: colors.text.secondary, marginTop: 4 },
  about: { ...type.body, color: colors.text.primary, marginTop: 8, fontSize: 14, lineHeight: 20 },
  footer: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'flex-start',
    backgroundColor: colors.trustLight,
    padding: spacing.md,
    borderRadius: radius.md,
    marginTop: spacing.sm,
  },
  footerText: { flex: 1, ...type.caption, color: colors.text.secondary },
});
