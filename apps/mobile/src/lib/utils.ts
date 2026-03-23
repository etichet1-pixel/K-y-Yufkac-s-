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
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date));
}

export const ORDER_STATUS: Record<string, { label: string; color: string; bg: string }> = {
  pending:          { label: 'Bekliyor',       color: '#92400e', bg: '#fef3c7' },
  confirmed:        { label: 'Onaylandı',      color: '#1d4ed8', bg: '#dbeafe' },
  preparing:        { label: 'Hazırlanıyor',   color: '#6d28d9', bg: '#ede9fe' },
  ready:            { label: 'Hazır',          color: '#0e7490', bg: '#cffafe' },
  out_for_delivery: { label: 'Yolda',          color: '#9a3412', bg: '#ffedd5' },
  delivered:        { label: 'Teslim Edildi',  color: '#166534', bg: '#dcfce7' },
  cancelled:        { label: 'İptal',          color: '#991b1b', bg: '#fee2e2' },
};

export const COLORS = {
  primary:    '#ed8716',
  primaryDark:'#b8520d',
  secondary:  '#8B5E3C',
  success:    '#16a34a',
  danger:     '#dc2626',
  warning:    '#d97706',
  info:       '#2563eb',
  background: '#f9fafb',
  white:      '#ffffff',
  gray50:     '#f9fafb',
  gray100:    '#f3f4f6',
  gray200:    '#e5e7eb',
  gray400:    '#9ca3af',
  gray500:    '#6b7280',
  gray700:    '#374151',
  gray900:    '#111827',
};
