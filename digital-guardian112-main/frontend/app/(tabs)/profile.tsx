import { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { clearUser, DGUser, getBaseUrl, getUser } from '../../src/api';
import { colors, spacing, radius, type, shadows } from '../../src/theme';

export default function Profile() {
  const router = useRouter();
  const [user, setUser] = useState<DGUser | null>(null);
  const [base, setBase] = useState('');

  useEffect(() => {
    (async () => {
      setUser(await getUser());
      setBase(await getBaseUrl());
    })();
  }, []);

  const onLogout = async () => {
    Alert.alert('Logout', 'You will need to register again with your phone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
          onPress: async () => {
          await clearUser();
          router.replace('/register');
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.heading}>Profile</Text>

        {/* Digital ID Card */}
        <LinearGradient
          colors={[colors.primary.base, colors.primary.light]}
          style={styles.idCard}
        >
          <View style={styles.idHeader}>
            <View>
              <Text style={styles.idLabel}>Digital Guardian ID</Text>
              <Text style={styles.idNum}>{user?.digital_id || '—'}</Text>
            </View>
            <View style={styles.idShield}>
              <Ionicons name="shield-checkmark" size={28} color="#fff" />
            </View>
          </View>

          <View style={styles.idBody}>
            <Text style={styles.idCaption}>Holder</Text>
            <Text style={styles.idName}>{user?.name || '—'}</Text>
            <Text style={[styles.idCaption, { marginTop: 12 }]}>Phone</Text>
            <Text style={styles.idPhone}>{user?.phone || '—'}</Text>
          </View>

          <View style={styles.idFooter}>
            <View style={styles.chip}>
              <View style={styles.chipBlock} />
              <View style={styles.chipBlock} />
              <View style={styles.chipBlock} />
            </View>
            <Text style={styles.idIssued}>VERIFIED</Text>
          </View>
        </LinearGradient>

        {/* Action list */}
        <View style={styles.list}>
          <ActionRow
            icon="server-outline"
            label="Backend Settings"
            sub={base || 'Not configured'}
            onPress={() => router.push('/settings')}
            testID="profile-backend-row"
          />
          <Divider />
          <ActionRow
            icon="shield-outline"
            label="Privacy"
            sub="Location used only for safety analysis"
            onPress={() =>
              Alert.alert('Privacy', 'Your location is shared with Digital Guardian only to compute safety zones and detect anomalies.')
            }
            testID="profile-privacy-row"
          />
          <Divider />
          <ActionRow
            icon="help-circle-outline"
            label="Help & Support"
            sub="Get assistance with the app"
            onPress={() => Alert.alert('Help', 'Contact your local tourism safety desk for help.')}
            testID="profile-help-row"
          />
        </View>

        {/* Logout */}
        <TouchableOpacity testID="profile-logout-btn" style={styles.logoutBtn} onPress={onLogout}>
          <Ionicons name="log-out-outline" size={18} color={colors.emergency} />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

function ActionRow({
  icon,
  label,
  sub,
  onPress,
  testID,
}: {
  icon: any;
  label: string;
  sub: string;
  onPress: () => void;
  testID?: string;
}) {
  return (
    <TouchableOpacity testID={testID} style={styles.row} onPress={onPress}>
      <View style={styles.rowIcon}>
        <Ionicons name={icon} size={18} color={colors.trust} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.rowLabel}>{label}</Text>
        <Text style={styles.rowSub} numberOfLines={1}>
          {sub}
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color={colors.text.tertiary} />
    </TouchableOpacity>
  );
}

function Divider() {
  return <View style={styles.divider} />;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface.subtle },
  scroll: { padding: spacing.screen, paddingBottom: spacing.xxl },
  heading: { ...type.h1, color: colors.text.primary, marginBottom: spacing.lg },
  idCard: {
    borderRadius: radius.xl,
    padding: spacing.lg,
    overflow: 'hidden',
    ...shadows.medium,
  },
  idHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  idLabel: { ...type.overline, color: 'rgba(255,255,255,0.7)' },
  idNum: { color: '#fff', fontSize: 22, fontWeight: '800', letterSpacing: 1.4, marginTop: 4 },
  idShield: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  idBody: { marginTop: spacing.lg },
  idCaption: { ...type.overline, color: 'rgba(255,255,255,0.6)', fontSize: 11 },
  idName: { color: '#fff', fontSize: 22, fontWeight: '700', marginTop: 2 },
  idPhone: { color: '#fff', fontSize: 16, fontWeight: '500', marginTop: 2 },
  idFooter: {
    marginTop: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  chip: { flexDirection: 'row', gap: 4 },
  chipBlock: { width: 14, height: 10, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.4)' },
  idIssued: { ...type.overline, color: colors.safety, backgroundColor: '#fff', paddingHorizontal: 8, paddingVertical: 3, borderRadius: radius.pill },
  list: {
    marginTop: spacing.xl,
    backgroundColor: colors.surface.default,
    borderRadius: radius.lg,
    overflow: 'hidden',
    ...shadows.soft,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
  },
  rowIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    backgroundColor: colors.trustLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowLabel: { ...type.bodyM, color: colors.text.primary, fontWeight: '600' },
  rowSub: { ...type.caption, color: colors.text.secondary, marginTop: 2 },
  divider: { height: 1, backgroundColor: colors.border, marginLeft: 60 },
  logoutBtn: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.emergency,
    marginTop: spacing.xl,
  },
  logoutText: { color: colors.emergency, fontWeight: '700', fontSize: 16 },
});
