import { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Easing } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { getUser, getBaseUrl } from '../src/api';
import { colors, type } from '../src/theme';

export default function Splash() {
  const router = useRouter();
  const scale = useRef(new Animated.Value(0.6)).current;
  const fade = useRef(new Animated.Value(0)).current;
  const slide = useRef(new Animated.Value(20)).current;
  const ringScale = useRef(new Animated.Value(0)).current;
  const ringFade = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scale, { toValue: 1, friction: 6, tension: 60, useNativeDriver: true }),
      Animated.timing(fade, { toValue: 1, duration: 800, useNativeDriver: true }),
      Animated.timing(slide, { toValue: 0, duration: 800, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start();

    // Pulsing ring
    Animated.loop(
      Animated.parallel([
        Animated.timing(ringScale, { toValue: 1.6, duration: 1600, easing: Easing.out(Easing.ease), useNativeDriver: true }),
        Animated.timing(ringFade, { toValue: 0, duration: 1600, useNativeDriver: true }),
      ])
    ).start();

    const t = setTimeout(async () => {
      const base = await getBaseUrl();
      if (!base) {
        router.replace('/settings');
        return;
      }
      const user = await getUser();
      router.replace(user ? '/(tabs)' : '/register');
    }, 1600);
    return () => clearTimeout(t);
  }, []);

  return (
    <LinearGradient colors={[colors.primary.dark, colors.primary.base, colors.primary.light]} style={styles.bg}>
      <View style={styles.center}>
        <View style={styles.shieldWrap}>
          <Animated.View
            style={[
              styles.ring,
              { transform: [{ scale: ringScale }], opacity: ringFade },
            ]}
          />
          <Animated.View style={[styles.shield, { transform: [{ scale }], opacity: fade }]}>
            <Ionicons name="shield-checkmark" size={56} color="#fff" />
          </Animated.View>
        </View>

        <Animated.Text
          style={[styles.title, { opacity: fade, transform: [{ translateY: slide }] }]}
        >
          Digital Guardian
        </Animated.Text>
        <Animated.Text
          style={[styles.tagline, { opacity: fade, transform: [{ translateY: slide }] }]}
        >
          Your safety net, always on.
        </Animated.Text>

        <Animated.View style={[styles.dots, { opacity: fade }]}>
          <Dot delay={0} />
          <Dot delay={150} />
          <Dot delay={300} />
        </Animated.View>
      </View>
    </LinearGradient>
  );
}

function Dot({ delay }: { delay: number }) {
  const v = useRef(new Animated.Value(0.3)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: 500, delay, useNativeDriver: true }),
        Animated.timing(v, { toValue: 0.3, duration: 500, useNativeDriver: true }),
      ])
    ).start();
  }, []);
  return <Animated.View style={[styles.dot, { opacity: v }]} />;
}

const styles = StyleSheet.create({
  bg: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  shieldWrap: { width: 120, height: 120, alignItems: 'center', justifyContent: 'center' },
  ring: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 2,
    borderColor: '#2563EB',
  },
  shield: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(37,99,235,0.25)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    ...type.h1,
    color: '#fff',
    fontSize: 30,
    letterSpacing: 0.5,
    marginTop: 28,
  },
  tagline: { color: 'rgba(255,255,255,0.7)', fontSize: 14, marginTop: 6 },
  dots: { flexDirection: 'row', gap: 8, marginTop: 28 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#fff' },
});
