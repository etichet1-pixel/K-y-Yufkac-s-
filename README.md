# 🌾 Köy Yufkacısı ERP Sistemi

Kırıkkale merkezli Köy Yufkacısı işletmesi için geliştirilmiş, uçtan uca çalışan modüler ERP + CRM + Sipariş + Rota Optimizasyon sistemi.

## 🎯 Özellikler

| Modül | Özellikler |
|-------|-----------|
| 📦 **Sipariş Yönetimi** | Web/WhatsApp/Manuel sipariş, durum takibi, toplu yönetim |
| 👤 **CRM** | Müşteri kayıt, adres/konum, sipariş geçmişi, segmentasyon |
| 🚚 **Rota Optimizasyonu** | Nearest-neighbor algoritması, Google Maps entegrasyon, kurye paneli |
| 💰 **Finans** | Gelir/gider takibi, kâr analizi, grafik dashboard |
| 🏭 **Üretim** | Günlük plan, otomatik öneri, stok/fire takibi |
| 📊 **Raporlama** | Trend grafikleri, AI satış tahmini, JSON/export |
| 🤖 **Otomasyon** | WhatsApp bildirimler, stok uyarıları, gün sonu rapor |
| 🔐 **Yetki** | Admin / Kurye / Üretim / Satış rolleri |

## 🏗️ Teknoloji Yığını

| Katman | Teknoloji |
|--------|-----------|
| Frontend | Next.js 14, React, Tailwind CSS, Recharts |
| Backend | NestJS, TypeORM, Socket.io |
| Veritabanı | PostgreSQL |
| Auth | JWT + Passport.js |
| Harita | Google Maps API |
| WhatsApp | Twilio WhatsApp Business API |
| Deploy | Vercel + Railway/DigitalOcean |

## 🚀 Hızlı Başlangıç

### Gereksinimler
- Node.js 18+
- PostgreSQL 14+

### Kurulum

```bash
# Bağımlılıkları yükle
npm install

# Backend env dosyasını oluştur
cp apps/backend/.env.example apps/backend/.env
# .env dosyasını düzenle (DB bilgileri vs)

# PostgreSQL veritabanı oluştur
createdb koy_yufkacisi

# Seed data yükle (demo kullanıcılar, ürünler, müşteriler)
npm run db:seed

# Geliştirme modunda başlat
npm run dev
```

### Erişim

| Servis | URL |
|--------|-----|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:3001/api |
| Swagger Docs | http://localhost:3001/api/docs |

### Demo Hesaplar

| Rol | Email | Şifre |
|-----|-------|-------|
| Admin | admin@koyyufkacisi.com | admin123 |
| Kurye | kurye1@koyyufkacisi.com | admin123 |
| Üretim | uretim@koyyufkacisi.com | admin123 |

## 📁 Proje Yapısı

```
├── apps/
│   ├── backend/        # NestJS API (Port 3001)
│   └── frontend/       # Next.js UI (Port 3000)
└── docs/
    ├── ARCHITECTURE.md      # Sistem mimarisi diyagramı
    ├── API_ENDPOINTS.md     # Tüm API endpoint listesi
    ├── DATABASE_SCHEMA.sql  # PostgreSQL şeması
    └── MVP_PLAN.md          # Geliştirme yol haritası
```

## 🔄 Sipariş Akışı

```
Sipariş Gelir → Sisteme Düşer → Üretim Planına İşlenir
→ Rotaya Eklenir → Teslim Edilir → Gelir Kaydına İşlenir
                                 → WhatsApp Bildirimi Gönderilir
```

## 🌐 Çevre Değişkenleri

```env
# Database
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=koy_yufkacisi

# JWT
JWT_SECRET=your-secret-key

# Google Maps
GOOGLE_MAPS_API_KEY=your-key

# Twilio WhatsApp
TWILIO_ACCOUNT_SID=your-sid
TWILIO_AUTH_TOKEN=your-token
TWILIO_WHATSAPP_FROM=+14155238886
```

## 📊 Ekran Görüntüleri

- **Dashboard**: Günlük sipariş, ciro, AI tahmin, trend grafikleri
- **Siparişler**: Durum takibi, hızlı güncelleme, yeni sipariş formu
- **Müşteriler**: CRM, segmentasyon, sipariş geçmişi
- **Rota**: Durak listesi, Google Maps linki, teslim işaretleme
- **Finans**: Gelir/gider grafikleri, kategori dağılımı
- **Üretim**: Günlük plan, stok bar charts, düşük stok uyarısı
- **Raporlar**: AI forecast, aylık karşılaştırma, JSON export

---

**Köy Yufkacısı ERP** — Tüm süreçler tek ekrandan, otomasyon ağırlıklı yönetim.
