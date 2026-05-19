import { useEffect, useRef } from 'react';
import { StyleSheet, Platform, TouchableOpacity } from 'react-native';

import MapView, {
  Polygon,
  Marker,
  PROVIDER_GOOGLE,
  Region,
} from 'react-native-maps';

import { Ionicons } from '@expo/vector-icons';

import { colors, shadows } from '../theme';

export type ZoneMapProps = {
  coords: { lat: number; lng: number } | null;

  zones: {
    name: string;
    level: string;
    coordinates: {
      latitude: number;
      longitude: number;
    }[];
  }[];

  currentZone: string;

  onRecenter?: () => void;
};

function zoneColor(zone: string) {
  if (zone === 'RED') return colors.emergency;

  if (zone === 'YELLOW') return colors.amber;

  return colors.safety;
}

export default function ZoneMap({
  coords,
  zones,
  currentZone,
}: ZoneMapProps) {
  const mapRef = useRef<MapView | null>(null);

  const didAutoCenter = useRef(false);

  const initialRegion: Region = coords
    ? {
        latitude: coords.lat,
        longitude: coords.lng,
        latitudeDelta: 0.02,
        longitudeDelta: 0.02,
      }
    : zones[0]?.coordinates?.[0]
    ? {
        latitude: zones[0].coordinates[0].latitude,
        longitude: zones[0].coordinates[0].longitude,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      }
    : {
        latitude: 17.385,
        longitude: 78.4867,
        latitudeDelta: 0.08,
        longitudeDelta: 0.08,
      };

  useEffect(() => {
    if (coords && mapRef.current && !didAutoCenter.current) {
      didAutoCenter.current = true;

      mapRef.current.animateToRegion(
        {
          latitude: coords.lat,
          longitude: coords.lng,
          latitudeDelta: 0.02,
          longitudeDelta: 0.02,
        },
        800
      );
    }
  }, [coords]);

  const recenter = () => {
    if (coords && mapRef.current) {
      mapRef.current.animateToRegion(
        {
          latitude: coords.lat,
          longitude: coords.lng,
          latitudeDelta: 0.02,
          longitudeDelta: 0.02,
        },
        600
      );
    }
  };

  return (
    <>
      <MapView
        ref={(r) => {
          mapRef.current = r;
        }}
        provider={
          Platform.OS === 'android'
            ? PROVIDER_GOOGLE
            : undefined
        }
        style={StyleSheet.absoluteFill}
        initialRegion={initialRegion}
        showsUserLocation
        showsMyLocationButton={false}
        testID="tracking-map"
        onMapReady={() => {
          if (
            coords &&
            mapRef.current &&
            !didAutoCenter.current
          ) {
            didAutoCenter.current = true;

            mapRef.current.animateToRegion(
              {
                latitude: coords.lat,
                longitude: coords.lng,
                latitudeDelta: 0.02,
                longitudeDelta: 0.02,
              },
              800
            );
          }
        }}
      >
        {zones.map((z, i) => (
          <Polygon
            key={`zone-${i}`}
            coordinates={z.coordinates.map((c: any) => ({
                  latitude: c[0],
                  longitude: c[1],
                }))}
            strokeColor={
              z.level === 'RED'
                ? 'red'
                : z.level === 'YELLOW'
                ? 'yellow'
                : 'green'
            }
            fillColor={
              z.level === 'RED'
                ? 'rgba(255,0,0,0.35)'
                : z.level === 'YELLOW'
                ? 'rgba(255,255,0,0.35)'
                : 'rgba(0,255,0,0.25)'
            }
            strokeWidth={4}
          />
        ))}

        {coords && (
          <Marker
            coordinate={{
              latitude: coords.lat,
              longitude: coords.lng,
            }}
            title="You"
            description={
              currentZone
                ? `Zone: ${currentZone}`
                : 'Current location'
            }
            pinColor={zoneColor(currentZone || 'SAFE')}
          />
        )}
      </MapView>

      <TouchableOpacity
        testID="tracking-recenter-btn"
        style={styles.fab}
        onPress={recenter}
        activeOpacity={0.8}
      >
        <Ionicons
          name="locate"
          size={20}
          color={colors.trust}
        />
      </TouchableOpacity>
    </>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    bottom: 16,
    right: 16,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.medium,
  },
});