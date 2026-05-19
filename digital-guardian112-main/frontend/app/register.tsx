import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { api, setUser } from '../src/api';
import { colors, spacing, radius, type, shadows } from '../src/theme';

export default function Register() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);

  const onRegister = async () => {
    if (!name.trim() || !phone.trim()) {
      Alert.alert('Missing details', 'Please enter both your name and phone number.');
      return;
    }
    setLoading(true);
    try {
      const user = await api.register(name.trim(), phone.trim());
      await setUser(user);
      router.replace('/(tabs)');
    } catch (e: any) {
      Alert.alert('Registration failed', e.message || String(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <LinearGradient
            colors={[colors.primary.base, colors.primary.light]}
            style={styles.heroBadge}
          >
            <Ionicons name="shield-checkmark" size={36} color="#fff" />
          </LinearGradient>

          <Text style={styles.title}>Welcome to{'\n'}Digital Guardian</Text>
          <Text style={styles.subtitle}>
            Your safety net while exploring the city. Register to receive a Digital ID and live protection.
          </Text>

          <View style={styles.field}>
            <Text style={styles.label}>Full Name</Text>
            <View style={styles.inputWrap}>
              <Ionicons name="person-outline" size={18} color={colors.text.tertiary} />
              <TextInput
                testID="register-name-input"
                value={name}
                onChangeText={setName}
                placeholder="e.g. Aarav Sharma"
                placeholderTextColor={colors.text.tertiary}
                style={styles.input}
                autoCapitalize="words"
              />
            </View>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Phone Number</Text>
            <View style={styles.inputWrap}>
              <Ionicons name="call-outline" size={18} color={colors.text.tertiary} />
              <TextInput
                testID="register-phone-input"
                value={phone}
                onChangeText={setPhone}
                placeholder="+91 98XXXXXX12"
                placeholderTextColor={colors.text.tertiary}
                style={styles.input}
                keyboardType="phone-pad"
              />
            </View>
          </View>

          <TouchableOpacity
            testID="register-submit-btn"
            style={styles.primaryBtn}
            onPress={onRegister}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Text style={styles.primaryBtnText}>Get my Digital ID</Text>
                <Ionicons name="arrow-forward" size={18} color="#fff" />
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.push('/settings')} style={styles.linkBtn}>
            <Ionicons name="settings-outline" size={16} color={colors.text.secondary} />
            <Text style={styles.linkText}>Backend Settings</Text>
          </TouchableOpacity>

          <Text style={styles.tos}>
            By continuing you agree that location data is used to enhance your safety only.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface.subtle },
  container: { padding: spacing.screen, paddingBottom: spacing.xxl },
  heroBadge: {
    width: 72,
    height: 72,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.lg,
    marginBottom: spacing.lg,
    ...shadows.medium,
  },
  title: { ...type.h1, color: colors.text.primary, fontSize: 30, lineHeight: 38 },
  subtitle: { ...type.body, color: colors.text.secondary, marginTop: spacing.sm, marginBottom: spacing.xl },
  field: { marginBottom: spacing.md },
  label: { ...type.caption, color: colors.text.secondary, marginBottom: spacing.sm, fontWeight: '600' },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.surface.default,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
  },
  input: { flex: 1, paddingVertical: 14, fontSize: 16, color: colors.text.primary },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.trust,
    paddingVertical: 16,
    borderRadius: radius.pill,
    marginTop: spacing.md,
    ...shadows.soft,
  },
  primaryBtnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  linkBtn: {
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
  },
  linkText: { ...type.caption, color: colors.text.secondary, fontWeight: '600' },
  tos: { ...type.caption, color: colors.text.tertiary, textAlign: 'center', marginTop: spacing.md },
});
