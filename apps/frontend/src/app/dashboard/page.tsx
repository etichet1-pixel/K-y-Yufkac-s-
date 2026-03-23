'use client';
import { useEffect, useState } from 'react';
import AppLayout from '@/components/layout/AppLayout';
import { reportsApi, ordersApi } from '@/lib/api';
import { formatCurrency, formatDateTime, ORDER_STATUS_LABELS } from '@/lib/utils';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from 'recharts';
import {
  ShoppingCart, Users, TrendingUp, Package, AlertTriangle,
  Clock, CheckCircle, Truck, DollarSign, Zap,
} from 'lucide-react';
import toast from 'react-hot-toast';

const COLORS = ['#ed8716', '#16a34a', '#2563eb', '#9333ea', '#dc2626'];

function StatCard({ title, value, sub, icon: Icon, color, trend }: any) {
  return (
    <div className="card">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500 font-medium">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
          {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
          {trend !== undefined && (
            <p className={`text-xs mt-1 font-medium ${trend >= 0 ? 'text-green-600' : 'text-red-500'}`}>
              {trend >= 0 ? '↑' : '↓'} %{Math.abs(trend).toFixed(1)} geçen aya göre
            </p>
          )}
        </div>
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
          <Icon size={22} className="opacity-80" />
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const [data, setData] = useState<any>(null);
  const [forecast, setForecast] = useState<any>(null);
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [dashRes, forecastRes, ordersRes] = await Promise.all([
          reportsApi.getDashboard(),
          reportsApi.getAiForecast(),
          ordersApi.getAll({ limit: 6 }),
        ]);
        setData(dashRes.data);
        setForecast(forecastRes.data);
        setRecentOrders(ordersRes.data.items || []);
      } catch {
        toast.error('Veriler yüklenirken hata oluştu');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="text-4xl mb-4 animate-bounce">🌾</div>
            <p className="text-gray-500">Veriler yükleniyor...</p>
          </div>
        </div>
      </AppLayout>
    );
  }

  const today = data?.today || {};
  const finance = data?.finance || {};
  const customers = data?.customers || {};
  const dailyRevenue = data?.dailyRevenue || [];
  const monthlyTrend = data?.monthlyTrend || [];

  const pieData = monthlyTrend.slice(-1)[0]
    ? [
        { name: 'Gelir', value: monthlyTrend[monthlyTrend.length - 1]?.income || 0 },
        { name: 'Gider', value: monthlyTrend[monthlyTrend.length - 1]?.expense || 0 },
        { name: 'Kâr', value: Math.max(0, monthlyTrend[monthlyTrend.length - 1]?.profit || 0) },
      ]
    : [];

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-gray-900">Dashboard</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              {new Date().toLocaleDateString('tr-TR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>
          <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
            <span className="text-amber-600 text-lg">🌾</span>
            <span className="text-sm font-medium text-amber-800">Köy Yufkacısı ERP</span>
          </div>
        </div>

        {/* Today Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Bugünkü Siparişler"
            value={today.totalOrders || 0}
            sub={`${today.pendingCount || 0} bekliyor`}
            icon={ShoppingCart}
            color="bg-blue-50 text-blue-600"
          />
          <StatCard
            title="Bugünkü Ciro"
            value={formatCurrency(today.totalRevenue || 0)}
            sub="KDV dahil"
            icon={DollarSign}
            color="bg-green-50 text-green-600"
          />
          <StatCard
            title="Aktif Müşteriler"
            value={customers.active || 0}
            sub={`Toplam ${customers.total || 0} kayıt`}
            icon={Users}
            color="bg-purple-50 text-purple-600"
          />
          <StatCard
            title="Aylık Kâr"
            value={formatCurrency(finance.netProfit || 0)}
            sub={`Marj: %${finance.profitMargin || 0}`}
            icon={TrendingUp}
            color="bg-amber-50 text-amber-600"
          />
        </div>

        {/* AI Forecast Banner */}
        {forecast && (
          <div className="card bg-gradient-to-r from-primary-600 to-primary-700 text-white border-0">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center shrink-0">
                <Zap size={20} />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-white mb-1">🤖 AI Satış Tahmini</h3>
                <p className="text-primary-100 text-sm">{forecast.suggestion}</p>
                <div className="flex gap-6 mt-3 text-sm">
                  <div>
                    <span className="text-primary-200">Bu ay tahmini:</span>
                    <span className="ml-1 font-semibold">{formatCurrency(forecast.projectedCurrentMonth || 0)}</span>
                  </div>
                  <div>
                    <span className="text-primary-200">Büyüme:</span>
                    <span className="ml-1 font-semibold">
                      {forecast.growthRate >= 0 ? '+' : ''}{forecast.growthRate}%
                    </span>
                  </div>
                </div>
                {forecast.insights?.map((insight: string, i: number) => (
                  <p key={i} className="text-primary-100 text-xs mt-1">• {insight}</p>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Daily Revenue Chart */}
          <div className="card lg:col-span-2">
            <h3 className="mb-4 text-gray-700">Son 14 Gün Ciro (TL)</h3>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={dailyRevenue}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ed8716" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#ed8716" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={(v) => v.slice(5)} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `₺${v}`} />
                <Tooltip formatter={(v: any) => formatCurrency(v)} labelFormatter={(l) => `Tarih: ${l}`} />
                <Area type="monotone" dataKey="revenue" stroke="#ed8716" strokeWidth={2} fill="url(#colorRevenue)" name="Ciro" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Monthly Breakdown Pie */}
          <div className="card">
            <h3 className="mb-4 text-gray-700">Bu Ay Dağılım</h3>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                  {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(v: any) => formatCurrency(v)} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Monthly Trend Bar Chart */}
        <div className="card">
          <h3 className="mb-4 text-gray-700">Aylık Gelir / Gider Trendi</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={monthlyTrend} barCategoryGap="30%">
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="label" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `₺${(v / 1000).toFixed(0)}K`} />
              <Tooltip formatter={(v: any) => formatCurrency(v)} />
              <Legend />
              <Bar dataKey="income" name="Gelir" fill="#16a34a" radius={[4, 4, 0, 0]} />
              <Bar dataKey="expense" name="Gider" fill="#dc2626" radius={[4, 4, 0, 0]} />
              <Bar dataKey="profit" name="Kâr" fill="#ed8716" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Recent Orders */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-700">Son Siparişler</h3>
            <a href="/orders" className="text-sm text-primary-600 hover:underline">Tümünü gör →</a>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="table-header">Sipariş No</th>
                  <th className="table-header">Müşteri</th>
                  <th className="table-header">Tutar</th>
                  <th className="table-header">Durum</th>
                  <th className="table-header">Tarih</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order) => {
                  const status = ORDER_STATUS_LABELS[order.status];
                  return (
                    <tr key={order.id} className="border-b border-gray-50 hover:bg-gray-50">
                      <td className="table-cell font-mono text-xs">{order.orderNumber}</td>
                      <td className="table-cell">{order.customer?.fullName || '-'}</td>
                      <td className="table-cell font-medium">{formatCurrency(order.total)}</td>
                      <td className="table-cell">
                        <span className={`badge ${status?.color}`}>{status?.label}</span>
                      </td>
                      <td className="table-cell text-gray-500">{formatDateTime(order.createdAt)}</td>
                    </tr>
                  );
                })}
                {recentOrders.length === 0 && (
                  <tr><td colSpan={5} className="table-cell text-center text-gray-400 py-8">Henüz sipariş yok</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
