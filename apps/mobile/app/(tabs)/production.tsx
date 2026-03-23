import { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  RefreshControl, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { productionApi } from '@/lib/api';
import { formatDate, COLORS } from '@/lib/utils';
import Toast from 'react-native-toast-message';

const PLAN_STATUS: Record<string, { label: string; color: string; bg: string }> = {
  planned:     { label: 'Planlandı',     color: '#92400e', bg: '#fef3c7' },
  in_progress: { label: 'Devam Ediyor', color: '#1d4ed8', bg: '#dbeafe' },
  completed:   { label: 'Tamamlandı',   color: '#166534', bg: '#dcfce7' },
};

export default function ProductionScreen() {
  const [plans, setPlans] = useState<any[]>([]);
  const [stocks, setStocks] = useState<any[]>([]);
  const [lowStocks, setLowStocks] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [generating, setGenerating] = useState(false);

  const today = new Date().toISOString().slice(0, 10);

  const load = async () => {
    try {
      const [plansRes, stocksRes, lowRes] = await Promise.all([
        productionApi.getPlans(),
        productionApi.getStocks(),
        productionApi.getLowStocks(),
      ]);
      setPlans(plansRes.data || []);
      setStocks(stocksRes.data || []);
      setLowStocks(lowRes.data || []);
    } catch {
      Toast.show({ type: 'error', text1: 'Veriler yüklenemedi' });
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => { load(); }, []);

  const generatePlan = async () => {
    Alert.alert('Üretim Planı', `${today} için siparişlerden otomatik plan oluşturulsun mu?`, [
      { text: 'İptal', style: 'cancel' },
      {
        text: 'Oluştur', onPress: async () => {
          setGenerating(true);
          try {
            await productionApi.generatePlan(today);
            Toast.show({ type: 'success', text1: 'Plan oluşturuldu!' });
            load();
          } catch {
            Toast.show({ type: 'error', text1: 'Plan oluşturulamadı' });
          } finally {
            setGenerating(false);
          }
        }
      },
    ]);
  };

  const updateStatus = async (id: string, status: string) => {
    try {
      await productionApi.updateStatus(id, status);
      Toast.show({ type: 'success', text1: 'Durum güncellendi' });
      load();
    } catch {
      Toast.show({ type: 'error', text1: 'Hata oluştu' });
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 32 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={COLORS.primary} />}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Üretim</Text>
          <Text style={styles.headerSub}>Günlük planlama & stok</Text>
        </View>
        <TouchableOpacity
          style={[styles.genBtn, generating && { opacity: 0.6 }]}
          onPress={generatePlan}
          disabled={generating}
        >
          <Ionicons name="flash" size={16} color="#fff" />
          <Text style={styles.genBtnText}>{generating ? 'Oluşturuluyor...' : 'Bugün için Plan'}</Text>
        </TouchableOpacity>
      </View>

      {/* Low Stock Alerts */}
      {lowStocks.length > 0 && (
        <View style={styles.alertCard}>
          <View style={styles.alertHeader}>
            <Ionicons name="warning" size={18} color={COLORS.danger} />
            <Text style={styles.alertTitle}> Düşük Stok Uyarısı ({lowStocks.length})</Text>
          </View>
          {lowStocks.map((s) => (
            <View key={s.id} style={styles.alertItem}>
              <Text style={styles.alertItemName}>{s.name}</Text>
              <Text style={styles.alertItemQty}>{s.quantity} {s.unit} (min: {s.minLevel})</Text>
            </View>
          ))}
        </View>
      )}

      {/* Production Plans */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Üretim Planları</Text>
        {plans.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={{ fontSize: 40 }}>🏭</Text>
            <Text style={styles.emptyText}>Plan yok. "Bugün için Plan" butonu ile oluşturun.</Text>
          </View>
        ) : plans.map((plan) => {
          const status = PLAN_STATUS[plan.status];
          return (
            <View key={plan.id} style={styles.planCard}>
              <View style={styles.planHeader}>
                <View>
                  <Text style={styles.planDate}>{formatDate(plan.planDate)} — Üretim</Text>
                  <View style={[styles.badge, { backgroundColor: status.bg, alignSelf: 'flex-start', marginTop: 4 }]}>
                    <Text style={[styles.badgeText, { color: status.color }]}>{status.label}</Text>
                  </View>
                </View>
                {plan.status === 'planned' && (
                  <TouchableOpacity style={styles.startBtn} onPress={() => updateStatus(plan.id, 'in_progress')}>
                    <Text style={styles.startBtnText}>Başlat</Text>
                  </TouchableOpacity>
                )}
                {plan.status === 'in_progress' && (
                  <TouchableOpacity style={[styles.startBtn, { backgroundColor: COLORS.success }]} onPress={() => updateStatus(plan.id, 'completed')}>
                    <Text style={styles.startBtnText}>Tamamla</Text>
                  </TouchableOpacity>
                )}
              </View>

              <View style={styles.planTable}>
                <View style={styles.planTableHeader}>
                  <Text style={[styles.planTableCell, { flex: 2 }]}>Ürün</Text>
                  <Text style={styles.planTableCell}>Plan</Text>
                  <Text style={styles.planTableCell}>Gerçek</Text>
                  <Text style={styles.planTableCell}>Fire</Text>
                </View>
                {plan.items?.map((item: any) => (
                  <View key={item.id} style={styles.planTableRow}>
                    <Text style={[styles.planTableCellData, { flex: 2 }]} numberOfLines={1}>{item.product?.name}</Text>
                    <Text style={styles.planTableCellData}>{item.plannedQuantity}</Text>
                    <Text style={[styles.planTableCellData, { color: COLORS.success }]}>{item.actualQuantity || 0}</Text>
                    <Text style={[styles.planTableCellData, { color: COLORS.danger }]}>{item.wasteQuantity || 0}</Text>
                  </View>
                ))}
              </View>

              {plan.totalFlourUsed && (
                <Text style={styles.planFooter}>Toplam un: {plan.totalFlourUsed} kg</Text>
              )}
            </View>
          );
        })}
      </View>

      {/* Stocks */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Stok Durumu</Text>
        {stocks.map((s) => {
          const pct = Math.min(100, (s.quantity / Math.max(s.minLevel * 3, 1)) * 100);
          const isLow = s.quantity <= s.minLevel;
          return (
            <View key={s.id} style={styles.stockCard}>
              <View style={styles.stockRow}>
                <Text style={styles.stockName}>{s.name}</Text>
                {isLow && <Ionicons name="warning" size={16} color={COLORS.danger} />}
              </View>
              <View style={styles.stockRow}>
                <Text style={[styles.stockQty, isLow && { color: COLORS.danger }]}>
                  {s.quantity} {s.unit}
                </Text>
                <Text style={styles.stockMin}>min: {s.minLevel}</Text>
              </View>
              <View style={styles.progressBg}>
                <View style={[styles.progressFill, {
                  width: `${pct}%`,
                  backgroundColor: isLow ? COLORS.danger : COLORS.success,
                }]} />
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
  genBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8 },
  genBtnText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  alertCard: { margin: 16, backgroundColor: '#fee2e2', borderRadius: 14, padding: 14, borderWidth: 1, borderColor: '#fca5a5' },
  alertHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  alertTitle: { fontSize: 14, fontWeight: '700', color: COLORS.danger },
  alertItem: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6, borderTopWidth: 1, borderTopColor: '#fca5a5' },
  alertItemName: { fontSize: 13, fontWeight: '600', color: COLORS.danger },
  alertItemQty: { fontSize: 12, color: COLORS.danger },
  section: { paddingHorizontal: 16, paddingTop: 8 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: COLORS.gray900, marginBottom: 12 },
  emptyCard: { backgroundColor: '#fff', borderRadius: 16, padding: 32, alignItems: 'center', gap: 12 },
  emptyText: { fontSize: 14, color: COLORS.gray400, textAlign: 'center' },
  planCard: { backgroundColor: '#fff', borderRadius: 16, padding: 14, marginBottom: 12, elevation: 1 },
  planHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 },
  planDate: { fontSize: 15, fontWeight: '700', color: COLORS.gray900 },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  badgeText: { fontSize: 11, fontWeight: '600' },
  startBtn: { backgroundColor: COLORS.primary, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8 },
  startBtnText: { color: '#fff', fontSize: 13, fontWeight: '600' },
  planTable: { borderTopWidth: 1, borderTopColor: COLORS.gray100, paddingTop: 8 },
  planTableHeader: { flexDirection: 'row', marginBottom: 4 },
  planTableCell: { flex: 1, fontSize: 11, color: COLORS.gray400, fontWeight: '600' },
  planTableRow: { flexDirection: 'row', paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: COLORS.gray50 },
  planTableCellData: { flex: 1, fontSize: 13, color: COLORS.gray900 },
  planFooter: { fontSize: 11, color: COLORS.gray400, marginTop: 8 },
  stockCard: { backgroundColor: '#fff', borderRadius: 14, padding: 14, marginBottom: 8, elevation: 1 },
  stockRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  stockName: { fontSize: 14, fontWeight: '600', color: COLORS.gray900 },
  stockQty: { fontSize: 13, fontWeight: '700', color: COLORS.gray700 },
  stockMin: { fontSize: 11, color: COLORS.gray400 },
  progressBg: { height: 6, backgroundColor: COLORS.gray100, borderRadius: 3, marginTop: 4 },
  progressFill: { height: 6, borderRadius: 3 },
} as any);
