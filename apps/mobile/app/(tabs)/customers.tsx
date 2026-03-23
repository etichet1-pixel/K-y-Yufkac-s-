import { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  TextInput, RefreshControl, Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { customersApi } from '@/lib/api';
import { formatCurrency, COLORS } from '@/lib/utils';
import Toast from 'react-native-toast-message';

const TYPE_COLORS: Record<string, { bg: string; color: string }> = {
  regular:   { bg: '#dbeafe', color: '#1d4ed8' },
  wholesale: { bg: '#ede9fe', color: '#6d28d9' },
  one_time:  { bg: COLORS.gray100, color: COLORS.gray500 },
};

const TYPE_LABELS: Record<string, string> = {
  regular: 'Sürekli', wholesale: 'Toptancı', one_time: 'Tek Seferlik',
};

export default function CustomersScreen() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [total, setTotal] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    try {
      const res = await customersApi.getAll({ search: search || undefined, limit: 50 });
      setCustomers(res.data.items || []);
      setTotal(res.data.total || 0);
    } catch {
      Toast.show({ type: 'error', text1: 'Müşteriler yüklenemedi' });
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => { load(); }, [search]);

  const callCustomer = (phone: string) => {
    Linking.openURL(`tel:${phone}`);
  };

  const whatsappCustomer = (phone: string) => {
    const cleaned = phone.replace(/\D/g, '');
    const international = cleaned.startsWith('90') ? cleaned : `90${cleaned.replace(/^0/, '')}`;
    Linking.openURL(`whatsapp://send?phone=${international}`);
  };

  const renderCustomer = ({ item: c }: any) => {
    const typeStyle = TYPE_COLORS[c.customerType];
    return (
      <View style={styles.card}>
        <View style={styles.cardTop}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{c.fullName.charAt(0)}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{c.fullName}</Text>
            <View style={[styles.badge, { backgroundColor: typeStyle.bg }]}>
              <Text style={[styles.badgeText, { color: typeStyle.color }]}>
                {TYPE_LABELS[c.customerType]}
              </Text>
            </View>
          </View>
          <View style={styles.actions}>
            <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#dcfce7' }]} onPress={() => callCustomer(c.phone)}>
              <Ionicons name="call" size={16} color={COLORS.success} />
            </TouchableOpacity>
            <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#d1fae5' }]} onPress={() => whatsappCustomer(c.phone)}>
              <Ionicons name="logo-whatsapp" size={16} color="#16a34a" />
            </TouchableOpacity>
          </View>
        </View>
        <View style={styles.cardBottom}>
          <View style={styles.stat}>
            <Text style={styles.statLabel}>Sipariş</Text>
            <Text style={styles.statValue}>{c.totalOrders}</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statLabel}>Harcama</Text>
            <Text style={styles.statValue}>{formatCurrency(c.totalSpent)}</Text>
          </View>
          {c.city && (
            <View style={styles.stat}>
              <Text style={styles.statLabel}>Şehir</Text>
              <Text style={styles.statValue}>{c.city}</Text>
            </View>
          )}
        </View>
        {c.notes && <Text style={styles.notes}>💬 {c.notes}</Text>}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Müşteriler</Text>
        <Text style={styles.headerSub}>{total} kayıt</Text>
      </View>

      <View style={styles.searchBar}>
        <Ionicons name="search-outline" size={18} color={COLORS.gray400} />
        <TextInput
          style={styles.searchInput}
          placeholder="İsim veya telefon..."
          value={search}
          onChangeText={setSearch}
          placeholderTextColor={COLORS.gray400}
        />
      </View>

      <FlatList
        data={customers}
        keyExtractor={(item) => item.id}
        renderItem={renderCustomer}
        contentContainerStyle={{ padding: 16, gap: 10 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={COLORS.primary} />}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={{ fontSize: 48 }}>👥</Text>
            <Text style={styles.emptyText}>Müşteri bulunamadı</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.gray50 },
  header: {
    backgroundColor: COLORS.primary,
    paddingTop: 56,
    paddingBottom: 16,
    paddingHorizontal: 20,
  },
  headerTitle: { fontSize: 20, fontWeight: '700', color: '#fff' },
  headerSub: { fontSize: 13, color: 'rgba(255,255,255,0.8)', marginTop: 2 },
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
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 14,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
  },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10 },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.primary + '20', justifyContent: 'center', alignItems: 'center' },
  avatarText: { fontSize: 18, fontWeight: '700', color: COLORS.primary },
  name: { fontSize: 15, fontWeight: '700', color: COLORS.gray900, marginBottom: 4 },
  badge: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  badgeText: { fontSize: 11, fontWeight: '600' },
  actions: { flexDirection: 'row', gap: 8 },
  actionBtn: { width: 34, height: 34, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  cardBottom: { flexDirection: 'row', gap: 16, paddingTop: 10, borderTopWidth: 1, borderTopColor: COLORS.gray100 },
  stat: {},
  statLabel: { fontSize: 11, color: COLORS.gray400 },
  statValue: { fontSize: 13, fontWeight: '700', color: COLORS.gray900, marginTop: 1 },
  notes: { fontSize: 12, color: COLORS.gray500, marginTop: 8, fontStyle: 'italic' },
  emptyContainer: { alignItems: 'center', paddingVertical: 48 },
  emptyText: { fontSize: 16, color: COLORS.gray400, marginTop: 12 },
} as any);
