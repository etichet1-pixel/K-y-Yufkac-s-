import { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  RefreshControl, Alert, Linking, Vibration,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { routesApi, ordersApi } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import { formatCurrency, formatDate, COLORS } from '@/lib/utils';
import Toast from 'react-native-toast-message';

const ROUTE_STATUS: Record<string, { label: string; color: string; bg: string }> = {
  planned:     { label: 'Planlandı',   color: '#92400e', bg: '#fef3c7' },
  in_progress: { label: 'Yolda',       color: '#166534', bg: '#dcfce7' },
  completed:   { label: 'Tamamlandı',  color: '#1d4ed8', bg: '#dbeafe' },
};

const STOP_ICON: Record<string, string> = {
  pending: '⏳', arrived: '📍', delivered: '✅', failed: '❌',
};

export default function CourierHome() {
  const { user, logout } = useAuthStore();
  const [routes, setRoutes] = useState<any[]>([]);
  const [activeRoute, setActiveRoute] = useState<any>(null);
  const [pendingOrders, setPendingOrders] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const today = new Date().toISOString().slice(0, 10);

  const load = async () => {
    try {
      const [routesRes, ordersRes] = await Promise.all([
        routesApi.getAll({ date: today }),
        ordersApi.getAll({ status: 'ready', limit: 20 }),
      ]);
      const allRoutes = routesRes.data || [];
      setRoutes(allRoutes);
      const active = allRoutes.find((r: any) => r.status === 'in_progress');
      if (active) {
        const detail = await routesApi.getById(active.id);
        setActiveRoute(detail.data);
      } else {
        setActiveRoute(null);
      }
      setPendingOrders(ordersRes.data.items || []);
    } catch {
      Toast.show({ type: 'error', text1: 'Veriler yüklenemedi' });
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleStartRoute = async (routeId: string) => {
    Alert.alert('Rotayı Başlat', 'Bu rotayı başlatmak istiyor musunuz?', [
      { text: 'İptal', style: 'cancel' },
      {
        text: '🚀 Başlat', onPress: async () => {
          await routesApi.startRoute(routeId);
          Vibration.vibrate(100);
          Toast.show({ type: 'success', text1: 'Rota başlatıldı! İyi yolculuklar 🚚' });
          load();
        }
      },
    ]);
  };

  const handleDeliverStop = async (routeId: string, stopId: string, customerName: string) => {
    Alert.alert(`Teslim Et`, `${customerName} adresine teslim edildi mi?`, [
      { text: 'İptal', style: 'cancel' },
      {
        text: '✅ Teslim Edildi', onPress: async () => {
          await routesApi.completeStop(routeId, stopId);
          Vibration.vibrate([100, 50, 100]);
          Toast.show({ type: 'success', text1: 'Teslim kaydedildi!', text2: customerName });
          load();
        }
      },
    ]);
  };

  const handleCompleteRoute = async (routeId: string) => {
    Alert.alert('Rotayı Tamamla', 'Tüm teslimatları bitirdiniz mi?', [
      { text: 'İptal', style: 'cancel' },
      {
        text: '🎉 Evet, Tamamla', onPress: async () => {
          await routesApi.completeRoute(routeId);
          Toast.show({ type: 'success', text1: 'Rota tamamlandı! 🎉' });
          load();
        }
      },
    ]);
  };

  const openMaps = async (routeId: string) => {
    try {
      const res = await routesApi.getDirectionsUrl(routeId);
      await Linking.openURL(res.data);
    } catch {
      Toast.show({ type: 'error', text1: 'Google Maps açılamadı' });
    }
  };

  const callCustomer = (phone: string) => Linking.openURL(`tel:${phone}`);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 32 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor="#fff" />}
    >
      {/* Courier Header */}
      <View style={styles.header}>
        <View style={styles.courierInfo}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{user?.fullName?.charAt(0) || 'K'}</Text>
          </View>
          <View>
            <Text style={styles.greeting}>Merhaba 👋</Text>
            <Text style={styles.courierName}>{user?.fullName}</Text>
            <Text style={styles.courierRole}>Kurye Paneli</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.logoutBtn} onPress={() => {
          Alert.alert('Çıkış', 'Çıkış yapmak istiyor musunuz?', [
            { text: 'İptal', style: 'cancel' },
            { text: 'Çıkış', style: 'destructive', onPress: logout },
          ]);
        }}>
          <Ionicons name="log-out-outline" size={22} color="rgba(255,255,255,0.8)" />
        </TouchableOpacity>
      </View>

      {/* Active Route Banner */}
      {activeRoute && (
        <View style={styles.activeBanner}>
          <View style={styles.activeBannerTop}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <View style={styles.pulseDot} />
              <Text style={styles.activeBannerTitle}>Aktif Rota</Text>
            </View>
            <TouchableOpacity onPress={() => openMaps(activeRoute.id)} style={styles.mapsBtn}>
              <Ionicons name="navigate" size={16} color={COLORS.primary} />
              <Text style={styles.mapsBtnText}>Harita Aç</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.activeRouteName}>{activeRoute.name}</Text>
          <View style={styles.routeStats}>
            <View style={styles.routeStat}>
              <Text style={styles.routeStatValue}>{activeRoute.stops?.length || 0}</Text>
              <Text style={styles.routeStatLabel}>Durak</Text>
            </View>
            <View style={styles.routeStat}>
              <Text style={styles.routeStatValue}>
                {activeRoute.stops?.filter((s: any) => s.status === 'delivered').length || 0}
              </Text>
              <Text style={styles.routeStatLabel}>Teslim</Text>
            </View>
            <View style={styles.routeStat}>
              <Text style={styles.routeStatValue}>
                {activeRoute.estimatedDistance?.toFixed(0) || '-'} km
              </Text>
              <Text style={styles.routeStatLabel}>Mesafe</Text>
            </View>
          </View>

          {/* Stops */}
          <View style={styles.stopsList}>
            {activeRoute.stops
              ?.sort((a: any, b: any) => a.stopOrder - b.stopOrder)
              .map((stop: any) => (
                <View key={stop.id} style={[styles.stopItem, stop.status === 'delivered' && styles.stopItemDone]}>
                  <View style={styles.stopLeft}>
                    <Text style={styles.stopNum}>{stop.stopOrder}</Text>
                  </View>
                  <View style={styles.stopInfo}>
                    <Text style={styles.stopCustomer}>{stop.order?.customer?.fullName}</Text>
                    <Text style={styles.stopAddress} numberOfLines={1}>{stop.address}</Text>
                    <Text style={styles.stopAmount}>{formatCurrency(stop.order?.total || 0)}</Text>
                  </View>
                  <View style={styles.stopActions}>
                    <TouchableOpacity
                      style={styles.callBtn}
                      onPress={() => callCustomer(stop.order?.customer?.phone)}
                    >
                      <Ionicons name="call" size={16} color={COLORS.success} />
                    </TouchableOpacity>
                    {stop.status === 'pending' ? (
                      <TouchableOpacity
                        style={styles.deliverBtn}
                        onPress={() => handleDeliverStop(activeRoute.id, stop.id, stop.order?.customer?.fullName)}
                      >
                        <Text style={styles.deliverBtnText}>Teslim</Text>
                      </TouchableOpacity>
                    ) : (
                      <Text style={{ fontSize: 22 }}>{STOP_ICON[stop.status]}</Text>
                    )}
                  </View>
                </View>
              ))}
          </View>

          {/* Complete Route Button */}
          {activeRoute.stops?.every((s: any) => s.status === 'delivered') && (
            <TouchableOpacity
              style={styles.completeRouteBtn}
              onPress={() => handleCompleteRoute(activeRoute.id)}
            >
              <Ionicons name="checkmark-circle" size={20} color="#fff" />
              <Text style={styles.completeRouteBtnText}>🎉 Rotayı Tamamla</Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      {/* Today's Routes */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Bugünkü Rotalar</Text>
        {routes.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={{ fontSize: 40 }}>🚚</Text>
            <Text style={styles.emptyText}>Bugün için rota atanmadı</Text>
          </View>
        ) : routes.map((route) => {
          const status = ROUTE_STATUS[route.status];
          const completedCount = route.stops?.filter((s: any) => s.status === 'delivered').length || 0;
          return (
            <View key={route.id} style={styles.routeCard}>
              <View style={styles.routeCardTop}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.routeName}>{route.name}</Text>
                  <View style={[styles.badge, { backgroundColor: status.bg, alignSelf: 'flex-start', marginTop: 4 }]}>
                    <Text style={[styles.badgeText, { color: status.color }]}>{status.label}</Text>
                  </View>
                </View>
                <Ionicons name="car" size={28} color={COLORS.primary} />
              </View>
              <View style={styles.routeCardStats}>
                <Text style={styles.routeStatText}>📍 {route.stops?.length || 0} durak</Text>
                <Text style={styles.routeStatText}>✅ {completedCount} teslim</Text>
                <Text style={styles.routeStatText}>📏 {route.estimatedDistance?.toFixed(0) || '-'} km</Text>
              </View>
              <View style={styles.routeCardActions}>
                {route.status === 'planned' && (
                  <TouchableOpacity
                    style={styles.startBtn}
                    onPress={() => handleStartRoute(route.id)}
                  >
                    <Ionicons name="play" size={16} color="#fff" />
                    <Text style={styles.startBtnText}>Rotayı Başlat</Text>
                  </TouchableOpacity>
                )}
                <TouchableOpacity
                  style={styles.mapsOutlineBtn}
                  onPress={() => openMaps(route.id)}
                >
                  <Ionicons name="map-outline" size={16} color={COLORS.primary} />
                  <Text style={styles.mapsOutlineBtnText}>Haritada Gör</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        })}
      </View>

      {/* Pending Pickups */}
      {pendingOrders.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Teslim Bekleyen Siparişler ({pendingOrders.length})</Text>
          {pendingOrders.slice(0, 5).map((order) => (
            <View key={order.id} style={styles.pendingCard}>
              <View style={{ flex: 1 }}>
                <Text style={styles.pendingOrderNum}>{order.orderNumber}</Text>
                <Text style={styles.pendingCustomer}>{order.customer?.fullName}</Text>
                <Text style={styles.pendingAddress} numberOfLines={1}>{order.deliveryAddress || 'Adres yok'}</Text>
              </View>
              <View style={{ alignItems: 'flex-end', gap: 8 }}>
                <Text style={styles.pendingAmount}>{formatCurrency(order.total)}</Text>
                <TouchableOpacity onPress={() => callCustomer(order.customer?.phone)}>
                  <Ionicons name="call-outline" size={20} color={COLORS.primary} />
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.gray50 },
  header: {
    backgroundColor: COLORS.primary,
    paddingTop: 56,
    paddingBottom: 24,
    paddingHorizontal: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  courierInfo: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  avatar: { width: 52, height: 52, borderRadius: 26, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' },
  avatarText: { fontSize: 22, fontWeight: '700', color: '#fff' },
  greeting: { fontSize: 13, color: 'rgba(255,255,255,0.75)' },
  courierName: { fontSize: 18, fontWeight: '700', color: '#fff' },
  courierRole: { fontSize: 12, color: 'rgba(255,255,255,0.7)', marginTop: 2 },
  logoutBtn: { padding: 10 },
  activeBanner: {
    margin: 16,
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 18,
    borderWidth: 2,
    borderColor: COLORS.success,
    shadowColor: COLORS.success,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  activeBannerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  pulseDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: COLORS.success },
  activeBannerTitle: { fontSize: 13, fontWeight: '700', color: COLORS.success },
  activeRouteName: { fontSize: 18, fontWeight: '700', color: COLORS.gray900, marginBottom: 12 },
  mapsBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#fef3c7', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6 },
  mapsBtnText: { fontSize: 12, fontWeight: '600', color: COLORS.primary },
  routeStats: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  routeStat: { flex: 1, backgroundColor: COLORS.gray50, borderRadius: 10, padding: 10, alignItems: 'center' },
  routeStatValue: { fontSize: 18, fontWeight: '800', color: COLORS.gray900 },
  routeStatLabel: { fontSize: 11, color: COLORS.gray400 },
  stopsList: { gap: 10 },
  stopItem: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: COLORS.gray50, borderRadius: 12, padding: 12 },
  stopItemDone: { opacity: 0.5 },
  stopLeft: { width: 28, height: 28, borderRadius: 14, backgroundColor: COLORS.primary, justifyContent: 'center', alignItems: 'center' },
  stopNum: { color: '#fff', fontSize: 13, fontWeight: '700' },
  stopInfo: { flex: 1 },
  stopCustomer: { fontSize: 14, fontWeight: '700', color: COLORS.gray900 },
  stopAddress: { fontSize: 12, color: COLORS.gray500, marginTop: 2 },
  stopAmount: { fontSize: 12, fontWeight: '600', color: COLORS.primary, marginTop: 2 },
  stopActions: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  callBtn: { width: 34, height: 34, backgroundColor: '#dcfce7', borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
  deliverBtn: { backgroundColor: COLORS.success, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8 },
  deliverBtnText: { color: '#fff', fontSize: 13, fontWeight: '700' },
  completeRouteBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: COLORS.success, borderRadius: 14, padding: 16, marginTop: 16 },
  completeRouteBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  section: { paddingHorizontal: 16, paddingTop: 8 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: COLORS.gray900, marginBottom: 12 },
  emptyCard: { backgroundColor: '#fff', borderRadius: 16, padding: 32, alignItems: 'center', gap: 10 },
  emptyText: { fontSize: 14, color: COLORS.gray400, textAlign: 'center' },
  routeCard: { backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 10, elevation: 1 },
  routeCardTop: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  routeName: { fontSize: 16, fontWeight: '700', color: COLORS.gray900 },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  badgeText: { fontSize: 11, fontWeight: '600' },
  routeCardStats: { flexDirection: 'row', gap: 16, marginBottom: 12 },
  routeStatText: { fontSize: 13, color: COLORS.gray500 },
  routeCardActions: { flexDirection: 'row', gap: 10 },
  startBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: COLORS.primary, borderRadius: 12, paddingVertical: 12 },
  startBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  mapsOutlineBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, borderWidth: 1.5, borderColor: COLORS.primary, borderRadius: 12, paddingVertical: 12 },
  mapsOutlineBtnText: { color: COLORS.primary, fontWeight: '700', fontSize: 14 },
  pendingCard: { backgroundColor: '#fff', borderRadius: 14, padding: 14, marginBottom: 8, flexDirection: 'row', elevation: 1 },
  pendingOrderNum: { fontSize: 11, fontFamily: 'monospace', color: COLORS.primary, fontWeight: '700' },
  pendingCustomer: { fontSize: 14, fontWeight: '700', color: COLORS.gray900, marginTop: 2 },
  pendingAddress: { fontSize: 12, color: COLORS.gray400, marginTop: 2 },
  pendingAmount: { fontSize: 14, fontWeight: '700', color: COLORS.gray900 },
} as any);
