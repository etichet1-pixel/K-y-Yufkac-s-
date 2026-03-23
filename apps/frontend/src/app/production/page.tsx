'use client';
import { useEffect, useState } from 'react';
import AppLayout from '@/components/layout/AppLayout';
import { productionApi, ordersApi } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import { Zap, AlertTriangle, CheckCircle, Clock, Plus } from 'lucide-react';
import toast from 'react-hot-toast';

const STATUS_COLORS: Record<string, string> = {
  planned: 'bg-yellow-100 text-yellow-700',
  in_progress: 'bg-blue-100 text-blue-700',
  completed: 'bg-green-100 text-green-700',
};
const STATUS_LABELS: Record<string, string> = {
  planned: 'Planlandı', in_progress: 'Devam Ediyor', completed: 'Tamamlandı',
};

export default function ProductionPage() {
  const [plans, setPlans] = useState<any[]>([]);
  const [stocks, setStocks] = useState<any[]>([]);
  const [lowStocks, setLowStocks] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [today] = useState(new Date().toISOString().slice(0, 10));
  const [generating, setGenerating] = useState(false);

  const load = async () => {
    try {
      const [plansRes, stocksRes, lowRes, statsRes] = await Promise.all([
        productionApi.getPlans(),
        productionApi.getStocks(),
        productionApi.getLowStocks(),
        productionApi.getStats(),
      ]);
      setPlans(plansRes.data || []);
      setStocks(stocksRes.data || []);
      setLowStocks(lowRes.data || []);
      setStats(statsRes.data);
    } catch { toast.error('Veriler yüklenemedi'); }
  };

  useEffect(() => { load(); }, []);

  const generateTodayPlan = async () => {
    setGenerating(true);
    try {
      await productionApi.generatePlan(today);
      toast.success('Günlük üretim planı oluşturuldu!');
      load();
    } catch { toast.error('Plan oluşturulamadı'); }
    finally { setGenerating(false); }
  };

  const updatePlanStatus = async (id: string, status: string) => {
    try {
      await productionApi.updateStatus(id, status);
      toast.success('Durum güncellendi');
      load();
    } catch { toast.error('Hata'); }
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1>Üretim Planlama</h1>
          <button onClick={generateTodayPlan} disabled={generating}
            className="btn-primary flex items-center gap-2 disabled:opacity-50">
            <Zap size={16} /> {generating ? 'Oluşturuluyor...' : 'Bugünkü Planı Oluştur'}
          </button>
        </div>

        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-4 gap-4">
            <div className="card text-center"><p className="text-3xl font-bold text-primary-700">{stats.totalPlans}</p><p className="text-xs text-gray-500 mt-1">Toplam Plan</p></div>
            <div className="card text-center"><p className="text-3xl font-bold text-green-700">{stats.totalProduced}</p><p className="text-xs text-gray-500 mt-1">Üretilen Adet</p></div>
            <div className="card text-center"><p className="text-3xl font-bold text-red-500">{stats.totalWaste}</p><p className="text-xs text-gray-500 mt-1">Fire Adet</p></div>
            <div className="card text-center"><p className="text-3xl font-bold text-orange-600">%{stats.wasteRate?.toFixed(1)}</p><p className="text-xs text-gray-500 mt-1">Fire Oranı</p></div>
          </div>
        )}

        {/* Low Stock Alerts */}
        {lowStocks.length > 0 && (
          <div className="card bg-red-50 border border-red-200">
            <div className="flex items-center gap-2 mb-3">
              <AlertTriangle size={18} className="text-red-600" />
              <h3 className="text-red-800">Düşük Stok Uyarısı ({lowStocks.length} kalem)</h3>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {lowStocks.map((s) => (
                <div key={s.id} className="bg-white rounded-lg p-3">
                  <p className="font-medium text-sm">{s.name}</p>
                  <p className="text-xs text-red-600">Mevcut: {s.quantity} {s.unit}</p>
                  <p className="text-xs text-gray-400">Min: {s.minLevel} {s.unit}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Production Plans */}
          <div className="lg:col-span-2 space-y-4">
            <h2 className="text-gray-700">Üretim Planları</h2>
            {plans.length === 0 ? (
              <div className="card text-center py-12 text-gray-400">
                Henüz üretim planı yok. Bugünkü planı oluşturun.
              </div>
            ) : (
              plans.map((plan) => (
                <div key={plan.id} className="card">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="font-semibold">{formatDate(plan.planDate)} Üretim Planı</p>
                      <span className={`badge mt-1 ${STATUS_COLORS[plan.status]}`}>{STATUS_LABELS[plan.status]}</span>
                    </div>
                    <div className="flex gap-2">
                      {plan.status === 'planned' && (
                        <button onClick={() => updatePlanStatus(plan.id, 'in_progress')} className="btn-primary text-xs py-1 px-3">Başlat</button>
                      )}
                      {plan.status === 'in_progress' && (
                        <button onClick={() => updatePlanStatus(plan.id, 'completed')} className="btn-primary text-xs py-1 px-3 bg-green-600 hover:bg-green-700">Tamamla</button>
                      )}
                    </div>
                  </div>
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-gray-400 text-xs">
                        <th className="text-left py-1">Ürün</th>
                        <th className="text-right">Plan</th>
                        <th className="text-right">Gerçek</th>
                        <th className="text-right">Fire</th>
                        <th className="text-right">Un (kg)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {plan.items?.map((item: any) => (
                        <tr key={item.id} className="border-t border-gray-50">
                          <td className="py-1.5">{item.product?.name}</td>
                          <td className="text-right">{item.plannedQuantity}</td>
                          <td className="text-right text-green-700">{item.actualQuantity || 0}</td>
                          <td className="text-right text-red-500">{item.wasteQuantity || 0}</td>
                          <td className="text-right text-gray-500">{item.flourRequired?.toFixed(1)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {plan.totalFlourUsed && <p className="text-xs text-gray-400 mt-2">Toplam un: {plan.totalFlourUsed} kg</p>}
                  {plan.notes && <p className="text-xs text-gray-400 mt-1">{plan.notes}</p>}
                </div>
              ))
            )}
          </div>

          {/* Stocks */}
          <div>
            <h2 className="text-gray-700 mb-4">Stok Durumu</h2>
            <div className="space-y-3">
              {stocks.map((s) => {
                const pct = Math.min(100, (s.quantity / (s.minLevel * 3)) * 100);
                const isLow = s.quantity <= s.minLevel;
                return (
                  <div key={s.id} className="card">
                    <div className="flex justify-between mb-2">
                      <span className="text-sm font-medium">{s.name}</span>
                      {isLow && <AlertTriangle size={14} className="text-red-500" />}
                    </div>
                    <div className="flex justify-between text-xs text-gray-500 mb-1">
                      <span>{s.quantity} {s.unit}</span>
                      <span>Min: {s.minLevel}</span>
                    </div>
                    <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${isLow ? 'bg-red-500' : 'bg-green-500'}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
