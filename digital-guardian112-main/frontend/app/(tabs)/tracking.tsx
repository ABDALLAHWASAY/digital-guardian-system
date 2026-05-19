import { useEffect, useRef, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import ZoneMap from '../../src/components/ZoneMap';
import { api, DGUser, getUser } from '../../src/api';
import { dummyZonesAround } from '../../src/dummy';
import { colors, spacing, radius, type, shadows } from '../../src/theme';

type LocStatus = { zone: string; activity: string; description: string; severity: string };
type Zone = {
  name: string;
  level: string;
  coordinates: {
    latitude: number;
    longitude: number;
  }[];
};

function zoneColor(zone: string) {
  if (zone === 'RED') return colors.emergency;
  if (zone === 'YELLOW') return colors.amber;
  return colors.safety;
}

function severityColor(sev?: string) {
  if (sev === 'HIGH') return colors.emergency;
  if (sev === 'MEDIUM') return colors.amber;
  return colors.safety;
}

export default function Tracking() {
  const [user, setUser] = useState<DGUser | null>(null);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [status, setStatus] = useState<LocStatus | null>(null);
  const [zones, setZones] = useState<Zone[]>([]);
  const [zonesAreDemo, setZonesAreDemo] = useState(false);
  const [auto, setAuto] = useState(false);
  const [busy, setBusy] = useState(false);
  const [permError, setPermError] = useState<string | null>(null);
  const [zoneError, setZoneError] = useState<string | null>(null);
  const [zonePopup, setZonePopup] = useState<{
                  visible: boolean;
                  zone: string;
                  message: string;
                }>({
                  visible: false,
                  zone: '',
                  message: '',
                });
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    (async () => {
      setUser(await getUser());
      const { status: perm } = await Location.requestForegroundPermissionsAsync();
      let currentLat = 17.385; // Hyderabad default
      let currentLng = 78.4867;
      if (perm !== 'granted') {
        setPermError('Location permission denied. Enable it in device settings.');
      } else {
        try {
          const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
          currentLat = pos.coords.latitude;
          currentLng = pos.coords.longitude;
          setCoords({ lat: currentLat, lng: currentLng });
        } catch (e: any) {
          setPermError(e.message || 'Could not get location');
        }
      }

      try {
        const z = await api.listZones();
        if (z.length === 0) {
              setZones([]);
              setZonesAreDemo(true);
            } else {
              setZones(z);
              setZonesAreDemo(false);
            }
      } catch {
        setZones(dummyZonesAround(currentLat, currentLng));
        setZonesAreDemo(true);
        setZoneError('Add /api/zones endpoint to show real zones.');
      }
    })();
  }, []);

  const sendLocation = async () => {
    if (!user) return;
    setBusy(true);
    try {
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const lat = pos.coords.latitude;
      const lng = pos.coords.longitude;
      setCoords({ lat, lng });
      const res = await api.sendLocation(user.user_id, lat, lng);
      setStatus(res);
      if (res.zone && res.zone !== 'SAFE') {
  setZonePopup({
    visible: true,
    zone: res.zone,
    message: `You entered ${res.zone} Zone`,
  });
}
    } catch (e: any) {
      Alert.alert('Tracking failed', e.message || String(e));
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    if (auto) {
      sendLocation();
      intervalRef.current = setInterval(sendLocation, 15000);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auto, user?.user_id]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.headerRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Live Tracking</Text>
          <Text style={styles.sub}>
            {zones.length} zone{zones.length !== 1 ? 's' : ''}{zonesAreDemo ? ' (demo)' : ''} · {status?.zone ? `In ${status.zone}` : 'Awaiting first ping'}
          </Text>
        </View>
        <View style={styles.autoBox}>
          <Text style={styles.autoLabel}>Auto</Text>
          <Switch
            testID="tracking-auto-switch"
            value={auto}
            onValueChange={setAuto}
            trackColor={{ true: colors.trust, false: colors.border }}
            thumbColor="#fff"
          />
        </View>
      </View>

      <View style={styles.mapWrap}>
        <ZoneMap coords={coords} zones={zones} currentZone={status?.zone || 'SAFE'} />

        <View style={styles.overlayPill} pointerEvents="none">
          <View style={[styles.dot, { backgroundColor: zoneColor(status?.zone || 'SAFE') }]} />
          <Text style={styles.overlayText}>
            <Text style={{ fontWeight: '700' }}>{status?.zone || 'SAFE'}</Text>
            {status?.activity ? ` · ${status.activity}` : ''}
          </Text>
        </View>

        <View style={styles.legend} pointerEvents="none">
          <View style={styles.legendItem}>
            <View style={[styles.legendSwatch, { backgroundColor: colors.emergency }]} />
            <Text style={styles.legendLabel}>Red</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendSwatch, { backgroundColor: colors.amber }]} />
            <Text style={styles.legendLabel}>Yellow</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendSwatch, { backgroundColor: colors.safety }]} />
            <Text style={styles.legendLabel}>Safe</Text>
          </View>
        </View>
      </View>
          {zonePopup.visible && (
  <View
    style={[
      styles.zonePopup,
      {
        borderColor:
          zonePopup.zone === 'RED'
            ? colors.emergency
            : colors.amber,
      },
    ]}
  >
    <TouchableOpacity
      style={styles.popupClose}
      onPress={() =>
        setZonePopup({
          visible: false,
          zone: '',
          message: '',
        })
      }
    >
      <Ionicons
        name="close"
        size={18}
        color="#fff"
      />
    </TouchableOpacity>

    <Ionicons
      name={
        zonePopup.zone === 'RED'
          ? 'warning'
          : 'alert-circle'
      }
      size={34}
      color={
        zonePopup.zone === 'RED'
          ? colors.emergency
          : colors.amber
      }
    />

    <Text style={styles.popupTitle}>
      {zonePopup.zone} ZONE
    </Text>

    <Text style={styles.popupText}>
      {zonePopup.message}
    </Text>
  </View>
)}
      <View style={styles.bottomSheet}>
        {permError && (
          <View style={styles.errBox}>
            <Ionicons name="warning-outline" size={16} color={colors.emergency} />
            <Text style={styles.errText}>{permError}</Text>
          </View>
        )}
        {zoneError && (
          <View style={[styles.errBox, { backgroundColor: colors.amberLight }]}>
            <Ionicons name="information-circle-outline" size={16} color={colors.amber} />
            <Text style={[styles.errText, { color: colors.amber }]}>{zoneError}</Text>
          </View>
        )}

        <View style={styles.statusRow}>
          <View style={styles.statusBox}>
            <Text style={styles.statusLbl}>Severity</Text>
            <Text style={[styles.statusVal, { color: severityColor(status?.severity) }]}>
              {status?.severity || 'LOW'}
            </Text>
          </View>
          <View style={styles.statusBox}>
            <Text style={styles.statusLbl}>AI Activity</Text>
            <Text
              style={[
                styles.statusVal,
                {
                  color:
                    status?.activity === 'ANOMALY'
                      ? colors.emergency
                      : status?.activity === 'WARNING'
                      ? colors.amber
                      : colors.safety,
                },
              ]}
            >
              {status?.activity || 'NORMAL'}
            </Text>
          </View>
        </View>

        {status?.description ? (
          <Text style={styles.desc} numberOfLines={2}>
            {status.description}
          </Text>
        ) : null}

        <TouchableOpacity
          testID="tracking-send-btn"
          style={styles.primaryBtn}
          onPress={sendLocation}
          disabled={busy}
        >
          {busy ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Ionicons name="paper-plane" size={18} color="#fff" />
              <Text style={styles.primaryBtnText}>Send Location Now</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface.subtle },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.screen,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
  },
  title: { ...type.h2, color: colors.text.primary },
  sub: { ...type.caption, color: colors.text.secondary, marginTop: 2 },
  autoBox: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  autoLabel: { ...type.caption, color: colors.text.secondary, fontWeight: '600' },
  mapWrap: {
    flex: 1,
    marginHorizontal: spacing.screen,
    borderRadius: radius.xl,
    overflow: 'hidden',
    backgroundColor: colors.primary.light,
  },
  overlayPill: {
    position: 'absolute',
    top: 12,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255,255,255,0.96)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.pill,
    ...shadows.soft,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  overlayText: { ...type.caption, color: colors.text.primary },
  legend: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.96)',
    borderRadius: radius.md,
    paddingHorizontal: 10,
    paddingVertical: 6,
    gap: 12,
    ...shadows.soft,
  },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  legendSwatch: { width: 10, height: 10, borderRadius: 2 },
  legendLabel: { ...type.caption, fontSize: 11, color: colors.text.secondary },
  bottomSheet: {
    backgroundColor: colors.surface.default,
    margin: spacing.screen,
    marginTop: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
    ...shadows.soft,
  },
  errBox: {
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    marginBottom: spacing.sm,
    padding: 8,
    borderRadius: radius.md,
    backgroundColor: colors.emergencyLight,
  },
  errText: { flex: 1, ...type.caption, color: colors.emergency, fontSize: 12 },
  statusRow: { flexDirection: 'row', gap: 12 },
  statusBox: { flex: 1, backgroundColor: colors.surface.subtle, padding: 10, borderRadius: radius.md },
  statusLbl: { ...type.overline, color: colors.text.secondary, fontSize: 10 },
  statusVal: { ...type.h3, marginTop: 2 },
  desc: { ...type.caption, color: colors.text.secondary, marginTop: spacing.sm },
  primaryBtn: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.trust,
    paddingVertical: 14,
    borderRadius: radius.pill,
    marginTop: spacing.md,
  },
  primaryBtnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  zonePopup: {
  position: 'absolute',
  top: 90,
  left: 20,
  right: 20,
  zIndex: 999,
  backgroundColor: 'rgba(15,15,20,0.96)',
  borderWidth: 1.5,
  borderRadius: radius.xl,
  padding: 20,
  alignItems: 'center',
  ...shadows.soft,
},

popupClose: {
  position: 'absolute',
  top: 10,
  right: 10,
  padding: 4,
},

popupTitle: {
  color: '#fff',
  fontSize: 18,
  fontWeight: '800',
  marginTop: 10,
  letterSpacing: 1,
},

popupText: {
  color: '#d1d5db',
  marginTop: 6,
  textAlign: 'center',
  fontSize: 14,
},
});
