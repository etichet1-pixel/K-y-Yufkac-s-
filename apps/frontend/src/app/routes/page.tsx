'use client';
import { useEffect, useState } from 'react';
import AppLayout from '@/components/layout/AppLayout';
import { routesApi, ordersApi } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import { Plus, MapPin, Truck, Navigation, CheckCircle, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const ROUTE_STATUS_LABELS: Record<string, { label: string; color: string }> = {
  planned: { label: 'Planlandı', color: 'bg-yellow-100 text-yellow-700' },
  in_progress: { label: 'Yolda', color: 'bg-blue-100 text-blue-700' },
  completed: { label: 'Tamamlandı', color: 'bg-green-100 text-green-700' },
  cancelled: { label: 'İptal', color: 'bg-red-100 text-red-700' },
};

const STOP_STATUS_LABELS: Record<string, string> = {
  pending: '⏳', arrived: '📍', delivered: '✅', failed: '❌',
};

export default function RoutesPage() {
  const [routes, setRoutes] = useState<any[]>([]);
  const [selectedRoute, setSelectedRoute] = useState<any>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [today] = useState(new Date().toISOString().slice(0, 10));

  const load = async () => {
    setLoading(true);
    try {
      const res = await routesApi.getAll({ date: today });
      setRoutes(res.data || []);
    } catch { toast.error('Rotalar yüklenemedi'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const loadRouteDetail = async (id: string) => {
    const res = await routesApi.getById(id);
    setSelectedRoute(res.data);
  };

  const handleStart = async (id: string) => {
    await routesApi.startRoute(id);
    toast.success('Rota başlatıldı!');
    load();
    if (selectedRoute?.id === id) loadRouteDetail(id);
  };

  const handleCompleteStop = async (routeId: string, stopId: string) => {
    await routesApi.completeStop(routeId, stopId);
    toast.success('Teslim edildi!');
    loadRouteDetail(routeId);
    load();
  };

  const handleCompleteRoute = async (id: string) => {
    await routesApi.completeRoute(id);
    toast.success('Rota tamamlandı!');
    load();
    setSelectedRoute(null);
  };

  const openMaps = async (routeId: string) => {
    const res = await routesApi.getDirectionsUrl(routeId);
    window.open(res.data, '_blank');
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1>Rota & Dağıtım</h1>
            <p className="text-sm text-gray-500">Bugünkü teslimat rotaları</p>
          </div>
          <button onClick={() => setShowCreateModal(true)} className="btn-primary flex items-center gap-2">
            <Plus size={16} /> Rota Oluştur
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Route List */}
          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Rotalar</h2>
            {loading ? (
              <div className="text-center py-12 text-gray-400">Yükleniyor...</div>
            ) : routes.length === 0 ? (
              <div className="card text-center py-12">
                <Truck size={40} className="text-gray-300 mx-auto mb-3" />
                <p className="text-gray-400">Bugün için rota yok</p>
              </div>
            ) : (
              routes.map((route) => {
                const status = ROUTE_STATUS_LABELS[route.status];
                const completedStops = route.stops?.filter((s: any) => s.status === 'delivered').length || 0;
                return (
                  <div
                    key={route.id}
                    onClick={() => loadRouteDetail(route.id)}
                    className={`card cursor-pointer transition-all ${selectedRoute?.id === route.id ? 'ring-2 ring-primary-500' : 'hover:shadow-md'}`}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-semibold">{route.name}</p>
                        <span className={`badge mt-1 ${status?.color}`}>{status?.label}</span>
                      </div>
                      <Truck size={20} className="text-gray-400" />
                    </div>
                    <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
                      <div className="bg-gray-50 rounded-lg p-2">
                        <div className="font-bold text-base">{route.stops?.length || 0}</div>
                        <div className="text-gray-400">Durak</div>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-2">
                        <div className="font-bold text-base">{route.estimatedDistance?.toFixed(0) || '-'}</div>
                        <div className="text-gray-400">km</div>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-2">
                        <div className="font-bold text-base">{completedStops}</div>
                        <div className="text-gray-400">Teslim</div>
                      </div>
                    </div>
                    <div className="flex gap-2 mt-3">
                      {route.status === 'planned' && (
                        <button onClick={(e) => { e.stopPropagation(); handleStart(route.id); }}
                          className="btn-primary text-xs py-1 flex-1">Başlat</button>
                      )}
                      <button onClick={(e) => { e.stopPropagation(); openMaps(route.id); }}
                        className="btn-secondary text-xs py-1 flex items-center justify-center gap-1 flex-1">
                        <Navigation size={12} /> Harita
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Route Detail */}
          <div className="lg:col-span-2">
            {selectedRoute ? (
              <div className="card">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2>{selectedRoute.name}</h2>
                    <p className="text-sm text-gray-500">
                      {selectedRoute.stops?.length} durak · {selectedRoute.estimatedDistance?.toFixed(1)} km · ~{Math.round(selectedRoute.estimatedDuration)} dk
                    </p>
                  </div>
                  {selectedRoute.status === 'in_progress' && (
                    <button onClick={() => handleCompleteRoute(selectedRoute.id)}
                      className="btn-primary flex items-center gap-2 bg-green-600 hover:bg-green-700">
                      <CheckCircle size={16} /> Rotayı Tamamla
                    </button>
                  )}
                </div>

                <div className="space-y-3">
                  {/* Start point */}
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                      <MapPin size={14} className="text-primary-700" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">Başlangıç - Köy Yufkacısı</p>
                      <p className="text-xs text-gray-400">Kırıkkale Merkez</p>
                    </div>
                  </div>

                  {selectedRoute.stops
                    ?.sort((a: any, b: any) => a.stopOrder - b.stopOrder)
                    .map((stop: any, idx: number) => (
                      <div key={stop.id} className="flex items-start gap-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-1 text-sm font-bold ${
                          stop.status === 'delivered' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                        }`}>
                          {idx + 1}
                        </div>
                        <div className="flex-1 border-b border-gray-50 pb-3">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-sm font-medium">{stop.order?.customer?.fullName}</p>
                              <p className="text-xs text-gray-400">{stop.address}</p>
                              <p className="text-xs text-gray-400">{stop.order?.customer?.phone}</p>
                            </div>
                            <div className="text-right">
                              <span className="text-lg">{STOP_STATUS_LABELS[stop.status]}</span>
                              {selectedRoute.status === 'in_progress' && stop.status === 'pending' && (
                                <button
                                  onClick={() => handleCompleteStop(selectedRoute.id, stop.id)}
                                  className="block mt-1 text-xs bg-green-100 text-green-700 px-2 py-1 rounded-lg hover:bg-green-200"
                                >
                                  Teslim Et
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            ) : (
              <div className="card flex items-center justify-center h-64">
                <div className="text-center text-gray-400">
                  <MapPin size={48} className="mx-auto mb-3" />
                  <p>Detayları görmek için bir rota seçin</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {showCreateModal && (
        <CreateRouteModal onClose={() => setShowCreateModal(false)} onSuccess={() => { setShowCreateModal(false); load(); }} />
      )}
    </AppLayout>
  );
}

function CreateRouteModal({ onClose, onSuccess }: any) {
  const [orders, setOrders] = useState<any[]>([]);
  const [selectedOrders, setSelectedOrders] = useState<string[]>([]);
  const [name, setName] = useState(`Teslimat - ${new Date().toLocaleDateString('tr-TR')}`);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    ordersApi.getAll({ status: 'ready', limit: 50 }).then((res) => {
      const withCoords = (res.data.items || []).filter((o: any) => o.deliveryLatitude);
      setOrders(withCoords);
    });
  }, []);

  const toggle = (id: string) => {
    setSelectedOrders((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);
  };

  const handleCreate = async () => {
    if (!selectedOrders.length) return toast.error('En az bir sipariş seçin');
    setLoading(true);
    try {
      await routesApi.create({ name, routeDate: new Date(), orderIds: selectedOrders });
      toast.success('Rota oluşturuldu!');
      onSuccess();
    } catch { toast.error('Hata oluştu'); }
    finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[85vh] flex flex-col">
        <div className="flex items-center justify-between p-6 border-b">
          <h2>Yeni Rota Oluştur</h2>
          <button onClick={onClose}>✕</button>
        </div>
        <div className="p-6 space-y-4 overflow-y-auto flex-1">
          <div><label className="label">Rota Adı</label><input className="input" value={name} onChange={(e) => setName(e.target.value)} /></div>
          <div>
            <label className="label">Siparişler (koordinatlı, hazır durumdaki)</label>
            {orders.length === 0 ? (
              <p className="text-sm text-gray-400 py-4 text-center">Hazır ve konumlu sipariş bulunamadı</p>
            ) : (
              <div className="space-y-2 mt-2">
                {orders.map((o) => (
                  <label key={o.id} className="flex items-center gap-3 p-3 border rounded-lg hover:bg-gray-50 cursor-pointer">
                    <input type="checkbox" checked={selectedOrders.includes(o.id)} onChange={() => toggle(o.id)} />
                    <div className="flex-1">
                      <p className="text-sm font-medium">{o.customer?.fullName}</p>
                      <p className="text-xs text-gray-400">{o.deliveryAddress}</p>
                    </div>
                    <span className="text-xs text-gray-400">{o.orderNumber}</span>
                  </label>
                ))}
              </div>
            )}
          </div>
        </div>
        <div className="p-6 border-t flex gap-3">
          <button onClick={onClose} className="btn-secondary flex-1">İptal</button>
          <button onClick={handleCreate} disabled={loading || !selectedOrders.length} className="btn-primary flex-1 disabled:opacity-50">
            {loading ? 'Oluşturuluyor...' : `${selectedOrders.length} Sipariş ile Oluştur`}
          </button>
        </div>
      </div>
    </div>
  );
}
