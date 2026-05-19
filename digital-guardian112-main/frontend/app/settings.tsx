import { useEffect, useState } from 'react';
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
import { Ionicons } from '@expo/vector-icons';
import { api, getBaseUrl, setBaseUrl } from '../src/api';
import { colors, spacing, radius, type, shadows } from '../src/theme';

export default function Settings() {
  const router = useRouter();
  const [url, setUrl] = useState('');
  const [testing, setTesting] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      const u = await getBaseUrl();
      if (u) setUrl(u);
    })();
  }, []);

  const onTest = async () => {
    if (!url.trim()) {
      Alert.alert('Backend URL required', 'Paste your ngrok URL first.');
      return;
    }
    setTesting(true);
    try {
      await setBaseUrl(url);
      const res = await api.ping();
      Alert.alert('Connected', res?.status || 'Backend reachable.');
    } catch (e: any) {
      Alert.alert('Connection failed', e.message || String(e));
    } finally {
      setTesting(false);
    }
  };

  const onSave = async () => {
    if (!url.trim()) {
      Alert.alert('Backend URL required');
      return;
    }
    setSaving(true);
    try {
      await setBaseUrl(url);
      router.replace('/');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <View style={styles.iconBadge}>
            <Ionicons name="server-outline" size={32} color={colors.trust} />
          </View>
          <Text style={styles.title}>Backend Configuration</Text>
          <Text style={styles.subtitle}>
            Paste the ngrok URL printed in your PyCharm terminal. You can update it anytime when ngrok restarts.
          </Text>

          <View style={styles.field}>
            <Text style={styles.label}>Backend URL</Text>
            <TextInput
              testID="settings-url-input"
              value={url}
              onChangeText={setUrl}
              placeholder="https://xxxx-xx-xx.ngrok-free.app"
              placeholderTextColor={colors.text.tertiary}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="url"
              style={styles.input}
            />
          </View>

          <TouchableOpacity
            testID="settings-test-btn"
            style={styles.outlineBtn}
            onPress={onTest}
            disabled={testing}
          >
            {testing ? (
              <ActivityIndicator color={colors.trust} />
            ) : (
              <>
                <Ionicons name="pulse-outline" size={18} color={colors.trust} />
                <Text style={styles.outlineBtnText}>Test Connection</Text>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            testID="settings-save-btn"
            style={styles.primaryBtn}
            onPress={onSave}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.primaryBtnText}>Save & Continue</Text>
            )}
          </TouchableOpacity>

          <View style={styles.infoBox}>
            <Ionicons name="information-circle-outline" size={18} color={colors.text.secondary} />
            <Text style={styles.infoText}>
              Your Flask server runs on port 5000. Run{' '}
              <Text style={styles.code}>ngrok http 5000</Text> and paste the https URL here.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface.subtle },
  container: { padding: spacing.screen, paddingBottom: spacing.xxl },
  iconBadge: {
    width: 64,
    height: 64,
    borderRadius: radius.lg,
    backgroundColor: colors.trustLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.md,
    marginBottom: spacing.lg,
  },
  title: { ...type.h1, color: colors.text.primary },
  subtitle: { ...type.body, color: colors.text.secondary, marginTop: spacing.sm, marginBottom: spacing.xl },
  field: { marginBottom: spacing.lg },
  label: { ...type.caption, color: colors.text.secondary, marginBottom: spacing.sm, fontWeight: '600' },
  input: {
    backgroundColor: colors.surface.default,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
    fontSize: 16,
    color: colors.text.primary,
  },
  outlineBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.trust,
    marginBottom: spacing.md,
  },
  outlineBtnText: { ...type.bodyM, color: colors.trust },
  primaryBtn: {
    backgroundColor: colors.trust,
    paddingVertical: 16,
    borderRadius: radius.pill,
    alignItems: 'center',
    ...shadows.soft,
  },
  primaryBtnText: { ...type.bodyM, color: '#fff', fontWeight: '700' },
  infoBox: {
    flexDirection: 'row',
    gap: 8,
    backgroundColor: colors.trustLight,
    padding: spacing.md,
    borderRadius: radius.md,
    marginTop: spacing.xl,
  },
  infoText: { flex: 1, ...type.caption, color: colors.text.secondary },
  code: { fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace', color: colors.primary.base, fontWeight: '600' },
});
