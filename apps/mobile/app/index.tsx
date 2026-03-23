import { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useAuthStore } from '@/lib/store';
import { COLORS } from '@/lib/utils';

export default function Index() {
  const { token, user, isLoading } = useAuthStore();

  useEffect(() => {
    if (!isLoading) {
      if (token && user) {
        if (user.role === 'courier') {
          router.replace('/courier');
        } else {
          router.replace('/(tabs)');
        }
      } else {
        router.replace('/auth/login');
      }
    }
  }, [isLoading, token, user]);

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={COLORS.primary} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
