import { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Dimensions,
  RefreshControl, TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LineChart } from 'react-native-chart-kit';
import { reportsApi, financeApi } from '@/lib/api';
import { formatCurrency, COLORS } from '@/lib/utils';
import { useAuthStore } from '@/lib/store';
import Toast from 'react-native-toast-message';

const { width } = Dimensions.get('window');

export default function ReportsScreen() {
  const [dashboard, setDashboard] = useState<any>(null);
  const [forecast, setForecast] = useState<any>(null);
  const [refreshing, setRefreshing] = useState(false);
  const { logout } = useAuthStore();

  const load = async () => {
    try {
      const [dashRes, forecastRes] = await Promise.all([
        reportsApi.getDashboard(),
        reportsApi.getAiForecast(),
      ]);
      setDashboard(dashRes.data);
      setForecast(forecastRes.data);
    } catch {
      Toast.show({ type: 'error', text1: 'Raporlar yüklenemedi' });
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => { load(); }, []);

  const dailyRevenue = dashboard?.dailyRevenue?.slice(-14) || [];
  const chartData = {
    labels: dailyRevenue.filter((_: any, i: number) => i % 2 === 0).map((d: any) => d.date?.slice(5) || ''),
    datasets: [{ data: dailyRevenue.map((d: any) => d.revenue || 0) }],
  };

  const finance = dashboard?.finance || {};
  const today = dashboard?.today || {};

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 32 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={COLORS.primary} />}
    >
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Raporlar</Text>
          <Text style={styles.headerSub}>Analiz & AI Tahmin</Text>
        </View>
        <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
          <Ionicons name="log-out-outline" size={20} color="rgba(255,255,255,0.8)" />
        </TouchableOpacity>
      </View>

      {/* Summary Cards */}
      <View style={styles.grid}>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryIcon}>💰</Text>
          <Text style={styles.summaryLabel}>Bu Ay Gelir</Text>
          <Text style={styles.summaryValue}>{formatCurrency(finance.totalIncome || 0)}</Text>
        </View>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryIcon}>📉</Text>
          <Text style={styles.summaryLabel}>Bu Ay Gider</Text>
          <Text style={styles.summaryValue}>{formatCurrency(finance.totalExpense || 0)}</Text>
        </View>
        <View style={[styles.summaryCard, { borderLeftColor: COLORS.primary, borderLeftWidth: 3 }]}>
          <Text style={styles.summaryIcon}>🏆</Text>
          <Text style={styles.summaryLabel}>Net Kâr</Text>
          <Text style={[styles.summaryValue, { color: finance.netProfit >= 0 ? COLORS.success : COLORS.danger }]}>
            {formatCurrency(finance.netProfit || 0)}
          </Text>
        </View>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryIcon}>📊</Text>
          <Text style={styles.summaryLabel}>Kâr Marjı</Text>
          <Text style={styles.summaryValue}>%{finance.profitMargin || 0}</Text>
        </View>
      </View>

      {/* AI Forecast */}
      {forecast && (
        <View style={styles.aiCard}>
          <View style={styles.aiHeader}>
            <Ionicons name="hardware-chip" size={22} color="#fff" />
            <Text style={styles.aiTitle}> AI Satış Tahmini</Text>
          </View>
          <View style={styles.aiStats}>
            <View style={styles.aiStat}>
              <Text style={styles.aiStatLabel}>Bu Ay Tahmini</Text>
              <Text style={styles.aiStatValue}>{formatCurrency(forecast.projectedCurrentMonth || 0)}</Text>
            </View>
            <View style={styles.aiStat}>
              <Text style={styles.aiStatLabel}>Sonraki Ay</Text>
              <Text style={styles.aiStatValue}>{formatCurrency(forecast.forecastNextMonth || 0)}</Text>
            </View>
            <View style={styles.aiStat}>
              <Text style={styles.aiStatLabel}>Büyüme</Text>
              <Text style={[styles.aiStatValue, { color: forecast.growthRate >= 0 ? '#86efac' : '#fca5a5' }]}>
                {forecast.growthRate >= 0 ? '+' : ''}{forecast.growthRate}%
              </Text>
            </View>
          </View>
          <View style={styles.aiSuggestion}>
            <Ionicons name="bulb-outline" size={16} color="rgba(255,255,255,0.8)" />
            <Text style={styles.aiSuggestionText}>{forecast.suggestion}</Text>
          </View>
          {forecast.insights?.map((insight: string, i: number) => (
            <Text key={i} style={styles.aiInsight}>• {insight}</Text>
          ))}
        </View>
      )}

      {/* Today Quick Stats */}
      <View style={styles.todayCard}>
        <Text style={styles.todayTitle}>Bugün</Text>
        <View style={styles.todayRow}>
          <View style={styles.todayStat}>
            <Text style={styles.todayStatValue}>{today.totalOrders || 0}</Text>
            <Text style={styles.todayStatLabel}>Sipariş</Text>
          </View>
          <View style={styles.todayDivider} />
          <View style={styles.todayStat}>
            <Text style={styles.todayStatValue}>{today.pendingCount || 0}</Text>
            <Text style={styles.todayStatLabel}>Bekleyen</Text>
          </View>
          <View style={styles.todayDivider} />
          <View style={styles.todayStat}>
            <Text style={styles.todayStatValue}>{today.deliveringCount || 0}</Text>
            <Text style={styles.todayStatLabel}>Dağıtımda</Text>
          </View>
          <View style={styles.todayDivider} />
          <View style={styles.todayStat}>
            <Text style={[styles.todayStatValue, { color: COLORS.success }]}>
              {formatCurrency(today.totalRevenue || 0)}
            </Text>
            <Text style={styles.todayStatLabel}>Ciro</Text>
          </View>
        </View>
      </View>

      {/* Revenue Chart */}
      {dailyRevenue.length > 0 && (
        <View style={styles.chartSection}>
          <Text style={styles.chartTitle}>Son 14 Gün Satış Trendi</Text>
          <View style={styles.chartCard}>
            <LineChart
              data={chartData}
              width={width - 64}
              height={160}
              chartConfig={{
                backgroundColor: '#fff',
                backgroundGradientFrom: '#fff',
                backgroundGradientTo: '#fff',
                color: (opacity = 1) => `rgba(237,135,22,${opacity})`,
                labelColor: () => COLORS.gray400,
                strokeWidth: 2.5,
                propsForDots: { r: '3', strokeWidth: '2', stroke: COLORS.primary },
              }}
              bezier
              style={{ borderRadius: 12 }}
              withInnerLines={false}
              withOuterLines={false}
            />
          </View>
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
    paddingBottom: 16,
    paddingHorizontal: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: { fontSize: 20, fontWeight: '700', color: '#fff' },
  headerSub: { fontSize: 13, color: 'rgba(255,255,255,0.8)', marginTop: 2 },
  logoutBtn: { padding: 8 },
  grid: { padding: 16, flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  summaryCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    width: (width - 48) / 2,
    elevation: 1,
  },
  summaryIcon: { fontSize: 24, marginBottom: 6 },
  summaryLabel: { fontSize: 12, color: COLORS.gray500 },
  summaryValue: { fontSize: 16, fontWeight: '800', color: COLORS.gray900, marginTop: 4 },
  aiCard: {
    marginHorizontal: 16,
    backgroundColor: '#4f46e5',
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
  },
  aiHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  aiTitle: { fontSize: 16, fontWeight: '700', color: '#fff' },
  aiStats: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  aiStat: { flex: 1, backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 12, padding: 12 },
  aiStatLabel: { fontSize: 10, color: 'rgba(255,255,255,0.7)', marginBottom: 4 },
  aiStatValue: { fontSize: 14, fontWeight: '700', color: '#fff' },
  aiSuggestion: { flexDirection: 'row', gap: 6, marginBottom: 8 },
  aiSuggestionText: { flex: 1, fontSize: 13, color: 'rgba(255,255,255,0.9)', lineHeight: 18 },
  aiInsight: { fontSize: 12, color: 'rgba(255,255,255,0.75)', marginBottom: 4 },
  todayCard: {
    marginHorizontal: 16,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    elevation: 1,
  },
  todayTitle: { fontSize: 14, fontWeight: '700', color: COLORS.gray700, marginBottom: 12 },
  todayRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  todayStat: { flex: 1, alignItems: 'center' },
  todayStatValue: { fontSize: 16, fontWeight: '800', color: COLORS.gray900 },
  todayStatLabel: { fontSize: 10, color: COLORS.gray400, marginTop: 3 },
  todayDivider: { width: 1, height: 32, backgroundColor: COLORS.gray100 },
  chartSection: { paddingHorizontal: 16 },
  chartTitle: { fontSize: 16, fontWeight: '700', color: COLORS.gray900, marginBottom: 12 },
  chartCard: { backgroundColor: '#fff', borderRadius: 16, padding: 16, elevation: 1 },
} as any);
