# Köy Yufkacısı ERP - MVP Planı

## 🎯 MVP Hedefi

Sistemin çekirdeğini oluşturan en kritik 3 modülü hızla devreye almak:
**Sipariş Yönetimi + Müşteri Takibi + Gelir/Gider**

---

## 📅 Faz 1: Temel Altyapı (Hafta 1-2)

### Yapılacaklar:
- [x] PostgreSQL veritabanı kurulumu
- [x] NestJS backend kurulumu
- [x] JWT kimlik doğrulama
- [x] User entity + seed data
- [x] Temel CRUD API'leri

### Kurulum Adımları:
```bash
# 1. PostgreSQL kur
createdb koy_yufkacisi

# 2. .env oluştur
cp apps/backend/.env.example apps/backend/.env

# 3. Bağımlılıkları yükle
npm install

# 4. Veritabanını seed et
npm run db:seed

# 5. Geliştirme modunda başlat
npm run dev
```

---

## 📅 Faz 2: Sipariş & Müşteri Modülü (Hafta 3-4)

### Yapılacaklar:
- [x] Müşteri CRUD + arama
- [x] Ürün kataloğu yönetimi
- [x] Sipariş oluşturma (manuel)
- [x] Sipariş durum takibi
- [x] Frontend: Siparişler sayfası
- [x] Frontend: Müşteriler sayfası

### Öncelik Sırası:
1. Manuel sipariş girişi → acil ihtiyaç
2. Müşteri kayıt sistemi → müşteri notları
3. Ürün fiyat listesi

---

## 📅 Faz 3: Finans & Raporlama (Hafta 5-6)

### Yapılacaklar:
- [x] Gelir/gider kaydı
- [x] Günlük ciro takibi
- [x] Aylık trend grafikleri
- [x] Dashboard genel bakış
- [x] AI satış tahmini (basit)

---

## 📅 Faz 4: Rota & Dağıtım (Hafta 7-8)

### Yapılacaklar:
- [x] Rota oluşturma
- [x] Nearest neighbor optimizasyon
- [x] Kurye paneli
- [x] Teslim işaretleme
- [x] Google Maps entegrasyonu
- [ ] Canlı konum takibi (Faz 5)

---

## 📅 Faz 5: Otomasyonlar (Hafta 9-10)

### Yapılacaklar:
- [x] WhatsApp bildirim altyapısı (Twilio)
- [x] Sipariş onay mesajı
- [x] Yola çıktı mesajı
- [x] Teslim edildi mesajı
- [ ] Gün sonu otomatik rapor (Cron job)
- [ ] Stok düşük uyarı otomatik mesaj
- [ ] WhatsApp sipariş alma (webhook parse)

---

## 📅 Faz 6: Üretim Planlama (Hafta 11-12)

### Yapılacaklar:
- [x] Günlük üretim planı oluşturma
- [x] Siparişten otomatik plan üretme
- [x] Stok takibi
- [x] Fire/israf kaydı
- [ ] Un tüketim analizi

---

## 🚀 Canlıya Alma Checklist

```
[ ] PostgreSQL managed database (Supabase/DigitalOcean)
[ ] Backend deploy (Railway/DigitalOcean App Platform)
[ ] Frontend deploy (Vercel)
[ ] Domain bağlama (koyyufkacisi.com.tr)
[ ] SSL sertifikası
[ ] Google Maps API key aktif et
[ ] Twilio WhatsApp Business API etkinleştir
[ ] Admin şifresini değiştir
[ ] Backup otomasyonu kur
[ ] Monitoring (UptimeRobot)
```

---

## 💰 Tahmini Maliyet (Aylık)

| Hizmet | Maliyet |
|--------|---------|
| Vercel (Frontend) | Ücretsiz |
| Railway (Backend) | ~$5/ay |
| Supabase (PostgreSQL) | Ücretsiz (500MB) |
| Twilio WhatsApp | ~$50/ay (1000 mesaj) |
| Google Maps API | ~$10-30/ay |
| Domain | ~₺200/yıl |
| **Toplam** | **~$65-90/ay** |

---

## 📊 Başarı Metrikleri

- Sipariş giriş süresi: manuel 5dk → sistem 1dk
- Teslimat güzergah optimizasyonu: %20-30 yakıt tasarrufu
- Müşteri memnuniyeti: WhatsApp bildirimleri
- Stok fire azaltma: %15-20 hedef
- Günlük rapor: otomatik oluşturma
