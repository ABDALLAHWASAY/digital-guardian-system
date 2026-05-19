import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { api, DGUser, getUser } from '../src/api';
import { colors, spacing, radius, type, shadows } from '../src/theme';

// Demo / placeholder contact numbers. Replace with real numbers on go-live.
const CONTACTS = [
  { id: 'police', name: 'Police Control Room', number: '100', icon: 'shield', color: colors.trust, sub: '24×7 national helpline' },
  { id: 'fire', name: 'Fire & Rescue', number: '101', icon: 'flame', color: colors.emergency, sub: 'Fire emergencies' },
  { id: 'ambulance', name: 'Ambulance', number: '108', icon: 'medkit', color: colors.safety, sub: 'Medical emergencies' },
  { id: 'tourist', name: 'Tourist Helpline', number: '1363', icon: 'earth', color: colors.amber, sub: 'Ministry of Tourism' },
  { id: 'women', name: "Women's Safety", number: '1091', icon: 'woman', color: '#C026D3', sub: 'Women in distress' },
  { id: 'disaster', name: 'Disaster Mgmt', number: '1077', icon: 'thunderstorm', color: colors.primary.base, sub: 'District control' },
  { id: 'railway', name: 'Railway Protection', number: '182', icon: 'train', color: '#0891B2', sub: 'RPF on trains' },
  { id: 'hyd-police', name: 'Hyderabad City Police', number: '+91-40-27853377', icon: 'location', color: colors.trust, sub: 'Demo number — replace on go-live' },
];

export default function Emergency() {
  const router = useRouter();
  const [user, setUser] = useState<DGUser | null>(null);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    (async () => setUser(await getUser()))();
  }, []);

  const dial = async (number: string, label: string) => {
    const sanitized = number.replace(/[^0-9+]/g, '');
    const url = `tel:${sanitized}`;
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Cannot place call', `Please dial ${number} manually.`);
      }
    } catch {
      Alert.alert(label, number);
    }
  };

  const onSos = async () => {
    if (!user) {
      Alert.alert('Not registered', 'Register first to send an SOS.');
      return;
    }
    Alert.alert('Send SOS?', 'This will alert patrol units immediately.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Send',
        style: 'destructive',
        onPress: async () => {
          setSending(true);
          try {
            await api.triggerSos(user.user_id);
            Alert.alert('SOS Sent', 'Stay calm. Help is on the way.');
          } catch (e: any) {
            Alert.alert('Failed', e.message || String(e));
          } finally {
            setSending(false);
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity testID="emergency-back" onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.text.primary} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Emergency</Text>
          <Text style={styles.subtitle}>One-tap to dial · Numbers are demo</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={{ padding: spacing.screen, paddingBottom: spacing.xxl }}
        showsVerticalScrollIndicator={false}
      >
        {/* SOS */}
        <TouchableOpacity
          testID="emergency-sos-btn"
          activeOpacity={0.85}
          style={[styles.sosCard, shadows.glowRed]}
          onPress={onSos}
          disabled={sending}
        >
          <LinearGradient colors={['#DE3B40', '#B91C1C']} style={styles.sosGradient}>
            <View style={styles.sosBadge}>
              <Ionicons name="alert-circle" size={32} color="#fff" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.sosTitle}>Trigger Digital Guardian SOS</Text>
              <Text style={styles.sosSub}>Alerts patrol units with your live zone & GPS</Text>
            </View>
            <Ionicons name="chevron-forward" size={22} color="#fff" />
          </LinearGradient>
        </TouchableOpacity>

        {/* Demo banner */}
        <View style={styles.demoBanner}>
          <Ionicons name="flask-outline" size={16} color={colors.amber} />
          <Text style={styles.demoText}>
            Numbers below are demo placeholders. Replace with your region's verified contacts before launch.
          </Text>
        </View>

        <Text style={styles.sectionTitle}>Call Directly</Text>

        {CONTACTS.map((c) => (
          <TouchableOpacity
            key={c.id}
            testID={`contact-${c.id}`}
            style={styles.contactCard}
            onPress={() => dial(c.number, c.name)}
            activeOpacity={0.8}
          >
            <View style={[styles.iconWrap, { backgroundColor: `${c.color}15` }]}>
              <Ionicons name={c.icon as any} size={22} color={c.color} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{c.name}</Text>
              <Text style={styles.numTxt}>{c.number}</Text>
              <Text style={styles.sub}>{c.sub}</Text>
            </View>
            <View style={[styles.callBtn, { backgroundColor: c.color }]}>
              <Ionicons name="call" size={18} color="#fff" />
            </View>
          </TouchableOpacity>
        ))}

        <View style={styles.infoBox}>
          <Ionicons name="information-circle-outline" size={18} color={colors.text.secondary} />
          <Text style={styles.infoText}>
            In a real emergency: stay where you are if safe, keep the line open, and share your Digital ID (
            <Text style={{ fontWeight: '700' }}>{user?.digital_id || 'CITY-XXXX'}</Text>) so responders can locate you.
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
  sosCard: { borderRadius: radius.xl, overflow: 'hidden' },
  sosGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: spacing.lg,
  },
  sosBadge: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sosTitle: { color: '#fff', fontSize: 17, fontWeight: '800' },
  sosSub: { color: 'rgba(255,255,255,0.8)', fontSize: 13, marginTop: 2 },
  demoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.amberLight,
    padding: spacing.md,
    borderRadius: radius.md,
    marginTop: spacing.md,
  },
  demoText: { flex: 1, ...type.caption, color: colors.amber, fontSize: 12 },
  sectionTitle: { ...type.h3, color: colors.text.primary, marginTop: spacing.xl, marginBottom: spacing.sm },
  contactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colors.surface.default,
    padding: spacing.md,
    borderRadius: radius.lg,
    marginBottom: 10,
    ...shadows.soft,
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: { ...type.bodyM, color: colors.text.primary, fontWeight: '700' },
  numTxt: { ...type.bodyL, color: colors.text.primary, fontWeight: '800', marginTop: 2, letterSpacing: 0.3 },
  sub: { ...type.caption, color: colors.text.secondary, marginTop: 2, fontSize: 12 },
  callBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoBox: {
    flexDirection: 'row',
    gap: 8,
    backgroundColor: colors.trustLight,
    padding: spacing.md,
    borderRadius: radius.md,
    marginTop: spacing.md,
  },
  infoText: { flex: 1, ...type.caption, color: colors.text.secondary, lineHeight: 18 },
});
