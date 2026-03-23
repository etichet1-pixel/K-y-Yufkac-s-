# 📱 APK Oluşturma Kılavuzu

## Hızlı Başlangıç

### 1. Bağımlılıkları Yükle

```bash
cd apps/mobile
npm install
```

### 2. Ortam Değişkenlerini Ayarla

```bash
cp .env.example .env
# .env dosyasını düzenle — API URL'ini kendi sunucunuzun IP'si yapın
# Örnek: EXPO_PUBLIC_API_URL=http://192.168.1.100:3001/api
```

---

## 🔧 Yöntem 1: EAS Build (Önerilen — Bulut)

### Adım 1: Expo hesabı oluştur
```bash
npx eas-cli login
```

### Adım 2: Proje oluştur
```bash
npx eas-cli init
# app.json içinde extra.eas.projectId otomatik doldurulacak
```

### Adım 3: APK Build (Preview)
```bash
# Preview APK — test için en uygun
npm run build:apk

# veya direkt:
npx eas-cli build --platform android --profile preview
```

### Adım 4: APK'yı indir
EAS size bir link verecek → oradan APK'yı indirin.

---

## 🔧 Yöntem 2: Yerel Build (Android Studio gerektirir)

### Gereksinimler
- Android Studio (Android SDK 33+)
- Java 17+
- Node.js 18+

### Adım 1: Native klasörleri oluştur
```bash
npm run prebuild
# Bu komut android/ ve ios/ klasörlerini oluşturur
```

### Adım 2: Release keystore oluştur
```bash
cd android
keytool -genkey -v -keystore koy-yufkacisi.keystore \
  -alias koy-yufkacisi \
  -keyalg RSA -keysize 2048 \
  -validity 10000 \
  -storepass KoyYufkacisi2024! \
  -keypass KoyYufkacisi2024! \
  -dname "CN=Köy Yufkacısı, OU=Mobile, O=KoyYufkacisi, L=Kırıkkale, S=TR, C=TR"
```

### Adım 3: Keystore bilgilerini ekle

`android/gradle.properties` dosyasına ekle:
```
MYAPP_UPLOAD_STORE_FILE=koy-yufkacisi.keystore
MYAPP_UPLOAD_KEY_ALIAS=koy-yufkacisi
MYAPP_UPLOAD_STORE_PASSWORD=KoyYufkacisi2024!
MYAPP_UPLOAD_KEY_PASSWORD=KoyYufkacisi2024!
```

`android/app/build.gradle` içine ekle:
```gradle
android {
    ...
    signingConfigs {
        release {
            storeFile file(MYAPP_UPLOAD_STORE_FILE)
            storePassword MYAPP_UPLOAD_STORE_PASSWORD
            keyAlias MYAPP_UPLOAD_KEY_ALIAS
            keyPassword MYAPP_UPLOAD_KEY_PASSWORD
        }
    }
    buildTypes {
        release {
            signingConfig signingConfigs.release
            minifyEnabled true
            shrinkResources true
        }
    }
}
```

### Adım 4: APK Derle
```bash
cd android
./gradlew assembleRelease
```

### APK Konumu
```
android/app/build/outputs/apk/release/app-release.apk
```

---

## 🔧 Yöntem 3: Expo Go (Hızlı Test)

Geliştirme aşamasında APK gerektirmeden test etmek için:

```bash
npx expo start

# Telefonunuzda Expo Go uygulamasını indirin
# QR kodu okutun — anında çalışır
```

---

## 📦 APK Boyutu Optimizasyonu

`app.json` içine ekle:
```json
{
  "expo": {
    "android": {
      "enableProguardInReleaseBuilds": true,
      "enableShrinkResourcesInReleaseBuilds": true
    }
  }
}
```

---

## 🚀 Production Store Build (AAB)

Google Play Store için:
```bash
npm run build:aab
# veya
npx eas-cli build --platform android --profile production
```

---

## 📱 Kurulum

APK dosyasını aldıktan sonra Android cihaza aktarın:

```bash
# ADB ile direkt kur (USB bağlı ise)
adb install app-release.apk

# veya dosyayı telefona kopyalayıp kurucuyu çalıştırın
# (Bilinmeyen kaynaklardan kuruluma izin verin)
```

---

## 🔐 Varsayılan Giriş Bilgileri

| Rol | E-posta | Şifre |
|-----|---------|-------|
| Admin | admin@koyyufkacisi.com | admin123 |
| Kurye | kurye1@koyyufkacisi.com | admin123 |
| Üretim | uretim@koyyufkacisi.com | admin123 |

---

## ⚙️ API URL Ayarı

APK'yı derlemeden önce mutlaka `.env` dosyasında API adresini güncelleyin:

```bash
# Yerel ağ için (geliştirme)
EXPO_PUBLIC_API_URL=http://192.168.1.X:3001/api

# Canlı sunucu
EXPO_PUBLIC_API_URL=https://api.koyyufkacisi.com/api
```

> **Not:** `localhost` veya `127.0.0.1` Android emülatörü dışında çalışmaz.
> Kendi makinenizin yerel IP adresini kullanın.
