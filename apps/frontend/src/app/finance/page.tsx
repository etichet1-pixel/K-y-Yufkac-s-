'use client';
import { useEffect, useState } from 'react';
import AppLayout from '@/components/layout/AppLayout';
import { financeApi } from '@/lib/api';
import { formatCurrency, formatDate } from '@/lib/utils';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { Plus, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import toast from 'react-hot-toast';

const CATEGORY_LABELS: Record<string, string> = {
  sales: 'Satış', flour: 'Un', labor: 'İşçilik', fuel: 'Yakıt',
  cargo: 'Kargo', utilities: 'Faturalar', maintenance: 'Bakım', other: 'Diğer',
};

export default function FinancePage() {
  const [dashboard, setDashboard] = useState<any>(null);
  const [monthlyTrend, setMonthlyTrend] = useState<any[]>([]);
  const [dailyRevenue, setDailyRevenue] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [period, setPeriod] = useState<'day' | 'week' | 'month'>('month');
  const [showAddTx, setShowAddTx] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const [dashRes, trendRes, dailyRes, txRes] = await Promise.all([
        financeApi.getDashboard(period),
        financeApi.getMonthlyTrend(6),
        financeApi.getDailyRevenue(30),
        financeApi.getTransactions({ limit: 20 }),
      ]);
      setDashboard(dashRes.data);
      setMonthlyTrend(trendRes.data);
      setDailyRevenue(dailyRes.data);
      setTransactions(txRes.data.items || []);
    } catch { toast.error('Veriler yüklenemedi'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [period]);

  const handleAddTransaction = async (data: any) => {
    try {
      await financeApi.addTransaction({ ...data, transactionDate: new Date() });
      toast.success('İşlem eklendi');
      setShowAddTx(false);
      load();
    } catch { toast.error('Hata oluştu'); }
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1>Gelir & Gider</h1>
          <div className="flex gap-3">
            <div className="flex bg-gray-100 rounded-lg p-0.5">
              {(['day', 'week', 'month'] as const).map((p) => (
                <button key={p} onClick={() => setPeriod(p)}
                  className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${period === p ? 'bg-white shadow text-gray-900' : 'text-gray-500'}`}>
                  {p === 'day' ? 'Bugün' : p === 'week' ? '7 Gün' : 'Bu Ay'}
                </button>
              ))}
            </div>
            <button onClick={() => setShowAddTx(true)} className="btn-primary flex items-center gap-2">
              <Plus size={16} /> İşlem Ekle
            </button>
          </div>
        </div>

        {/* Stats */}
        {dashboard && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="card border-l-4 border-green-500">
              <div className="flex items-center gap-3">
                <TrendingUp className="text-green-500" size={24} />
                <div>
                  <p className="text-xs text-gray-500">Toplam Gelir</p>
                  <p className="text-xl font-bold text-green-700">{formatCurrency(dashboard.totalIncome)}</p>
                </div>
              </div>
            </div>
            <div className="card border-l-4 border-red-500">
              <div className="flex items-center gap-3">
                <TrendingDown className="text-red-500" size={24} />
                <div>
                  <p className="text-xs text-gray-500">Toplam Gider</p>
                  <p className="text-xl font-bold text-red-700">{formatCurrency(dashboard.totalExpense)}</p>
                </div>
              </div>
            </div>
            <div className="card border-l-4 border-primary-500">
              <div className="flex items-center gap-3">
                <Minus className="text-primary-500" size={24} />
                <div>
                  <p className="text-xs text-gray-500">Net Kâr</p>
                  <p className={`text-xl font-bold ${dashboard.netProfit >= 0 ? 'text-primary-700' : 'text-red-700'}`}>
                    {formatCurrency(dashboard.netProfit)}
                  </p>
                </div>
              </div>
            </div>
            <div className="card border-l-4 border-blue-500">
              <div>
                <p className="text-xs text-gray-500">Kâr Marjı</p>
                <p className="text-xl font-bold text-blue-700">%{dashboard.profitMargin}</p>
                <p className="text-xs text-gray-400">{dashboard.transactionCount} işlem</p>
              </div>
            </div>
          </div>
        )}

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card">
            <h3 className="mb-4">Günlük Ciro (Son 30 Gün)</h3>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={dailyRevenue}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" tick={{ fontSize: 10 }} tickFormatter={(v) => v.slice(5)} />
                <YAxis tick={{ fontSize: 10 }} tickFormatter={(v) => `₺${(v / 1000).toFixed(0)}K`} />
                <Tooltip formatter={(v: any) => formatCurrency(v)} />
                <Area type="monotone" dataKey="revenue" stroke="#16a34a" fill="#dcfce7" name="Ciro" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="card">
            <h3 className="mb-4">Aylık Karşılaştırma</h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={monthlyTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 10 }} tickFormatter={(v) => `₺${(v / 1000).toFixed(0)}K`} />
                <Tooltip formatter={(v: any) => formatCurrency(v)} />
                <Legend />
                <Bar dataKey="income" name="Gelir" fill="#16a34a" radius={[4, 4, 0, 0]} />
                <Bar dataKey="expense" name="Gider" fill="#dc2626" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Transactions */}
        <div className="card p-0 overflow-hidden">
          <div className="p-4 border-b flex items-center justify-between">
            <h3>Son İşlemler</h3>
          </div>
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="table-header">Tarih</th>
                <th className="table-header">Açıklama</th>
                <th className="table-header">Kategori</th>
                <th className="table-header">Tür</th>
                <th className="table-header text-right">Tutar</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((tx) => (
                <tr key={tx.id} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="table-cell text-xs text-gray-500">{formatDate(tx.transactionDate)}</td>
                  <td className="table-cell">{tx.description}</td>
                  <td className="table-cell"><span className="badge bg-gray-100 text-gray-600">{CATEGORY_LABELS[tx.category] || tx.category}</span></td>
                  <td className="table-cell">
                    <span className={`badge ${tx.type === 'income' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {tx.type === 'income' ? 'Gelir' : 'Gider'}
                    </span>
                  </td>
                  <td className={`table-cell text-right font-medium ${tx.type === 'income' ? 'text-green-700' : 'text-red-700'}`}>
                    {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showAddTx && <AddTransactionModal onClose={() => setShowAddTx(false)} onSave={handleAddTransaction} />}
    </AppLayout>
  );
}

function AddTransactionModal({ onClose, onSave }: any) {
  const [form, setForm] = useState({ type: 'expense', category: 'flour', description: '', amount: '' });
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
        <h2 className="mb-4">Yeni İşlem</h2>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Tür</label>
              <select className="input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                <option value="income">Gelir</option>
                <option value="expense">Gider</option>
              </select>
            </div>
            <div>
              <label className="label">Kategori</label>
              <select className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                <option value="sales">Satış</option>
                <option value="flour">Un</option>
                <option value="labor">İşçilik</option>
                <option value="fuel">Yakıt</option>
                <option value="cargo">Kargo</option>
                <option value="utilities">Faturalar</option>
                <option value="maintenance">Bakım</option>
                <option value="other">Diğer</option>
              </select>
            </div>
          </div>
          <div><label className="label">Açıklama</label><input className="input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
          <div><label className="label">Tutar (TL)</label><input type="number" className="input" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} /></div>
          <div className="flex gap-3 pt-2">
            <button onClick={onClose} className="btn-secondary flex-1">İptal</button>
            <button onClick={() => onSave(form)} className="btn-primary flex-1">Kaydet</button>
          </div>
        </div>
      </div>
    </div>
  );
}
