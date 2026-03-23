'use client';
import { useEffect, useState } from 'react';
import AppLayout from '@/components/layout/AppLayout';
import { reportsApi } from '@/lib/api';
import { formatCurrency } from '@/lib/utils';
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { Brain, TrendingUp, Download } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ReportsPage() {
  const [dashboard, setDashboard] = useState<any>(null);
  const [forecast, setForecast] = useState<any>(null);

  useEffect(() => {
    Promise.all([reportsApi.getDashboard(), reportsApi.getAiForecast()])
      .then(([d, f]) => { setDashboard(d.data); setForecast(f.data); })
      .catch(() => toast.error('Raporlar yüklenemedi'));
  }, []);

  const handleExport = async (type: 'orders' | 'customers' | 'finance') => {
    const res = await reportsApi.exportToJson ? reportsApi.getSales() : reportsApi.getSales();
    const blob = new Blob([JSON.stringify(res.data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url;
    a.download = `${type}-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    toast.success('Dışa aktarıldı');
  };

  if (!dashboard) return <AppLayout><div className="flex items-center justify-center h-64"><p className="text-gray-400">Yükleniyor...</p></div></AppLayout>;

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1>Raporlar & Analiz</h1>
          <div className="flex gap-2">
            {(['orders', 'customers', 'finance'] as const).map((type) => (
              <button key={type} onClick={() => handleExport(type)}
                className="btn-secondary text-sm flex items-center gap-1">
                <Download size={14} /> {type === 'orders' ? 'Siparişler' : type === 'customers' ? 'Müşteriler' : 'Finans'}
              </button>
            ))}
          </div>
        </div>

        {/* AI Forecast */}
        {forecast && (
          <div className="card bg-gradient-to-r from-indigo-600 to-purple-600 text-white border-0">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                <Brain size={24} />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold mb-2">🤖 AI Satış Tahmini & Öneriler</h3>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-3">
                  <div className="bg-white/10 rounded-xl p-3">
                    <p className="text-indigo-200 text-xs">Bu Ay Tahmini</p>
                    <p className="font-bold text-lg">{formatCurrency(forecast.projectedCurrentMonth)}</p>
                  </div>
                  <div className="bg-white/10 rounded-xl p-3">
                    <p className="text-indigo-200 text-xs">Gelecek Ay Tahmini</p>
                    <p className="font-bold text-lg">{formatCurrency(forecast.forecastNextMonth)}</p>
                  </div>
                  <div className="bg-white/10 rounded-xl p-3">
                    <p className="text-indigo-200 text-xs">Büyüme Oranı</p>
                    <p className="font-bold text-lg">{forecast.growthRate >= 0 ? '+' : ''}{forecast.growthRate}%</p>
                  </div>
                  <div className="bg-white/10 rounded-xl p-3">
                    <p className="text-indigo-200 text-xs">Günlük Önerilen Üretim</p>
                    <p className="font-bold text-lg">{forecast.suggestedDailyProduction} adet</p>
                  </div>
                </div>
                <div className="space-y-1">
                  {forecast.insights?.map((i: string, idx: number) => (
                    <p key={idx} className="text-indigo-100 text-sm">• {i}</p>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card">
            <h3 className="mb-4">Son 14 Gün Satış Trendi</h3>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={dashboard.dailyRevenue}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" tick={{ fontSize: 10 }} tickFormatter={(v) => v.slice(5)} />
                <YAxis tick={{ fontSize: 10 }} tickFormatter={(v) => `₺${(v / 1000).toFixed(0)}K`} />
                <Tooltip formatter={(v: any) => formatCurrency(v)} />
                <Line type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={2.5} dot={{ r: 3 }} name="Ciro" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="card">
            <h3 className="mb-4">Aylık Gelir / Gider / Kâr</h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={dashboard.monthlyTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 10 }} tickFormatter={(v) => `₺${(v / 1000).toFixed(0)}K`} />
                <Tooltip formatter={(v: any) => formatCurrency(v)} />
                <Legend />
                <Bar dataKey="income" name="Gelir" fill="#16a34a" radius={[4, 4, 0, 0]} />
                <Bar dataKey="expense" name="Gider" fill="#dc2626" radius={[4, 4, 0, 0]} />
                <Bar dataKey="profit" name="Kâr" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="card text-center">
            <p className="text-3xl font-bold text-primary-700">{dashboard.today?.totalOrders || 0}</p>
            <p className="text-xs text-gray-500 mt-1">Bugünkü Sipariş</p>
          </div>
          <div className="card text-center">
            <p className="text-3xl font-bold text-green-700">{formatCurrency(dashboard.finance?.totalIncome || 0)}</p>
            <p className="text-xs text-gray-500 mt-1">Bu Ay Gelir</p>
          </div>
          <div className="card text-center">
            <p className="text-3xl font-bold text-blue-700">{dashboard.customers?.active || 0}</p>
            <p className="text-xs text-gray-500 mt-1">Aktif Müşteri</p>
          </div>
          <div className="card text-center">
            <p className={`text-3xl font-bold ${(dashboard.finance?.profitMargin || 0) >= 30 ? 'text-green-700' : 'text-orange-600'}`}>
              %{dashboard.finance?.profitMargin || 0}
            </p>
            <p className="text-xs text-gray-500 mt-1">Kâr Marjı</p>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
