import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, KeyboardAvoidingView, Platform, ActivityIndicator,
  Image,
} from 'react-native';
import { router } from 'expo-router';
import { authApi } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import { COLORS } from '@/lib/utils';
import Toast from 'react-native-toast-message';

export default function LoginScreen() {
  const { setAuth } = useAuthStore();
  const [email, setEmail] = useState('admin@koyyufkacisi.com');
  const [password, setPassword] = useState('admin123');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Toast.show({ type: 'error', text1: 'E-posta ve şifre giriniz' });
      return;
    }
    setLoading(true);
    try {
      const res = await authApi.login(email, password);
      await setAuth(res.data.user, res.data.accessToken);
      Toast.show({ type: 'success', text1: 'Hoş geldiniz!', text2: res.data.user.fullName });
      if (res.data.user.role === 'courier') {
        router.replace('/courier');
      } else {
        router.replace('/(tabs)');
      }
    } catch (err: any) {
      Toast.show({
        type: 'error',
        text1: 'Giriş başarısız',
        text2: err.response?.data?.message || 'E-posta veya şifre hatalı',
      });
    } finally {
      setLoading(false);
    }
  };

  const demoAccounts = [
    { label: '👨‍💼 Admin', email: 'admin@koyyufkacisi.com', password: 'admin123' },
    { label: '🚚 Kurye', email: 'kurye1@koyyufkacisi.com', password: 'admin123' },
    { label: '🏭 Üretim', email: 'uretim@koyyufkacisi.com', password: 'admin123' },
  ];

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.logo}>🌾</Text>
          <Text style={styles.title}>Köy Yufkacısı</Text>
          <Text style={styles.subtitle}>ERP Yönetim Sistemi</Text>
        </View>

        {/* Form Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Giriş Yap</Text>

          <Text style={styles.label}>E-posta</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            placeholder="ornek@koyyufkacisi.com"
            placeholderTextColor={COLORS.gray400}
          />

          <Text style={styles.label}>Şifre</Text>
          <TextInput
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            placeholder="••••••••"
            placeholderTextColor={COLORS.gray400}
          />

          <TouchableOpacity
            style={[styles.loginBtn, loading && styles.loginBtnDisabled]}
            onPress={handleLogin}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.loginBtnText}>Giriş Yap</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Demo Accounts */}
        <View style={styles.demoCard}>
          <Text style={styles.demoTitle}>Demo Hesaplar</Text>
          {demoAccounts.map((a) => (
            <TouchableOpacity
              key={a.email}
              style={styles.demoBtn}
              onPress={() => { setEmail(a.email); setPassword(a.password); }}
            >
              <Text style={styles.demoBtnText}>{a.label}</Text>
              <Text style={styles.demoBtnSub}>{a.email}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.primary },
  scroll: { flexGrow: 1, padding: 24, paddingTop: 60 },
  header: { alignItems: 'center', marginBottom: 32 },
  logo: { fontSize: 64, marginBottom: 8 },
  title: { fontSize: 28, fontWeight: '800', color: '#fff', letterSpacing: -0.5 },
  subtitle: { fontSize: 14, color: 'rgba(255,255,255,0.75)', marginTop: 4 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 8,
    marginBottom: 16,
  },
  cardTitle: { fontSize: 20, fontWeight: '700', color: COLORS.gray900, marginBottom: 20 },
  label: { fontSize: 14, fontWeight: '600', color: COLORS.gray700, marginBottom: 6 },
  input: {
    borderWidth: 1.5,
    borderColor: COLORS.gray200,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: COLORS.gray900,
    marginBottom: 16,
    backgroundColor: COLORS.gray50,
  },
  loginBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 4,
  },
  loginBtnDisabled: { opacity: 0.7 },
  loginBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  demoCard: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 16,
    padding: 16,
  },
  demoTitle: { fontSize: 13, fontWeight: '600', color: 'rgba(255,255,255,0.8)', marginBottom: 10 },
  demoBtn: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  demoBtnText: { fontSize: 14, fontWeight: '600', color: '#fff' },
  demoBtnSub: { fontSize: 11, color: 'rgba(255,255,255,0.7)' },
});
