'use client';
import { useEffect, useState } from 'react';
import AppLayout from '@/components/layout/AppLayout';
import { ordersApi } from '@/lib/api';
import { formatCurrency, formatDateTime, ORDER_STATUS_LABELS, SOURCE_LABELS } from '@/lib/utils';
import { Plus, Search, Filter, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import NewOrderModal from '@/components/orders/NewOrderModal';
import OrderDetailModal from '@/components/orders/OrderDetailModal';

const STATUS_FILTERS = [
  { value: '', label: 'Tümü' },
  { value: 'pending', label: 'Bekliyor' },
  { value: 'preparing', label: 'Hazırlanıyor' },
  { value: 'out_for_delivery', label: 'Yolda' },
  { value: 'delivered', label: 'Teslim' },
  { value: 'cancelled', label: 'İptal' },
];

export default function OrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showNewOrder, setShowNewOrder] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const res = await ordersApi.getAll({ search, status: statusFilter || undefined, page, limit: 20 });
      setOrders(res.data.items || []);
      setTotal(res.data.total || 0);
    } catch {
      toast.error('Siparişler yüklenemedi');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadOrders(); }, [search, statusFilter, page]);

  const handleStatusUpdate = async (orderId: string, status: string) => {
    try {
      await ordersApi.updateStatus(orderId, status);
      toast.success('Durum güncellendi');
      loadOrders();
    } catch {
      toast.error('Güncelleme başarısız');
    }
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1>Siparişler</h1>
            <p className="text-sm text-gray-500 mt-0.5">{total} sipariş bulundu</p>
          </div>
          <button onClick={() => setShowNewOrder(true)} className="btn-primary flex items-center gap-2">
            <Plus size={16} /> Yeni Sipariş
          </button>
        </div>

        {/* Filters */}
        <div className="card py-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                className="input pl-9"
                placeholder="Sipariş no, müşteri adı veya telefon..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              />
            </div>
            <div className="flex gap-2 flex-wrap">
              {STATUS_FILTERS.map((s) => (
                <button
                  key={s.value}
                  onClick={() => { setStatusFilter(s.value); setPage(1); }}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    statusFilter === s.value
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
            <button onClick={loadOrders} className="btn-secondary flex items-center gap-1">
              <RefreshCw size={14} /> Yenile
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="card p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="table-header">Sipariş No</th>
                  <th className="table-header">Müşteri</th>
                  <th className="table-header">Ürünler</th>
                  <th className="table-header">Tutar</th>
                  <th className="table-header">Kaynak</th>
                  <th className="table-header">Durum</th>
                  <th className="table-header">Tarih</th>
                  <th className="table-header">İşlem</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={8} className="text-center py-12 text-gray-400">Yükleniyor...</td></tr>
                ) : orders.length === 0 ? (
                  <tr><td colSpan={8} className="text-center py-12 text-gray-400">Sipariş bulunamadı</td></tr>
                ) : (
                  orders.map((order) => {
                    const status = ORDER_STATUS_LABELS[order.status];
                    return (
                      <tr key={order.id} className="border-b border-gray-50 hover:bg-gray-50 cursor-pointer" onClick={() => setSelectedOrder(order)}>
                        <td className="table-cell font-mono text-xs text-primary-700 font-semibold">{order.orderNumber}</td>
                        <td className="table-cell">
                          <div>{order.customer?.fullName}</div>
                          <div className="text-xs text-gray-400">{order.customer?.phone}</div>
                        </td>
                        <td className="table-cell">
                          <div className="text-xs text-gray-500">
                            {order.items?.slice(0, 2).map((i: any) => `${i.product?.name} (${i.quantity})`).join(', ')}
                            {order.items?.length > 2 && ` +${order.items.length - 2}`}
                          </div>
                        </td>
                        <td className="table-cell font-medium">{formatCurrency(order.total)}</td>
                        <td className="table-cell">
                          <span className="text-xs text-gray-500">{SOURCE_LABELS[order.source] || order.source}</span>
                        </td>
                        <td className="table-cell">
                          <span className={`badge ${status?.color}`}>{status?.label}</span>
                        </td>
                        <td className="table-cell text-gray-500 text-xs">{formatDateTime(order.createdAt)}</td>
                        <td className="table-cell" onClick={(e) => e.stopPropagation()}>
                          <select
                            className="text-xs border border-gray-200 rounded px-2 py-1"
                            value={order.status}
                            onChange={(e) => handleStatusUpdate(order.id, e.target.value)}
                          >
                            {Object.entries(ORDER_STATUS_LABELS).map(([k, v]) => (
                              <option key={k} value={k}>{v.label}</option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {total > 20 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
              <p className="text-sm text-gray-500">Toplam {total} kayıt</p>
              <div className="flex gap-2">
                <button onClick={() => setPage(Math.max(1, page - 1))} disabled={page === 1} className="btn-secondary text-sm py-1 disabled:opacity-40">← Önceki</button>
                <span className="px-3 py-1 text-sm text-gray-600">Sayfa {page}</span>
                <button onClick={() => setPage(page + 1)} disabled={orders.length < 20} className="btn-secondary text-sm py-1 disabled:opacity-40">Sonraki →</button>
              </div>
            </div>
          )}
        </div>
      </div>

      {showNewOrder && <NewOrderModal onClose={() => setShowNewOrder(false)} onSuccess={() => { setShowNewOrder(false); loadOrders(); }} />}
      {selectedOrder && <OrderDetailModal order={selectedOrder} onClose={() => setSelectedOrder(null)} onUpdate={loadOrders} />}
    </AppLayout>
  );
}
