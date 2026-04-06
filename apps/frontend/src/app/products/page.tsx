'use client';
import { useEffect, useState } from 'react';
import AppLayout from '@/components/layout/AppLayout';
import { productsApi } from '@/lib/api';
import { formatCurrency } from '@/lib/utils';
import { Plus, AlertTriangle, Edit2, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';

const CATEGORY_LABELS: Record<string, string> = {
  yufka: 'Yufka', ekmek: 'Ekmek', borek: 'Börek', other: 'Diğer',
};

export default function ProductsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [lowStock, setLowStock] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editProduct, setEditProduct] = useState<any>(null);

  const load = async () => {
    const [pRes, lRes] = await Promise.all([productsApi.getAll(), productsApi.getLowStock()]);
    setProducts(pRes.data || []);
    setLowStock(lRes.data || []);
  };

  useEffect(() => { load(); }, []);

  const handleSave = async (data: any) => {
    try {
      if (editProduct) {
        await productsApi.update(editProduct.id, data);
        toast.success('Ürün güncellendi');
      } else {
        await productsApi.create(data);
        toast.success('Ürün eklendi');
      }
      setShowForm(false);
      setEditProduct(null);
      load();
    } catch { toast.error('Hata oluştu'); }
  };

  const handleDeactivate = async (id: string) => {
    if (!window.confirm('Bu ürünü satıştan kaldırmak istediğinize emin misiniz?')) return;

    try {
      await productsApi.remove(id);
      toast.success('Ürün satıştan kaldırıldı');
      load();
    } catch {
      toast.error('Ürün kaldırılırken hata oluştu');
    }
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1>Ürünler</h1>
          <button onClick={() => { setEditProduct(null); setShowForm(true); }} className="btn-primary flex items-center gap-2">
            <Plus size={16} /> Yeni Ürün
          </button>
        </div>

        {lowStock.length > 0 && (
          <div className="card bg-orange-50 border-orange-200 border">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle size={16} className="text-orange-600" />
              <h3 className="text-orange-800 text-sm font-semibold">Düşük Stok: {lowStock.map(p => p.name).join(', ')}</h3>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {products.map((p) => {
            const stockPct = Math.min(100, (p.stockQuantity / (p.minStockLevel * 3)) * 100);
            const isLow = p.stockQuantity <= p.minStockLevel;
            const profit = ((p.price - p.costPrice) / p.price * 100).toFixed(0);
            return (
              <div key={p.id} className={`card ${!p.isActive ? 'opacity-50' : ''}`}>
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold">{p.name}</h3>
                    <span className="badge bg-primary-50 text-primary-700 mt-1">{CATEGORY_LABELS[p.category]}</span>
                    {!p.isActive && <span className="badge bg-gray-100 text-gray-600 mt-1 ml-2">Pasif</span>}
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => { setEditProduct(p); setShowForm(true); }}>
                      <Edit2 size={14} className="text-gray-400 hover:text-gray-700" />
                    </button>
                    {p.isActive && (
                      <button onClick={() => handleDeactivate(p.id)} title="Ürünü satıştan kaldır">
                        <Trash2 size={14} className="text-red-400 hover:text-red-600" />
                      </button>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                  <div><span className="text-gray-400">Satış: </span><span className="font-bold text-green-700">{formatCurrency(p.price)}</span></div>
                  <div><span className="text-gray-400">Maliyet: </span><span className="font-medium text-red-600">{formatCurrency(p.costPrice)}</span></div>
                  <div><span className="text-gray-400">Kâr Marjı: </span><span className="font-semibold text-blue-700">%{profit}</span></div>
                  <div><span className="text-gray-400">Birim: </span><span>{p.unit}</span></div>
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-gray-500">Stok: {p.stockQuantity} {p.unit}</span>
                    {isLow && <span className="text-red-500 flex items-center gap-1"><AlertTriangle size={10} /> Düşük</span>}
                  </div>
                  <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${isLow ? 'bg-red-500' : 'bg-green-500'}`} style={{ width: `${stockPct}%` }} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {showForm && (
        <ProductFormModal product={editProduct} onClose={() => { setShowForm(false); setEditProduct(null); }} onSave={handleSave} />
      )}
    </AppLayout>
  );
}

function ProductFormModal({ product, onClose, onSave }: any) {
  const [form, setForm] = useState({
    name: product?.name || '',
    category: product?.category || 'yufka',
    price: product?.price || '',
    costPrice: product?.costPrice || '',
    unit: product?.unit || 'paket',
    stockQuantity: product?.stockQuantity || '',
    minStockLevel: product?.minStockLevel || 10,
    description: product?.description || '',
  });

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
        <h2 className="mb-4">{product ? 'Ürün Düzenle' : 'Yeni Ürün'}</h2>
        <div className="grid grid-cols-2 gap-3">
          <div className="col-span-2"><label className="label">Ürün Adı *</label><input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
          <div>
            <label className="label">Kategori</label>
            <select className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              <option value="yufka">Yufka</option>
              <option value="ekmek">Ekmek</option>
              <option value="borek">Börek</option>
              <option value="other">Diğer</option>
            </select>
          </div>
          <div><label className="label">Birim</label><input className="input" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} /></div>
          <div><label className="label">Satış Fiyatı (TL)</label><input type="number" className="input" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} /></div>
          <div><label className="label">Maliyet (TL)</label><input type="number" className="input" value={form.costPrice} onChange={(e) => setForm({ ...form, costPrice: e.target.value })} /></div>
          <div><label className="label">Stok</label><input type="number" className="input" value={form.stockQuantity} onChange={(e) => setForm({ ...form, stockQuantity: e.target.value })} /></div>
          <div><label className="label">Min Stok</label><input type="number" className="input" value={form.minStockLevel} onChange={(e) => setForm({ ...form, minStockLevel: e.target.value })} /></div>
        </div>
        <div className="flex gap-3 mt-4">
          <button onClick={onClose} className="btn-secondary flex-1">İptal</button>
          <button onClick={() => onSave(form)} className="btn-primary flex-1">Kaydet</button>
        </div>
      </div>
    </div>
  );
}
