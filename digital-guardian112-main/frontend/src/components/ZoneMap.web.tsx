import { View, Text, StyleSheet, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, type } from '../theme';

export type ZoneMapProps = {
  coords: { lat: number; lng: number } | null;
  zones: { name: string; lat: number; lng: number; radius: number }[];
  currentZone: string;
  onRecenter?: () => void;
};

// Web fallback — react-native-maps doesn't support web.
export default function ZoneMap({ coords }: ZoneMapProps) {
  return (
    <View style={styles.wrap}>
      <Ionicons name="map-outline" size={48} color={colors.text.tertiary} />
      <Text style={styles.title}>Map preview is mobile-only</Text>
      <Text style={styles.text}>
        Open the app in Expo Go on your phone to view the live map with zone circles.
      </Text>
      {coords && (
        <Text style={styles.coords}>
          Your coords: {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.lg, backgroundColor: colors.primary.base },
  title: { ...type.h3, color: '#fff', marginTop: spacing.md },
  text: { ...type.body, color: 'rgba(255,255,255,0.7)', textAlign: 'center', marginTop: 4 },
  coords: { ...type.caption, color: 'rgba(255,255,255,0.6)', marginTop: spacing.md, fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' },
});
