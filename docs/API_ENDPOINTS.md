# Köy Yufkacısı ERP - API Endpoint Listesi

Base URL: `http://localhost:3001/api`

> Swagger UI: `http://localhost:3001/api/docs`
>
> Tüm endpoint'ler (Auth hariç) `Authorization: Bearer <JWT>` header gerektirir.

---

## 🔐 Auth

| Method | Endpoint | Açıklama |
|--------|----------|----------|
| POST | `/auth/login` | Giriş yap → JWT token al |
| GET | `/auth/profile` | Giriş yapan kullanıcı bilgisi |
| POST | `/auth/change-password` | Şifre değiştir |

**Login Request:**
```json
{ "email": "admin@koyyufkacisi.com", "password": "admin123" }
```

**Login Response:**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "user": { "id": "uuid", "email": "...", "fullName": "...", "role": "admin" }
}
```

---

## 📦 Siparişler (/orders)

| Method | Endpoint | Açıklama |
|--------|----------|----------|
| GET | `/orders` | Sipariş listesi (filtreli, sayfalı) |
| GET | `/orders/stats/today` | Bugünkü sipariş istatistikleri |
| GET | `/orders/daily/:date` | Belirli gün siparişleri |
| GET | `/orders/:id` | Sipariş detayı |
| POST | `/orders` | Yeni sipariş oluştur |
| PUT | `/orders/:id` | Sipariş güncelle |
| PUT | `/orders/:id/status` | Sipariş durumunu güncelle |
| DELETE | `/orders/:id` | Siparişi iptal et |

**Query Params (GET /orders):**
- `status`: pending|confirmed|preparing|ready|out_for_delivery|delivered|cancelled
- `source`: website|whatsapp|phone|manual
- `startDate`, `endDate`: ISO tarih string
- `search`: Sipariş no, müşteri adı, telefon
- `page`, `limit`

**POST /orders Body:**
```json
{
  "customerId": "uuid",
  "items": [
    { "productId": "uuid", "quantity": 5, "unitPrice": 45.00, "notes": "" }
  ],
  "source": "manual",
  "deliveryType": "local",
  "deliveryAddress": "Kırıkkale Merkez",
  "deliveryLatitude": 39.8468,
  "deliveryLongitude": 33.5153,
  "notes": "Kapıyı çalma",
  "deliveryFee": 0
}
```

---

## 👤 Müşteriler (/customers)

| Method | Endpoint | Açıklama |
|--------|----------|----------|
| GET | `/customers` | Müşteri listesi |
| GET | `/customers/stats` | Müşteri istatistikleri |
| GET | `/customers/top` | En fazla harcayan müşteriler |
| GET | `/customers/with-coordinates` | Harita için koordinatlı müşteriler |
| GET | `/customers/:id` | Müşteri detayı |
| POST | `/customers` | Yeni müşteri ekle |
| PUT | `/customers/:id` | Müşteri güncelle |
| DELETE | `/customers/:id` | Müşteriyi devre dışı bırak |

---

## 📋 Ürünler (/products)

| Method | Endpoint | Açıklama |
|--------|----------|----------|
| GET | `/products` | Ürün listesi |
| GET | `/products/low-stock` | Düşük stoklu ürünler |
| GET | `/products/:id` | Ürün detayı |
| POST | `/products` | Yeni ürün ekle |
| PUT | `/products/:id` | Ürün güncelle |
| PUT | `/products/:id/stock` | Stok güncelle (`{ quantity: +/- N }`) |
| DELETE | `/products/:id` | Ürünü devre dışı bırak |

---

## 🚚 Rota & Dağıtım (/routes)

| Method | Endpoint | Açıklama |
|--------|----------|----------|
| GET | `/routes` | Rota listesi |
| GET | `/routes/:id` | Rota detayı (tüm duraklar) |
| GET | `/routes/:id/directions-url` | Google Maps yönlendirme URL |
| POST | `/routes` | Yeni rota oluştur (otomatik optimizasyon) |
| POST | `/routes/:id/stops` | Rotaya durak ekle |
| PUT | `/routes/:id/start` | Rotayı başlat |
| PUT | `/routes/:id/stops/:stopId/complete` | Durağı teslim edildi işaretle |
| PUT | `/routes/:id/complete` | Rotayı tamamla |

**POST /routes Body:**
```json
{
  "name": "Sabah Dağıtım",
  "routeDate": "2024-01-15",
  "courierId": "uuid",
  "orderIds": ["uuid1", "uuid2", "uuid3"]
}
```

---

## 💰 Finans (/finance)

| Method | Endpoint | Açıklama |
|--------|----------|----------|
| GET | `/finance/transactions` | İşlem listesi |
| GET | `/finance/dashboard` | Dashboard istatistikleri |
| GET | `/finance/monthly-trend` | Aylık trend (son N ay) |
| GET | `/finance/daily-revenue` | Günlük ciro (son N gün) |
| GET | `/finance/category-breakdown` | Kategori bazlı dağılım |
| POST | `/finance/transactions` | Yeni gelir/gider kaydı |

**Query: GET /finance/dashboard**
- `period`: day|week|month

---

## 🏭 Üretim (/production)

| Method | Endpoint | Açıklama |
|--------|----------|----------|
| GET | `/production/plans` | Üretim planları |
| POST | `/production/plans` | Manuel plan oluştur |
| POST | `/production/plans/generate/:date` | Siparişlerden otomatik plan oluştur |
| GET | `/production/plans/:id` | Plan detayı |
| PUT | `/production/plans/:id/status` | Plan durumu güncelle |
| PUT | `/production/plans/:id/items/:itemId` | Gerçek üretim miktarı gir |
| GET | `/production/stats` | Üretim istatistikleri |
| GET | `/production/stocks` | Stok listesi |
| GET | `/production/stocks/low` | Düşük stoklar |
| POST | `/production/stocks` | Yeni stok kaydı |
| PUT | `/production/stocks/:id` | Stok güncelle |

---

## 📊 Raporlar (/reports)

| Method | Endpoint | Açıklama |
|--------|----------|----------|
| GET | `/reports/dashboard` | Genel dashboard verisi |
| GET | `/reports/sales` | Satış raporu (tarih aralığı) |
| GET | `/reports/ai-forecast` | AI satış tahmini |
| GET | `/reports/export?type=orders` | JSON dışa aktarma |

---

## 🔔 Bildirimler (/notifications)

| Method | Endpoint | Açıklama |
|--------|----------|----------|
| POST | `/notifications/whatsapp/webhook` | WhatsApp Business API webhook |
| POST | `/notifications/send-whatsapp` | Manuel WhatsApp mesajı |

---

## 👥 Kullanıcılar (/users)

| Method | Endpoint | Açıklama |
|--------|----------|----------|
| GET | `/users` | Kullanıcı listesi |
| GET | `/users/couriers` | Sadece kuryeler |
| GET | `/users/:id` | Kullanıcı detayı |
| POST | `/users` | Yeni kullanıcı oluştur |
| PUT | `/users/:id` | Kullanıcı güncelle |
| DELETE | `/users/:id` | Kullanıcıyı devre dışı bırak |

---

## 🔌 WebSocket Events

Namespace: `/orders`

| Event | Yön | Açıklama |
|-------|-----|----------|
| `order:new` | Server → Client | Yeni sipariş oluşturuldu |
| `order:statusUpdate` | Server → Client | Sipariş durumu değişti |
| `stock:lowAlert` | Server → Client | Stok alarm uyarısı |
| `joinRoom` | Client → Server | Odaya katıl |
