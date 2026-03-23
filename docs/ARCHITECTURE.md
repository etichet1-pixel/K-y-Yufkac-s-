# Köy Yufkacısı ERP - Sistem Mimarisi

## 🏗️ Genel Mimari

```
┌──────────────────────────────────────────────────────────────────────────┐
│                         KÖY YUFKACISI ERP SYSTEM                         │
└──────────────────────────────────────────────────────────────────────────┘

                    ┌─────────────┐     ┌─────────────┐
  Müşteriler  ───>  │  WhatsApp   │     │  Web Sitesi │  ──> Sipariş
                    │ Business API│     │  (Next.js)  │      Formu
                    └──────┬──────┘     └──────┬──────┘
                           │                   │
                           ▼                   ▼
                    ┌──────────────────────────────────┐
                    │      NEXT.JS FRONTEND (Port 3000) │
                    │   Dashboard | Siparişler | CRM    │
                    │   Rota | Finans | Üretim | Rapor  │
                    └─────────────┬────────────────────┘
                                  │ HTTP/WebSocket
                                  ▼
                    ┌──────────────────────────────────┐
                    │    NESTJS BACKEND API (Port 3001) │
                    │  REST API + Socket.io Realtime    │
                    │  JWT Auth | Role-based Access     │
                    └────┬──────────────────────┬───────┘
                         │                      │
               ┌─────────┘              ┌───────┘
               ▼                        ▼
  ┌────────────────────┐    ┌──────────────────────────┐
  │  PostgreSQL DB     │    │   External Services      │
  │  - orders          │    │   - Google Maps API       │
  │  - customers       │    │   - Twilio WhatsApp       │
  │  - products        │    │   - iyzico/Stripe (opt)   │
  │  - routes          │    │                          │
  │  - transactions    │    └──────────────────────────┘
  │  - production_plans│
  │  - stocks          │
  │  - users           │
  └────────────────────┘
```

## 📦 Monorepo Yapısı

```
koy-yufkacisi-erp/
├── apps/
│   ├── backend/          # NestJS API Server
│   │   └── src/
│   │       ├── modules/
│   │       │   ├── auth/           # JWT + Passport
│   │       │   ├── users/          # Kullanıcı yönetimi
│   │       │   ├── orders/         # Sipariş + WebSocket
│   │       │   ├── customers/      # CRM
│   │       │   ├── products/       # Ürün kataloğu
│   │       │   ├── routes/         # Rota optimizasyon
│   │       │   ├── finance/        # Gelir/gider
│   │       │   ├── production/     # Üretim + stok
│   │       │   ├── reports/        # Raporlama + AI
│   │       │   └── notifications/  # WhatsApp + alerts
│   │       ├── config/
│   │       └── database/
│   │           └── seeds/
│   └── frontend/         # Next.js 14 App
│       └── src/
│           ├── app/
│           │   ├── dashboard/
│           │   ├── orders/
│           │   ├── customers/
│           │   ├── products/
│           │   ├── routes/
│           │   ├── finance/
│           │   ├── production/
│           │   └── reports/
│           ├── components/
│           └── lib/
└── docs/
```

## 🗄️ Veritabanı Şeması

### Tablolar

| Tablo | Açıklama |
|-------|----------|
| `users` | Admin, kurye, üretim sorumlusu |
| `customers` | Müşteri CRM verileri |
| `products` | Ürün kataloğu ve fiyat |
| `orders` | Ana sipariş tablosu |
| `order_items` | Sipariş kalem detayları |
| `delivery_routes` | Teslimat rotaları |
| `route_stops` | Rota durağı (sipariş bazlı) |
| `transactions` | Gelir/gider işlemleri |
| `production_plans` | Günlük üretim planları |
| `production_items` | Plan kalem detayları |
| `stocks` | Hammadde stok takibi |

### İlişkiler

```
customers 1──* orders
orders 1──* order_items
order_items *──1 products
orders *──1 users (assignedUser)
delivery_routes *──1 users (courier)
delivery_routes 1──* route_stops
route_stops *──1 orders
transactions *──1 orders (optional)
production_plans 1──* production_items
production_items *──1 products
```

## 🔐 Yetki Sistemi

| Rol | Erişim |
|-----|--------|
| `admin` | Tam erişim |
| `courier` | Rotalar, kendi atanan siparişler |
| `production` | Üretim planları, stok |
| `sales` | Siparişler, müşteriler (okuma/yazma) |

## 🔄 Sipariş Akışı

```
WhatsApp/Web/Manuel ──> Sipariş Oluştur
         │
         ▼
    [PENDING] ──> WhatsApp: "Siparişiniz alındı"
         │
         ▼
   [CONFIRMED]
         │
         ▼
  [PREPARING] ──> Üretim Planına İşlenir
         │
         ▼
    [READY] ──> Rotaya Eklenir
         │
         ▼
[OUT_FOR_DELIVERY] ──> WhatsApp: "Yola çıktı"
         │
         ▼
  [DELIVERED] ──> Gelir Kaydı + WhatsApp: "Teslim edildi"
```

## 🚚 Rota Optimizasyonu Algoritması

Nearest Neighbor (Greedy) algoritması kullanılır:

1. Başlangıç: Köy Yufkacısı deposu (Kırıkkale: 39.8468°N, 33.5153°E)
2. Her adımda mevcut konuma en yakın teslimat noktası seçilir
3. Haversine formülü ile mesafe hesaplanır
4. Tahmini süre: ortalama 40km/h şehiriçi hız
5. Yakıt maliyeti: 15L/100km × yakıt fiyatı
6. Google Maps URL: gerçek zamanlı navigasyon için dışa aktarılır

## 🤖 AI Satış Tahmini

Basit trend tabanlı tahmin:
- Son 3 ayın büyüme ortalaması hesaplanır
- Güncel ay için lineer projeksiyon yapılır
- Sonraki ay için büyüme oranı uygulanır
- Günlük önerilen üretim = aylık tahmin ÷ ortalama satış fiyatı ÷ gün sayısı

## 📱 Gerçek Zamanlı Özellikler (Socket.io)

| Event | Açıklama |
|-------|----------|
| `order:new` | Yeni sipariş geldiğinde |
| `order:statusUpdate` | Sipariş durumu değiştiğinde |
| `stock:lowAlert` | Stok minimum seviyeye düştüğünde |

## 🌐 Dağıtım Mimarisi

```
Internet
   │
   ├── Vercel (Frontend - Next.js)
   │      └── CDN + Edge Functions
   │
   └── DigitalOcean/AWS (Backend)
          ├── Docker Container (NestJS)
          ├── PostgreSQL (Managed DB)
          └── Redis (Cache - opsiyonel)
```
