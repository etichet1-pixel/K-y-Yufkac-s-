'use client';
import { X, Phone, MapPin, Clock } from 'lucide-react';
import { formatCurrency, formatDateTime, ORDER_STATUS_LABELS, SOURCE_LABELS } from '@/lib/utils';
import { ordersApi } from '@/lib/api';
import toast from 'react-hot-toast';
import { useState } from 'react';

export default function OrderDetailModal({ order, onClose, onUpdate }: any) {
  const [loading, setLoading] = useState(false);

  const handleStatusUpdate = async (status: string) => {
    setLoading(true);
    try {
      await ordersApi.updateStatus(order.id, status);
      toast.success('Durum güncellendi');
      onUpdate();
      onClose();
    } catch {
      toast.error('Hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  const status = ORDER_STATUS_LABELS[order.status];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <div>
            <h2 className="text-gray-900">{order.orderNumber}</h2>
            <span className={`badge mt-1 ${status?.color}`}>{status?.label}</span>
          </div>
          <button onClick={onClose}><X size={20} /></button>
        </div>

        <div className="p-6 space-y-5">
          {/* Customer */}
          <div className="bg-gray-50 rounded-xl p-4">
            <h3 className="text-sm font-semibold text-gray-500 mb-2">MÜŞTERİ</h3>
            <p className="font-medium">{order.customer?.fullName}</p>
            <div className="flex items-center gap-1 text-sm text-gray-500 mt-1">
              <Phone size={13} /> {order.customer?.phone}
            </div>
            {order.deliveryAddress && (
              <div className="flex items-center gap-1 text-sm text-gray-500 mt-1">
                <MapPin size={13} /> {order.deliveryAddress}
              </div>
            )}
          </div>

          {/* Items */}
          <div>
            <h3 className="text-sm font-semibold text-gray-500 mb-3">SİPARİŞ KALEMLERİ</h3>
            <div className="space-y-2">
              {order.items?.map((item: any) => (
                <div key={item.id} className="flex justify-between items-center py-2 border-b border-gray-50">
                  <div>
                    <p className="text-sm font-medium">{item.product?.name}</p>
                    <p className="text-xs text-gray-400">{formatCurrency(item.unitPrice)} × {item.quantity}</p>
                  </div>
                  <span className="font-semibold text-sm">{formatCurrency(item.totalPrice)}</span>
                </div>
              ))}
              <div className="flex justify-between pt-2">
                <span className="font-semibold">Toplam</span>
                <span className="font-bold text-primary-700 text-lg">{formatCurrency(order.total)}</span>
              </div>
            </div>
          </div>

          {/* Meta */}
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div><span className="text-gray-400">Kaynak:</span> <span>{SOURCE_LABELS[order.source]}</span></div>
            <div><span className="text-gray-400">Ödeme:</span> <span className="capitalize">{order.paymentStatus}</span></div>
            <div className="col-span-2">
              <span className="text-gray-400">Tarih:</span> <span>{formatDateTime(order.createdAt)}</span>
            </div>
            {order.notes && (
              <div className="col-span-2">
                <span className="text-gray-400">Not:</span> <span>{order.notes}</span>
              </div>
            )}
          </div>

          {/* Status Actions */}
          <div>
            <h3 className="text-sm font-semibold text-gray-500 mb-2">DURUM GÜNCELLE</h3>
            <div className="grid grid-cols-2 gap-2">
              {[
                { value: 'confirmed', label: '✅ Onayla' },
                { value: 'preparing', label: '👨‍🍳 Hazırlanıyor' },
                { value: 'ready', label: '📦 Hazır' },
                { value: 'out_for_delivery', label: '🚚 Yola Çıktı' },
                { value: 'delivered', label: '✅ Teslim Edildi' },
                { value: 'cancelled', label: '❌ İptal Et' },
              ].map((s) => (
                <button
                  key={s.value}
                  disabled={loading || order.status === s.value}
                  onClick={() => handleStatusUpdate(s.value)}
                  className={`text-sm py-2 px-3 rounded-lg font-medium transition-colors disabled:opacity-50 ${
                    s.value === 'cancelled'
                      ? 'bg-red-50 text-red-700 hover:bg-red-100'
                      : order.status === s.value
                      ? 'bg-primary-100 text-primary-700 cursor-default'
                      : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
