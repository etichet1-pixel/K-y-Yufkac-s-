'use client';

import { useMemo } from 'react';
import { MessageCircle, Landmark, ShieldCheck, CheckCircle2, ShoppingBasket } from 'lucide-react';

const WHATSAPP_NUMBER = '905551112233';
const IBAN = 'TR00 0000 0000 0000 0000 0000 00';

const PRODUCTS = [
  {
    name: 'El Açması Yufka',
    description: 'İnce, dayanıklı ve günlük taze üretim.',
    size: '800 gr paket',
    price: '₺95',
  },
  {
    name: 'Sac Böreklik Yufka',
    description: 'Börek ve gözleme için esnek doku.',
    size: '1 kg paket',
    price: '₺120',
  },
  {
    name: 'Tam Buğday Yufka',
    description: 'Daha besleyici, hafif ve doğal içerik.',
    size: '750 gr paket',
    price: '₺110',
  },
  {
    name: 'Baklavalık İnce Yufka',
    description: 'Tatlılar için ekstra ince açım.',
    size: '500 gr paket',
    price: '₺140',
  },
];

export default function Home() {
  const defaultMessage = useMemo(
    () =>
      encodeURIComponent(
        'Merhaba, www.koyyufkasi.com.tr üzerinden sipariş vermek istiyorum. Ürünleri ve güncel fiyatları paylaşır mısınız?',
      ),
    [],
  );

  return (
    <main className="min-h-screen bg-gradient-to-b from-amber-50 via-white to-white text-gray-900">
      <section className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 pb-10 pt-8 sm:px-6 lg:px-8 lg:pt-12">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-700">www.koyyufkasi.com.tr</p>
            <h1 className="mt-2 text-3xl font-bold leading-tight sm:text-4xl">Köy Yufkası - Doğal ve Taze Yufka Satışı</h1>
            <p className="mt-3 max-w-2xl text-sm text-gray-600 sm:text-base">
              Günlük üretim yufkalarımızı tek sayfadan inceleyin, siparişinizi WhatsApp ile hızlıca oluşturun.
            </p>
          </div>
          <a
            href="/auth/login"
            className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50"
          >
            Yönetim Paneli Girişi
          </a>
        </div>

        <div className="grid gap-4 rounded-2xl border border-amber-100 bg-white p-5 shadow-sm sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-xl bg-amber-50 p-4">
            <div className="mb-2 flex items-center gap-2 text-amber-800">
              <MessageCircle size={18} />
              <h2 className="text-base font-semibold">Sipariş Yöntemi</h2>
            </div>
            <p className="text-sm text-gray-700">Tüm siparişler WhatsApp üzerinden alınır. Hızlı dönüş için mesajınıza ürün ve adet yazın.</p>
          </div>

          <div className="rounded-xl bg-emerald-50 p-4">
            <div className="mb-2 flex items-center gap-2 text-emerald-800">
              <Landmark size={18} />
              <h2 className="text-base font-semibold">Ödeme</h2>
            </div>
            <p className="text-sm text-gray-700">Ödemeler yalnızca Havale / EFT ile yapılır.</p>
            <p className="mt-2 rounded-lg bg-white px-3 py-2 text-xs font-medium text-gray-700">IBAN: {IBAN}</p>
          </div>

          <div className="rounded-xl bg-sky-50 p-4 sm:col-span-2 lg:col-span-1">
            <div className="mb-2 flex items-center gap-2 text-sky-800">
              <ShieldCheck size={18} />
              <h2 className="text-base font-semibold">Neden Biz?</h2>
            </div>
            <ul className="space-y-1 text-sm text-gray-700">
              <li className="flex items-center gap-1"><CheckCircle2 size={14} /> Günlük taze üretim</li>
              <li className="flex items-center gap-1"><CheckCircle2 size={14} /> Katkısız içerik</li>
              <li className="flex items-center gap-1"><CheckCircle2 size={14} /> Toplu sipariş desteği</li>
            </ul>
          </div>
        </div>
      </section>

      <section id="urunler" className="mx-auto w-full max-w-6xl px-4 pb-14 sm:px-6 lg:px-8">
        <div className="mb-4 flex items-center gap-2">
          <ShoppingBasket className="text-amber-700" size={20} />
          <h2 className="text-2xl font-semibold">Ürünlerimiz</h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PRODUCTS.map((product) => (
            <article key={product.name} className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
              <h3 className="text-base font-semibold">{product.name}</h3>
              <p className="mt-1 text-sm text-gray-600">{product.description}</p>
              <p className="mt-3 text-xs font-medium text-gray-500">{product.size}</p>
              <p className="mt-2 text-lg font-bold text-emerald-700">{product.price}</p>
            </article>
          ))}
        </div>

        <div className="mt-8 rounded-2xl bg-gray-900 px-5 py-6 text-white sm:px-8">
          <h3 className="text-xl font-semibold">Sipariş Vermek İçin</h3>
          <p className="mt-2 max-w-2xl text-sm text-gray-200">
            WhatsApp üzerinden ürün adı + adet bilgisi gönderin. Sipariş onayı sonrası ödeme bilgisi ve teslimat detayları paylaşılır.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${defaultMessage}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-600"
            >
              <MessageCircle size={16} /> WhatsApp ile Sipariş Ver
            </a>
            <a href="/auth/login" className="rounded-lg border border-white/30 px-4 py-2 text-sm font-medium hover:bg-white/10">
              Yönetim Paneline Git
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
