import { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  RefreshControl, ActivityIndicator, Dimensions,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { BarChart } from 'react-native-chart-kit';
import { reportsApi, ordersApi } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import { formatCurrency, formatDateTime, ORDER_STATUS, COLORS } from '@/lib/utils';
import Toast from 'react-native-toast-message';

const { width } = Dimensions.get('window');

function StatCard({ title, value, sub, iconName, color, bg }: any) {
  return (
    <View style={[styles.statCard, { borderLeftColor: color }]}>
      <View style={[styles.statIcon, { backgroundColor: bg }]}>
        <Ionicons name={iconName} size={22} color={color} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.statTitle}>{title}</Text>
        <Text style={styles.statValue}>{value}</Text>
        {sub && <Text style={styles.statSub}>{sub}</Text>}
      </View>
    </View>
  );
}

export default function DashboardScreen() {
  const { user, logout } = useAuthStore();
  const [dashboard, setDashboard] = useState<any>(null);
  const [forecast, setForecast] = useState<any>(null);
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    try {
      const [dashRes, forecastRes, ordersRes] = await Promise.all([
        reportsApi.getDashboard(),
        reportsApi.getAiForecast(),
        ordersApi.getAll({ limit: 5 }),
      ]);
      setDashboard(dashRes.data);
      setForecast(forecastRes.data);
      setRecentOrders(ordersRes.data.items || []);
    } catch {
      Toast.show({ type: 'error', text1: 'Veriler yüklenemedi' });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { load(); }, []);

  const onRefresh = () => { setRefreshing(true); load(); };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={{ fontSize: 48, marginBottom: 16 }}>🌾</Text>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  const today = dashboard?.today || {};
  const finance = dashboard?.finance || {};
  const monthlyTrend = dashboard?.monthlyTrend || [];

  const chartData = {
    labels: monthlyTrend.slice(-4).map((m: any) => m.label?.slice(0, 3) || ''),
    datasets: [
      { data: monthlyTrend.slice(-4).map((m: any) => m.income || 0), color: () => COLORS.success },
      { data: monthlyTrend.slice(-4).map((m: any) => m.expense || 0), color: () => COLORS.danger },
    ],
    legend: ['Gelir', 'Gider'],
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 24 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Merhaba, {user?.fullName?.split(' ')[0]} 👋</Text>
          <Text style={styles.date}>
            {new Date().toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' })}
          </Text>
        </View>
        <TouchableOpacity onPress={logout} style={styles.logoutBtn}>
          <Ionicons name="log-out-outline" size={22} color={COLORS.gray500} />
        </TouchableOpacity>
      </View>

      {/* Stats */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Bugün</Text>
        <StatCard
          title="Toplam Sipariş"
          value={today.totalOrders || 0}
          sub={`${today.pendingCount || 0} bekliyor`}
          iconName="cart"
          color={COLORS.info}
          bg="#dbeafe"
        />
        <StatCard
          title="Günlük Ciro"
          value={formatCurrency(today.totalRevenue || 0)}
          sub="KDV dahil"
          iconName="cash"
          color={COLORS.success}
          bg="#dcfce7"
        />
        <StatCard
          title="Aylık Kâr"
          value={formatCurrency(finance.netProfit || 0)}
          sub={`Marj: %${finance.profitMargin || 0}`}
          iconName="trending-up"
          color={COLORS.primary}
          bg="#fef3c7"
        />
      </View>

      {/* AI Forecast */}
      {forecast && (
        <View style={styles.forecastCard}>
          <View style={styles.forecastHeader}>
            <Ionicons name="flash" size={20} color="#fff" />
            <Text style={styles.forecastTitle}> AI Satış Tahmini</Text>
          </View>
          <Text style={styles.forecastText}>{forecast.suggestion}</Text>
          <View style={styles.forecastRow}>
            <View style={styles.forecastStat}>
              <Text style={styles.forecastStatLabel}>Bu Ay Tahmini</Text>
              <Text style={styles.forecastStatValue}>
                {formatCurrency(forecast.projectedCurrentMonth || 0)}
              </Text>
            </View>
            <View style={styles.forecastStat}>
              <Text style={styles.forecastStatLabel}>Büyüme</Text>
              <Text style={styles.forecastStatValue}>
                {forecast.growthRate >= 0 ? '+' : ''}{forecast.growthRate}%
              </Text>
            </View>
          </View>
        </View>
      )}

      {/* Chart */}
      {monthlyTrend.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Aylık Gelir / Gider</Text>
          <View style={styles.chartCard}>
            <BarChart
              data={chartData}
              width={width - 64}
              height={160}
              chartConfig={{
                backgroundColor: '#fff',
                backgroundGradientFrom: '#fff',
                backgroundGradientTo: '#fff',
                color: (opacity = 1) => `rgba(237,135,22,${opacity})`,
                labelColor: () => COLORS.gray500,
                barPercentage: 0.6,
              }}
              style={{ borderRadius: 12 }}
              showValuesOnTopOfBars={false}
              withInnerLines={false}
            />
          </View>
        </View>
      )}

      {/* Recent Orders */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Son Siparişler</Text>
          <TouchableOpacity onPress={() => router.push('/(tabs)/orders')}>
            <Text style={styles.seeAll}>Tümü →</Text>
          </TouchableOpacity>
        </View>
        {recentOrders.map((order) => {
          const status = ORDER_STATUS[order.status];
          return (
            <View key={order.id} style={styles.orderItem}>
              <View style={{ flex: 1 }}>
                <Text style={styles.orderNumber}>{order.orderNumber}</Text>
                <Text style={styles.orderCustomer}>{order.customer?.fullName}</Text>
                <Text style={styles.orderDate}>{formatDateTime(order.createdAt)}</Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={styles.orderAmount}>{formatCurrency(order.total)}</Text>
                <View style={[styles.badge, { backgroundColor: status?.bg }]}>
                  <Text style={[styles.badgeText, { color: status?.color }]}>{status?.label}</Text>
                </View>
              </View>
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.gray50 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' },
  header: {
    backgroundColor: COLORS.primary,
    paddingTop: 56,
    paddingBottom: 20,
    paddingHorizontal: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greeting: { fontSize: 20, fontWeight: '700', color: '#fff' },
  date: { fontSize: 13, color: 'rgba(255,255,255,0.8)', marginTop: 2 },
  logoutBtn: { padding: 8, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 10 },
  section: { paddingHorizontal: 16, paddingTop: 20 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: COLORS.gray900, marginBottom: 12 },
  seeAll: { fontSize: 13, color: COLORS.primary, fontWeight: '600' },
  statCard: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  statIcon: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  statTitle: { fontSize: 12, color: COLORS.gray500, fontWeight: '500' },
  statValue: { fontSize: 20, fontWeight: '800', color: COLORS.gray900, marginVertical: 2 },
  statSub: { fontSize: 11, color: COLORS.gray400 },
  forecastCard: {
    marginHorizontal: 16,
    marginTop: 16,
    backgroundColor: COLORS.primaryDark,
    borderRadius: 18,
    padding: 20,
  },
  forecastHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  forecastTitle: { fontSize: 16, fontWeight: '700', color: '#fff' },
  forecastText: { fontSize: 13, color: 'rgba(255,255,255,0.85)', marginBottom: 14, lineHeight: 18 },
  forecastRow: { flexDirection: 'row', gap: 12 },
  forecastStat: { flex: 1, backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 12, padding: 12 },
  forecastStatLabel: { fontSize: 11, color: 'rgba(255,255,255,0.7)', marginBottom: 4 },
  forecastStatValue: { fontSize: 16, fontWeight: '700', color: '#fff' },
  chartCard: { backgroundColor: '#fff', borderRadius: 16, padding: 16, elevation: 2 },
  orderItem: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 14,
    marginBottom: 8,
    flexDirection: 'row',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
  },
  orderNumber: { fontSize: 12, fontFamily: 'monospace', color: COLORS.primary, fontWeight: '700' },
  orderCustomer: { fontSize: 14, fontWeight: '600', color: COLORS.gray900, marginTop: 2 },
  orderDate: { fontSize: 11, color: COLORS.gray400, marginTop: 2 },
  orderAmount: { fontSize: 15, fontWeight: '700', color: COLORS.gray900 },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, marginTop: 4 },
  badgeText: { fontSize: 11, fontWeight: '600' },
});
