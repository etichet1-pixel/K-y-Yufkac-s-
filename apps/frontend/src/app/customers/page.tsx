'use client';
import { useEffect, useState } from 'react';
import AppLayout from '@/components/layout/AppLayout';
import { customersApi } from '@/lib/api';
import { formatCurrency, formatDate, CUSTOMER_TYPE_LABELS } from '@/lib/utils';
import { Plus, Search, Phone, MapPin, Edit2, Users } from 'lucide-react';
import toast from 'react-hot-toast';

const TYPE_COLORS: Record<string, string> = {
  regular: 'bg-blue-100 text-blue-700',
  wholesale: 'bg-purple-100 text-purple-700',
  one_time: 'bg-gray-100 text-gray-600',
};

export default function CustomersPage() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState<any>(null);
  const [showForm, setShowForm] = useState(false);
  const [editCustomer, setEditCustomer] = useState<any>(null);

  const load = async () => {
    setLoading(true);
    try {
      const [cRes, sRes] = await Promise.all([
        customersApi.getAll({ search, customerType: typeFilter || undefined, page, limit: 20 }),
        customersApi.getStats(),
      ]);
      setCustomers(cRes.data.items || []);
      setTotal(cRes.data.total || 0);
      setStats(sRes.data);
    } catch { toast.error('Müşteriler yüklenemedi'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [search, typeFilter, page]);

  const handleSave = async (data: any) => {
    try {
      if (editCustomer) {
        await customersApi.update(editCustomer.id, data);
        toast.success('Müşteri güncellendi');
      } else {
        await customersApi.create(data);
        toast.success('Müşteri eklendi');
      }
      setShowForm(false);
      setEditCustomer(null);
      load();
    } catch { toast.error('Hata oluştu'); }
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1>Müşteriler</h1>
            <p className="text-sm text-gray-500 mt-0.5">{total} müşteri kayıtlı</p>
          </div>
          <button onClick={() => { setEditCustomer(null); setShowForm(true); }} className="btn-primary flex items-center gap-2">
            <Plus size={16} /> Yeni Müşteri
          </button>
        </div>

        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-3 gap-4">
            {stats.byType?.map((t: any) => (
              <div key={t.type} className="card text-center">
                <div className={`badge mx-auto mb-2 ${TYPE_COLORS[t.type]}`}>{CUSTOMER_TYPE_LABELS[t.type]}</div>
                <div className="text-2xl font-bold">{t.count}</div>
              </div>
            ))}
          </div>
        )}

        {/* Filters */}
        <div className="card py-3">
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input className="input pl-9" placeholder="İsim, telefon veya e-posta..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
            </div>
            {['', 'regular', 'wholesale', 'one_time'].map((t) => (
              <button key={t} onClick={() => { setTypeFilter(t); setPage(1); }}
                className={`px-3 py-2 rounded-lg text-sm font-medium ${typeFilter === t ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                {t === '' ? 'Tümü' : CUSTOMER_TYPE_LABELS[t]}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="card p-0 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="table-header">Müşteri</th>
                <th className="table-header">Telefon</th>
                <th className="table-header">Tip</th>
                <th className="table-header">Toplam Sipariş</th>
                <th className="table-header">Toplam Harcama</th>
                <th className="table-header">Son Sipariş</th>
                <th className="table-header"></th>
              </tr>
            </thead>
            <tbody>
              {loading ? <tr><td colSpan={7} className="text-center py-12 text-gray-400">Yükleniyor...</td></tr>
                : customers.map((c) => (
                  <tr key={c.id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="table-cell">
                      <div className="font-medium">{c.fullName}</div>
                      {c.address && <div className="text-xs text-gray-400 flex items-center gap-1 mt-0.5"><MapPin size={10} />{c.address}</div>}
                    </td>
                    <td className="table-cell">
                      <div className="flex items-center gap-1"><Phone size={12} />{c.phone}</div>
                    </td>
                    <td className="table-cell">
                      <span className={`badge ${TYPE_COLORS[c.customerType]}`}>{CUSTOMER_TYPE_LABELS[c.customerType]}</span>
                    </td>
                    <td className="table-cell text-center">{c.totalOrders}</td>
                    <td className="table-cell font-medium">{formatCurrency(c.totalSpent)}</td>
                    <td className="table-cell text-gray-500 text-xs">{c.lastOrderDate ? formatDate(c.lastOrderDate) : '-'}</td>
                    <td className="table-cell">
                      <button onClick={() => { setEditCustomer(c); setShowForm(true); }} className="p-1.5 hover:bg-gray-100 rounded-lg">
                        <Edit2 size={14} className="text-gray-500" />
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <CustomerFormModal
          customer={editCustomer}
          onClose={() => { setShowForm(false); setEditCustomer(null); }}
          onSave={handleSave}
        />
      )}
    </AppLayout>
  );
}

function CustomerFormModal({ customer, onClose, onSave }: any) {
  const [form, setForm] = useState({
    fullName: customer?.fullName || '',
    phone: customer?.phone || '',
    email: customer?.email || '',
    address: customer?.address || '',
    city: customer?.city || '',
    district: customer?.district || '',
    customerType: customer?.customerType || 'regular',
    notes: customer?.notes || '',
    isWhatsappSubscribed: customer?.isWhatsappSubscribed || false,
  });

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg">
        <div className="flex items-center justify-between p-6 border-b">
          <h2>{customer ? 'Müşteri Düzenle' : 'Yeni Müşteri'}</h2>
          <button onClick={onClose}>✕</button>
        </div>
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div><label className="label">Ad Soyad *</label><input className="input" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required /></div>
            <div><label className="label">Telefon *</label><input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required /></div>
            <div><label className="label">E-posta</label><input className="input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
            <div>
              <label className="label">Müşteri Tipi</label>
              <select className="input" value={form.customerType} onChange={(e) => setForm({ ...form, customerType: e.target.value })}>
                <option value="regular">Sürekli Müşteri</option>
                <option value="wholesale">Toptancı</option>
                <option value="one_time">Tek Seferlik</option>
              </select>
            </div>
            <div className="col-span-2"><label className="label">Adres</label><input className="input" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
            <div><label className="label">Şehir</label><input className="input" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} /></div>
            <div><label className="label">İlçe</label><input className="input" value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })} /></div>
            <div className="col-span-2"><label className="label">Notlar</label><textarea className="input" rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></div>
            <div className="col-span-2 flex items-center gap-2">
              <input type="checkbox" id="wa" checked={form.isWhatsappSubscribed} onChange={(e) => setForm({ ...form, isWhatsappSubscribed: e.target.checked })} />
              <label htmlFor="wa" className="text-sm text-gray-700">WhatsApp bildirimleri aktif</label>
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button onClick={onClose} className="btn-secondary flex-1">İptal</button>
            <button onClick={() => onSave(form)} className="btn-primary flex-1">Kaydet</button>
          </div>
        </div>
      </div>
    </div>
  );
}
