import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
    minimumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat('tr-TR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(date));
}

export function formatDateTime(date: string | Date): string {
  return new Intl.DateTimeFormat('tr-TR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date));
}

export const ORDER_STATUS_LABELS: Record<string, { label: string; color: string }> = {
  pending: { label: 'Bekliyor', color: 'bg-yellow-100 text-yellow-800' },
  confirmed: { label: 'Onaylandı', color: 'bg-blue-100 text-blue-800' },
  preparing: { label: 'Hazırlanıyor', color: 'bg-purple-100 text-purple-800' },
  ready: { label: 'Hazır', color: 'bg-indigo-100 text-indigo-800' },
  out_for_delivery: { label: 'Yolda', color: 'bg-orange-100 text-orange-800' },
  delivered: { label: 'Teslim Edildi', color: 'bg-green-100 text-green-800' },
  cancelled: { label: 'İptal', color: 'bg-red-100 text-red-800' },
};

export const CUSTOMER_TYPE_LABELS: Record<string, string> = {
  regular: 'Sürekli Müşteri',
  wholesale: 'Toptancı',
  one_time: 'Tek Seferlik',
};

export const SOURCE_LABELS: Record<string, string> = {
  website: 'Web Sitesi',
  whatsapp: 'WhatsApp',
  phone: 'Telefon',
  manual: 'Manuel',
};
