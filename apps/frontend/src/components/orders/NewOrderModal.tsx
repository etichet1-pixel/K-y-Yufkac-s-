'use client';
import { useState, useEffect } from 'react';
import { ordersApi, customersApi, productsApi } from '@/lib/api';
import { X, Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { formatCurrency } from '@/lib/utils';

export default function NewOrderModal({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) {
  const [customers, setCustomers] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [customerId, setCustomerId] = useState('');
  const [items, setItems] = useState<any[]>([{ productId: '', quantity: 1, unitPrice: 0 }]);
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [source, setSource] = useState('manual');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    Promise.all([
      customersApi.getAll({ limit: 100 }),
      productsApi.getAll(true),
    ]).then(([cRes, pRes]) => {
      setCustomers(cRes.data.items || []);
      setProducts(pRes.data || []);
    });
  }, []);

  const handleCustomerChange = (id: string) => {
    setCustomerId(id);
    const cust = customers.find((c) => c.id === id);
    if (cust?.address) setDeliveryAddress(cust.address);
  };

  const addItem = () => setItems([...items, { productId: '', quantity: 1, unitPrice: 0 }]);

  const removeItem = (idx: number) => setItems(items.filter((_, i) => i !== idx));

  const updateItem = (idx: number, field: string, value: any) => {
    const updated = [...items];
    updated[idx] = { ...updated[idx], [field]: value };
    if (field === 'productId') {
      const prod = products.find((p) => p.id === value);
      if (prod) updated[idx].unitPrice = prod.price;
    }
    setItems(updated);
  };

  const total = items.reduce((sum, i) => sum + (Number(i.quantity) * Number(i.unitPrice)), 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerId) return toast.error('Müşteri seçiniz');
    if (items.some((i) => !i.productId)) return toast.error('Tüm ürünleri seçiniz');

    setLoading(true);
    try {
      await ordersApi.create({ customerId, items, deliveryAddress, notes, source });
      toast.success('Sipariş oluşturuldu!');
      onSuccess();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <h2>Yeni Sipariş</h2>
          <button onClick={onClose}><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Müşteri *</label>
              <select className="input" value={customerId} onChange={(e) => handleCustomerChange(e.target.value)} required>
                <option value="">Müşteri seç...</option>
                {customers.map((c) => <option key={c.id} value={c.id}>{c.fullName} - {c.phone}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Kaynak</label>
              <select className="input" value={source} onChange={(e) => setSource(e.target.value)}>
                <option value="manual">Manuel</option>
                <option value="whatsapp">WhatsApp</option>
                <option value="phone">Telefon</option>
                <option value="website">Web Sitesi</option>
              </select>
            </div>
          </div>

          {/* Order Items */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="label mb-0">Ürünler *</label>
              <button type="button" onClick={addItem} className="text-sm text-primary-600 hover:underline flex items-center gap-1">
                <Plus size={14} /> Ürün Ekle
              </button>
            </div>
            <div className="space-y-2">
              {items.map((item, idx) => (
                <div key={idx} className="flex gap-2 items-center">
                  <select
                    className="input flex-1"
                    value={item.productId}
                    onChange={(e) => updateItem(idx, 'productId', e.target.value)}
                    required
                  >
                    <option value="">Ürün seç...</option>
                    {products.map((p) => <option key={p.id} value={p.id}>{p.name} - {formatCurrency(p.price)}</option>)}
                  </select>
                  <input
                    type="number"
                    min="1"
                    className="input w-20"
                    placeholder="Adet"
                    value={item.quantity}
                    onChange={(e) => updateItem(idx, 'quantity', e.target.value)}
                  />
                  <span className="text-sm text-gray-500 w-20 text-right">
                    {formatCurrency(item.quantity * item.unitPrice)}
                  </span>
                  {items.length > 1 && (
                    <button type="button" onClick={() => removeItem(idx)} className="text-red-400 hover:text-red-600">
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              ))}
            </div>
            <div className="flex justify-end mt-2 pt-2 border-t">
              <span className="font-semibold text-primary-700">Toplam: {formatCurrency(total)}</span>
            </div>
          </div>

          <div>
            <label className="label">Teslimat Adresi</label>
            <input className="input" value={deliveryAddress} onChange={(e) => setDeliveryAddress(e.target.value)} />
          </div>

          <div>
            <label className="label">Notlar</label>
            <textarea className="input" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">İptal</button>
            <button type="submit" disabled={loading} className="btn-primary flex-1 disabled:opacity-50">
              {loading ? 'Kaydediliyor...' : 'Sipariş Oluştur'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
