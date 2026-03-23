import { useEffect, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  TextInput, RefreshControl, Modal, ScrollView, ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ordersApi, customersApi, productsApi } from '@/lib/api';
import { formatCurrency, formatDateTime, ORDER_STATUS, COLORS } from '@/lib/utils';
import Toast from 'react-native-toast-message';

const STATUS_FILTERS = [
  { value: '', label: 'Tümü' },
  { value: 'pending', label: 'Bekliyor' },
  { value: 'preparing', label: 'Hazırlanıyor' },
  { value: 'out_for_delivery', label: 'Yolda' },
  { value: 'delivered', label: 'Teslim' },
];

export default function OrdersScreen() {
  const [orders, setOrders] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [showNewOrder, setShowNewOrder] = useState(false);

  const load = async (reset = false) => {
    if (loading) return;
    setLoading(true);
    try {
      const p = reset ? 1 : page;
      const res = await ordersApi.getAll({
        search: search || undefined,
        status: statusFilter || undefined,
        page: p,
        limit: 20,
      });
      const items = res.data.items || [];
      setOrders(reset ? items : [...orders, ...items]);
      setTotal(res.data.total || 0);
      if (!reset) setPage(p + 1);
    } catch {
      Toast.show({ type: 'error', text1: 'Siparişler yüklenemedi' });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { setPage(1); load(true); }, [search, statusFilter]);

  const onRefresh = () => { setRefreshing(true); setPage(1); load(true); };

  const handleStatusUpdate = async (orderId: string, status: string) => {
    try {
      await ordersApi.updateStatus(orderId, status);
      Toast.show({ type: 'success', text1: 'Durum güncellendi' });
      setSelectedOrder(null);
      setPage(1);
      load(true);
    } catch {
      Toast.show({ type: 'error', text1: 'Güncelleme başarısız' });
    }
  };

  const renderOrder = ({ item: order }: any) => {
    const status = ORDER_STATUS[order.status];
    return (
      <TouchableOpacity style={styles.orderCard} onPress={() => setSelectedOrder(order)}>
        <View style={styles.orderTop}>
          <Text style={styles.orderNum}>{order.orderNumber}</Text>
          <View style={[styles.badge, { backgroundColor: status?.bg }]}>
            <Text style={[styles.badgeText, { color: status?.color }]}>{status?.label}</Text>
          </View>
        </View>
        <Text style={styles.customerName}>{order.customer?.fullName}</Text>
        <Text style={styles.customerPhone}>{order.customer?.phone}</Text>
        <View style={styles.orderBottom}>
          <Text style={styles.orderDate}>{formatDateTime(order.createdAt)}</Text>
          <Text style={styles.orderAmount}>{formatCurrency(order.total)}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Siparişler</Text>
        <Text style={styles.headerSub}>{total} kayıt</Text>
        <TouchableOpacity style={styles.addBtn} onPress={() => setShowNewOrder(true)}>
          <Ionicons name="add" size={22} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Search */}
      <View style={styles.searchBar}>
        <Ionicons name="search-outline" size={18} color={COLORS.gray400} />
        <TextInput
          style={styles.searchInput}
          placeholder="Sipariş no, müşteri..."
          value={search}
          onChangeText={(t) => { setSearch(t); setPage(1); }}
          placeholderTextColor={COLORS.gray400}
        />
      </View>

      {/* Status Filters */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow} contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}>
        {STATUS_FILTERS.map((f) => (
          <TouchableOpacity
            key={f.value}
            style={[styles.filterChip, statusFilter === f.value && styles.filterChipActive]}
            onPress={() => { setStatusFilter(f.value); setPage(1); }}
          >
            <Text style={[styles.filterChipText, statusFilter === f.value && styles.filterChipTextActive]}>
              {f.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <FlatList
        data={orders}
        keyExtractor={(item) => item.id}
        renderItem={renderOrder}
        contentContainerStyle={{ padding: 16, gap: 10 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}
        onEndReached={() => { if (orders.length < total) load(); }}
        onEndReachedThreshold={0.3}
        ListFooterComponent={loading && !refreshing ? <ActivityIndicator color={COLORS.primary} style={{ paddingVertical: 16 }} /> : null}
        ListEmptyComponent={!loading ? (
          <View style={styles.emptyContainer}>
            <Text style={{ fontSize: 48 }}>📦</Text>
            <Text style={styles.emptyText}>Sipariş bulunamadı</Text>
          </View>
        ) : null}
      />

      {/* Order Detail Modal */}
      <Modal visible={!!selectedOrder} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setSelectedOrder(null)}>
        {selectedOrder && (
          <OrderDetailModal
            order={selectedOrder}
            onClose={() => setSelectedOrder(null)}
            onStatusUpdate={handleStatusUpdate}
          />
        )}
      </Modal>

      {/* New Order Modal */}
      <Modal visible={showNewOrder} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setShowNewOrder(false)}>
        <NewOrderModal
          onClose={() => setShowNewOrder(false)}
          onSuccess={() => { setShowNewOrder(false); setPage(1); load(true); }}
        />
      </Modal>
    </View>
  );
}

function OrderDetailModal({ order, onClose, onStatusUpdate }: any) {
  const status = ORDER_STATUS[order.status];

  const statusActions = [
    { value: 'confirmed', label: '✅ Onayla' },
    { value: 'preparing', label: '👨‍🍳 Hazırlanıyor' },
    { value: 'ready', label: '📦 Hazır' },
    { value: 'out_for_delivery', label: '🚚 Yola Çıktı' },
    { value: 'delivered', label: '✅ Teslim Edildi' },
    { value: 'cancelled', label: '❌ İptal Et' },
  ];

  return (
    <ScrollView style={modalStyles.container}>
      <View style={modalStyles.header}>
        <View>
          <Text style={modalStyles.title}>{order.orderNumber}</Text>
          <View style={[styles.badge, { backgroundColor: status?.bg, marginTop: 4 }]}>
            <Text style={[styles.badgeText, { color: status?.color }]}>{status?.label}</Text>
          </View>
        </View>
        <TouchableOpacity onPress={onClose} style={modalStyles.closeBtn}>
          <Ionicons name="close" size={24} color={COLORS.gray700} />
        </TouchableOpacity>
      </View>

      <View style={modalStyles.section}>
        <Text style={modalStyles.sectionTitle}>MÜŞTERİ</Text>
        <Text style={modalStyles.customerName}>{order.customer?.fullName}</Text>
        <Text style={modalStyles.info}>📞 {order.customer?.phone}</Text>
        {order.deliveryAddress && <Text style={modalStyles.info}>📍 {order.deliveryAddress}</Text>}
      </View>

      <View style={modalStyles.section}>
        <Text style={modalStyles.sectionTitle}>SİPARİŞ KALEMLERİ</Text>
        {order.items?.map((item: any) => (
          <View key={item.id} style={modalStyles.itemRow}>
            <View style={{ flex: 1 }}>
              <Text style={modalStyles.itemName}>{item.product?.name}</Text>
              <Text style={modalStyles.itemMeta}>{item.quantity} × {formatCurrency(item.unitPrice)}</Text>
            </View>
            <Text style={modalStyles.itemTotal}>{formatCurrency(item.totalPrice)}</Text>
          </View>
        ))}
        <View style={modalStyles.totalRow}>
          <Text style={modalStyles.totalLabel}>Toplam</Text>
          <Text style={modalStyles.totalValue}>{formatCurrency(order.total)}</Text>
        </View>
      </View>

      {order.notes && (
        <View style={modalStyles.section}>
          <Text style={modalStyles.sectionTitle}>NOT</Text>
          <Text style={modalStyles.info}>{order.notes}</Text>
        </View>
      )}

      <View style={modalStyles.section}>
        <Text style={modalStyles.sectionTitle}>DURUM GÜNCELLE</Text>
        <View style={modalStyles.actionsGrid}>
          {statusActions.map((a) => (
            <TouchableOpacity
              key={a.value}
              style={[
                modalStyles.actionBtn,
                order.status === a.value && modalStyles.actionBtnActive,
                a.value === 'cancelled' && modalStyles.actionBtnDanger,
              ]}
              onPress={() => onStatusUpdate(order.id, a.value)}
              disabled={order.status === a.value}
            >
              <Text style={[
                modalStyles.actionBtnText,
                order.status === a.value && modalStyles.actionBtnTextActive,
                a.value === 'cancelled' && { color: COLORS.danger },
              ]}>
                {a.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

function NewOrderModal({ onClose, onSuccess }: any) {
  const [customers, setCustomers] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [customerId, setCustomerId] = useState('');
  const [items, setItems] = useState([{ productId: '', quantity: '1', unitPrice: 0 }]);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    Promise.all([customersApi.getAll({ limit: 100 }), productsApi.getAll()]).then(([c, p]) => {
      setCustomers(c.data.items || []);
      setProducts(p.data || []);
    });
  }, []);

  const total = items.reduce((s, i) => s + Number(i.quantity) * Number(i.unitPrice), 0);

  const handleCreate = async () => {
    if (!customerId) return Toast.show({ type: 'error', text1: 'Müşteri seçiniz' });
    setLoading(true);
    try {
      await ordersApi.create({
        customerId,
        items: items.map((i) => ({ productId: i.productId, quantity: Number(i.quantity), unitPrice: i.unitPrice })),
        notes,
      });
      Toast.show({ type: 'success', text1: 'Sipariş oluşturuldu!' });
      onSuccess();
    } catch {
      Toast.show({ type: 'error', text1: 'Hata oluştu' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={modalStyles.container} keyboardShouldPersistTaps="handled">
      <View style={modalStyles.header}>
        <Text style={modalStyles.title}>Yeni Sipariş</Text>
        <TouchableOpacity onPress={onClose} style={modalStyles.closeBtn}>
          <Ionicons name="close" size={24} color={COLORS.gray700} />
        </TouchableOpacity>
      </View>

      <View style={{ padding: 16 }}>
        <Text style={modalStyles.sectionTitle}>MÜŞTERİ</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}>
          {customers.map((c) => (
            <TouchableOpacity
              key={c.id}
              style={[modalStyles.selectChip, customerId === c.id && modalStyles.selectChipActive]}
              onPress={() => setCustomerId(c.id)}
            >
              <Text style={[modalStyles.selectChipText, customerId === c.id && { color: '#fff' }]}>
                {c.fullName}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <Text style={modalStyles.sectionTitle}>ÜRÜNLER</Text>
        {items.map((item, idx) => (
          <View key={idx} style={{ marginBottom: 12 }}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 8 }}>
              {products.map((p) => (
                <TouchableOpacity
                  key={p.id}
                  style={[modalStyles.selectChip, item.productId === p.id && modalStyles.selectChipActive]}
                  onPress={() => {
                    const updated = [...items];
                    updated[idx] = { ...updated[idx], productId: p.id, unitPrice: p.price };
                    setItems(updated);
                  }}
                >
                  <Text style={[modalStyles.selectChipText, item.productId === p.id && { color: '#fff' }]}>
                    {p.name} — {formatCurrency(p.price)}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <TextInput
                style={[modalStyles.input, { width: 80 }]}
                keyboardType="numeric"
                value={item.quantity}
                onChangeText={(v) => {
                  const updated = [...items];
                  updated[idx].quantity = v;
                  setItems(updated);
                }}
                placeholder="Adet"
              />
              <Text style={{ flex: 1, alignSelf: 'center', color: COLORS.primary, fontWeight: '700' }}>
                = {formatCurrency(Number(item.quantity) * Number(item.unitPrice))}
              </Text>
            </View>
          </View>
        ))}

        <TouchableOpacity
          style={modalStyles.addItemBtn}
          onPress={() => setItems([...items, { productId: '', quantity: '1', unitPrice: 0 }])}
        >
          <Ionicons name="add-circle-outline" size={18} color={COLORS.primary} />
          <Text style={{ color: COLORS.primary, fontWeight: '600', marginLeft: 6 }}>Ürün Ekle</Text>
        </TouchableOpacity>

        <View style={modalStyles.totalRow}>
          <Text style={modalStyles.totalLabel}>Toplam</Text>
          <Text style={modalStyles.totalValue}>{formatCurrency(total)}</Text>
        </View>

        <TextInput
          style={[modalStyles.input, { marginTop: 12 }]}
          placeholder="Notlar..."
          value={notes}
          onChangeText={setNotes}
          multiline
          numberOfLines={2}
        />

        <TouchableOpacity
          style={[modalStyles.submitBtn, loading && { opacity: 0.6 }]}
          onPress={handleCreate}
          disabled={loading}
        >
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={modalStyles.submitBtnText}>Sipariş Oluştur</Text>}
        </TouchableOpacity>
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
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: { flex: 1, fontSize: 20, fontWeight: '700', color: '#fff' },
  headerSub: { fontSize: 13, color: 'rgba(255,255,255,0.8)' },
  addBtn: { width: 36, height: 36, backgroundColor: 'rgba(255,255,255,0.25)', borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 8,
    elevation: 2,
  },
  searchInput: { flex: 1, fontSize: 14, color: COLORS.gray900 },
  filterRow: { marginTop: 10, marginBottom: 4 },
  filterChip: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, backgroundColor: COLORS.gray100 },
  filterChipActive: { backgroundColor: COLORS.primary },
  filterChipText: { fontSize: 13, fontWeight: '600', color: COLORS.gray600 },
  filterChipTextActive: { color: '#fff' },
  orderCard: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 14,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
  },
  orderTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  orderNum: { fontSize: 12, fontFamily: 'monospace', color: COLORS.primary, fontWeight: '700' },
  customerName: { fontSize: 15, fontWeight: '700', color: COLORS.gray900 },
  customerPhone: { fontSize: 12, color: COLORS.gray400, marginTop: 2 },
  orderBottom: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  orderDate: { fontSize: 11, color: COLORS.gray400 },
  orderAmount: { fontSize: 15, fontWeight: '700', color: COLORS.gray900 },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  badgeText: { fontSize: 11, fontWeight: '600' },
  emptyContainer: { alignItems: 'center', paddingVertical: 48 },
  emptyText: { fontSize: 16, color: COLORS.gray400, marginTop: 12 },
} as any);

const modalStyles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: 20,
    paddingTop: 24,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray100,
  },
  title: { fontSize: 20, fontWeight: '700', color: COLORS.gray900 },
  closeBtn: { padding: 4 },
  section: { padding: 16, borderBottomWidth: 1, borderBottomColor: COLORS.gray100 },
  sectionTitle: { fontSize: 11, fontWeight: '700', color: COLORS.gray400, letterSpacing: 1, marginBottom: 10 },
  customerName: { fontSize: 16, fontWeight: '700', color: COLORS.gray900 },
  info: { fontSize: 14, color: COLORS.gray500, marginTop: 4 },
  itemRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: COLORS.gray50 },
  itemName: { fontSize: 14, fontWeight: '600', color: COLORS.gray900 },
  itemMeta: { fontSize: 12, color: COLORS.gray400, marginTop: 2 },
  itemTotal: { fontSize: 15, fontWeight: '700', color: COLORS.gray900 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', paddingTop: 12, marginTop: 4 },
  totalLabel: { fontSize: 16, fontWeight: '700', color: COLORS.gray700 },
  totalValue: { fontSize: 18, fontWeight: '800', color: COLORS.primary },
  actionsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  actionBtn: { backgroundColor: COLORS.gray100, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 10 },
  actionBtnActive: { backgroundColor: COLORS.primary + '20', borderWidth: 1, borderColor: COLORS.primary },
  actionBtnDanger: { backgroundColor: '#fee2e2' },
  actionBtnText: { fontSize: 13, fontWeight: '600', color: COLORS.gray700 },
  actionBtnTextActive: { color: COLORS.primary },
  selectChip: { paddingHorizontal: 12, paddingVertical: 8, backgroundColor: COLORS.gray100, borderRadius: 10, marginRight: 8 },
  selectChipActive: { backgroundColor: COLORS.primary },
  selectChipText: { fontSize: 13, fontWeight: '600', color: COLORS.gray700 },
  input: {
    borderWidth: 1.5,
    borderColor: COLORS.gray200,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.gray900,
    backgroundColor: COLORS.gray50,
  },
  addItemBtn: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10 },
  submitBtn: { backgroundColor: COLORS.primary, borderRadius: 14, paddingVertical: 16, alignItems: 'center', marginTop: 16 },
  submitBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
